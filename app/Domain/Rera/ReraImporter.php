<?php

namespace App\Domain\Rera;

use App\Domain\Developers\BrandSignals;
use App\Domain\Developers\EntityMatcher;
use App\Domain\Projects\DraftProjectFactory;
use App\Domain\Projects\ReraProjectSync;
use App\Domain\Rera\Contracts\ReraAdapter;
use App\Domain\Rera\Data\ReraProjectData;
use App\Domain\Review\ReviewQueueService;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\Amenity;
use App\Models\DataSource;
use App\Models\DeveloperEntity;
use App\Models\District;
use App\Models\Person;
use App\Models\PersonRole;
use App\Models\Professional;
use App\Models\ProjectProfessional;
use App\Models\ReraAnnualCompliance;
use App\Models\ReraApplication;
use App\Models\ReraApprovalOnRecord;
use App\Models\ReraAuthority;
use App\Models\ReraBlock;
use App\Models\ReraCertificateSubmission;
use App\Models\ReraComplaint;
use App\Models\ReraFieldChange;
use App\Models\ReraFinancial;
use App\Models\ReraInventory;
use App\Models\ReraPromoter;
use App\Models\ReraQuarterlyReport;
use App\Models\ReraRegistration;
use App\Models\ReraRelatedProject;
use App\Models\ScrapeRun;
use App\Models\SourceSnapshot;
use App\Models\Taluka;
use App\Support\Names;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Writes one scraped RERA project into the normalized RERA tables.
 *
 *   raw payload → sanitize (no files, no personal contact data) → snapshot (skipped if unchanged)
 *   → promoter + legal entity → registration (with change log) → child records → draft project
 *   → review queue items. Nothing here is published; reviewers publish in the admin.
 */
class ReraImporter
{
    /** Registration fields compared between imports; true = significant (dates, status, promoter, units). */
    public const WATCHED_FIELDS = [
        'registration_number' => true, // GujRERA rewrites the number when an extension is granted
        'project_name_on_portal' => true,
        'status_on_portal' => true,
        'normalized_status' => true,
        'revised_completion_date' => true,
        'actual_completion_date' => true,
        'extension_count' => true,
        'rera_promoter_id' => true,
        'total_units' => true,
        'total_buildings' => true,
        'proposed_start_date' => false,
        'registration_date' => false,
        'land_area_sqm' => false,
        'built_up_area_sqm' => false,
        'open_area_sqm' => false,
        'carpet_area_sqm_min' => false,
        'carpet_area_sqm_max' => false,
        'configuration_text' => false,
        'plan_passing_authority' => false,
        'address_on_portal' => false,
        'qpr_required_count' => false,
        'qpr_complied_count' => false,
        'qpr_defaulted_count' => false,
        'annual_required_count' => false,
        'annual_complied_count' => false,
        'annual_defaulted_count' => false,
        'pe_compliance_verified' => false,
    ];

    public function __construct(
        private PayloadSanitizer $sanitizer,
        private EntityMatcher $entities,
        private DraftProjectFactory $projects,
        private ReviewQueueService $reviews,
        private BrandSignals $signals,
        private ReraProjectSync $projectSync,
    ) {}

    /** @param array<string, mixed> $raw */
    public function import(ReraAdapter $adapter, array $raw, ?ScrapeRun $run = null): ImportResult
    {
        [$clean, $secrets] = $this->sanitizer->sanitize($raw);
        $data = $adapter->parse($clean);
        $hash = $this->sanitizer->hash($clean);

        $source = DataSource::where('code', $adapter->sourceCode())->firstOrFail();
        $authority = ReraAuthority::where('data_source_id', $source->id)->firstOrFail();

        $registration = $this->findRegistration($authority, $data);
        $externalRef = $this->externalRef($data);

        // Skip only when the same content was already parsed by the same parser version.
        $alreadySeen = $registration && SourceSnapshot::where('data_source_id', $source->id)
            ->where('external_ref', $externalRef)
            ->where('content_hash', $hash)
            ->where('parser_version', $adapter->parserVersion())
            ->exists();

        if ($alreadySeen) {
            $registration->forceFill(['last_fetched_at' => now(), 'fetch_status' => 'ok'])->save();

            return new ImportResult(ImportOutcome::Unchanged, $registration);
        }

        return DB::transaction(function () use ($adapter, $clean, $secrets, $data, $hash, $source, $authority, $registration, $run, $externalRef) {
            $snapshot = SourceSnapshot::firstOrNew([
                'data_source_id' => $source->id,
                'external_ref' => $externalRef,
                'content_hash' => $hash,
            ]);
            // Same content, newer parser: values are refreshed but this is not a change on the portal.
            $isReparse = $snapshot->exists;
            $snapshot->fill([
                'scrape_run_id' => $run?->id,
                'entity_hint' => 'rera_project',
                'source_url' => $data->sourceUrl,
                'http_status' => 200,
                'content_hash' => $hash,
                'payload' => $clean,
                'parser_version' => $adapter->parserVersion(),
                'fetched_at' => now(),
            ])->save();

            $promoter = $this->promoter($authority, $data, $snapshot);
            $entity = $this->entities->resolve($promoter, $data->promoter, $secrets['promoter_pan'] ?? null);
            $this->signals->record($entity, $data);

            $isNew = $registration === null;
            [$registration, $changes] = $this->registration($authority, $data, $promoter, $snapshot, $registration, logChanges: ! $isReparse);

            if (! $registration->project_id && ($project = $this->projects->create($data, $entity))) {
                $registration->forceFill(['project_id' => $project->id, 'is_primary' => true])->save();
            }

            $this->children($registration, $data, $snapshot, $promoter, $entity, $source, $secrets);
            $this->projectSync->sync($registration, $data, $entity);

            if ($isNew) {
                $this->reviews->open('rera_import', $registration, priority: 2, meta: array_filter([
                    'registration_number' => $data->registrationNumber,
                    'project_created' => (bool) $registration->project_id,
                    'notes' => array_values(array_filter([
                        $registration->project_id ? null : 'No matching city — create or map the city, then create the project.',
                        $registration->original_completion_date ? null : 'Already extended when first imported: enter the ORIGINAL completion date from the RERA certificate so on-time delivery can be measured.',
                    ])) ?: null,
                ], fn ($v) => $v !== null));
            } elseif (collect($changes)->contains(fn (ReraFieldChange $c) => $c->is_significant)) {
                $this->reviews->open('rera_change', $registration, priority: 1, meta: [
                    'fields' => collect($changes)->where('is_significant', true)->pluck('field_name')->values()->all(),
                ]);
            }

            return new ImportResult(match (true) {
                $isNew => ImportOutcome::Created,
                $isReparse => ImportOutcome::Reparsed,
                default => ImportOutcome::Changed,
            }, $registration, count($changes));
        });
    }

    private function promoter(ReraAuthority $authority, ReraProjectData $data, SourceSnapshot $snapshot): ReraPromoter
    {
        $p = $data->promoter;
        $ref = $p['portal_ref'] !== '' ? $p['portal_ref'] : 'name:'.Names::normalizeCompany($p['name']);

        $promoter = ReraPromoter::firstOrNew(['rera_authority_id' => $authority->id, 'portal_promoter_ref' => $ref]);
        $promoter->fill([
            'name_on_portal' => $p['name'],
            'promoter_type_on_portal' => $p['type'],
            'address_on_portal' => $p['address'],
            'email_on_portal' => $p['email'],
            'phone_on_portal' => $p['phone'],
            'status_on_portal' => $p['status'],
            'registered_on_portal' => $p['registered_on'],
            'group_profile' => $p['group_profile'] ?? null,
            'latest_snapshot_id' => $snapshot->id,
            'first_seen_at' => $promoter->first_seen_at ?? now(),
            'last_seen_at' => now(),
        ])->save();

        return $promoter;
    }

    /** @return array{0: ReraRegistration, 1: list<ReraFieldChange>} */
    private function registration(ReraAuthority $authority, ReraProjectData $data, ReraPromoter $promoter, SourceSnapshot $snapshot, ?ReraRegistration $existing, bool $logChanges = true): array
    {
        $attributes = collect($data->registration)->except('completion_date')->all();
        $completion = $data->registration['completion_date'] ?? null;

        $attributes += [
            'portal_project_ref' => $data->portalProjectRef ?: null,
            'rera_promoter_id' => $promoter->id,
            'source_url' => $data->sourceUrl,
            'district_id' => $this->districtId($data->project['district'] ?? null),
            'taluka_id' => $this->talukaId($data->project['taluka'] ?? null),
            'latest_snapshot_id' => $snapshot->id,
            'last_fetched_at' => now(),
            'fetch_status' => 'ok',
        ];

        $attributes['registration_number'] = $data->registrationNumber;

        if (! $existing) {
            $alreadyExtended = ($data->registration['extension_count'] ?? 0) > 0;

            $registration = ReraRegistration::create($attributes + [
                'rera_authority_id' => $authority->id,
                // First declared completion date: written once, never overwritten (on-time is measured against it).
                // If the project was already extended when we first saw it, the portal only shows the extended
                // date — leave the original empty for a reviewer rather than record the wrong one.
                'original_completion_date' => $alreadyExtended ? null : $completion,
                'revised_completion_date' => $alreadyExtended ? $completion : null,
                'first_fetched_at' => now(),
                'verification_status' => VerificationStatus::SourceAvailable,
            ]);

            return [$registration, []];
        }

        $current = $existing->revised_completion_date ?? $existing->original_completion_date;
        if ($completion && ! $existing->original_completion_date && ! $existing->revised_completion_date) {
            $attributes['original_completion_date'] = $completion; // first time the portal published a date
        } elseif ($completion && $completion !== $current?->toDateString()) {
            $attributes['revised_completion_date'] = $completion;
        }

        $before = $existing->replicate();
        $previousSnapshot = $existing->latest_snapshot_id;
        $existing->fill($attributes);

        $changes = [];
        foreach ($logChanges ? self::WATCHED_FIELDS : [] as $field => $significant) {
            $old = $this->comparable($before->getAttribute($field));
            $new = $this->comparable($existing->getAttribute($field));

            if ($old !== $new) {
                $changes[] = ReraFieldChange::create([
                    'rera_registration_id' => $existing->id,
                    'field_name' => $field,
                    'old_value' => $old,
                    'new_value' => $new,
                    'from_snapshot_id' => $previousSnapshot,
                    'to_snapshot_id' => $snapshot->id,
                    'is_significant' => $significant,
                    'detected_at' => now(),
                ]);
            }
        }

        if ($changes) {
            $existing->last_changed_at = now();
        }

        $existing->save();

        return [$existing, $changes];
    }

    /** @param array<string, string|null> $secrets */
    private function children(ReraRegistration $registration, ReraProjectData $data, SourceSnapshot $snapshot, ReraPromoter $promoter, DeveloperEntity $entity, DataSource $source, array $secrets): void
    {
        $regId = $registration->id;
        $snap = ['source_snapshot_id' => $snapshot->id];

        foreach ($data->applications as $a) {
            ReraApplication::updateOrCreate(
                ['rera_registration_id' => $regId, 'application_type' => $a['type'], 'application_no' => $a['application_no']],
                ['applied_on' => $a['applied_on'], 'decision_date' => $a['decision_date'], 'status' => $a['status'], 'extended_until' => $a['extended_until'] ?? null, ...$snap],
            );
        }

        $this->inventory($regId, $data, $snapshot);
        $this->units($regId, $data, $snapshot);
        $this->financials($regId, $data, $snapshot, $secrets['bank_account'] ?? null);

        foreach ($data->complaints as $c) {
            $complaint = ReraComplaint::firstOrNew(['rera_authority_id' => $registration->rera_authority_id, 'complaint_no' => $c['complaint_no']]);
            // Summary, category and status are written by a content reviewer in neutral language.
            $complaint->fill([
                'rera_registration_id' => $regId,
                'project_id' => $registration->project_id,
                'rera_promoter_id' => $promoter->id,
                'developer_entity_id' => $entity->id,
                'filed_on' => $c['filed_on'],
                'source_url' => $data->sourceUrl,
                ...$snap,
            ])->save();
        }

        foreach ($data->quarterlyReports as $q) {
            ReraQuarterlyReport::updateOrCreate(
                ['rera_registration_id' => $regId, 'fiscal_year' => $q['fiscal_year'], 'quarter' => $q['quarter']],
                [
                    'period_start' => $q['period_start'],
                    'period_end' => $q['period_end'],
                    'filing_status' => 'filed',
                    'construction_progress_pct' => $q['progress_pct'],
                    ...$snap,
                ],
            );
        }

        foreach ($data->annualCompliance as $a) {
            ReraAnnualCompliance::updateOrCreate(
                ['rera_registration_id' => $regId, 'fiscal_year' => $a['fiscal_year'], 'report_type' => 'annual_compliance'],
                ['status' => $a['status'], 'filed_on' => $a['filed_on'], ...$snap],
            );
        }

        foreach ($data->blocks as $b) {
            ReraBlock::updateOrCreate(
                ['rera_registration_id' => $regId, 'block_name' => $b['block_name']],
                collect($b)->except('block_name')->all() + $snap,
            );
        }

        foreach ($data->approvals as $a) {
            ReraApprovalOnRecord::updateOrCreate(
                ['rera_registration_id' => $regId, 'block_name' => $a['block_name'], 'approval_type' => $a['approval_type']],
                ['name_on_portal' => $a['name_on_portal'], 'source_url' => $data->sourceUrl, ...$snap],
            );
        }

        foreach ($data->certificateSubmissions as $c) {
            ReraCertificateSubmission::updateOrCreate(
                ['rera_registration_id' => $regId, 'application_type' => $c['application_type'], 'submitted_on' => $c['submitted_on']],
                collect($c)->except(['application_type', 'submitted_on'])->all() + $snap,
            );
        }

        foreach ($data->relatedProjects as $r) {
            ReraRelatedProject::updateOrCreate(
                ['rera_registration_id' => $regId, 'portal_project_ref' => $r['portal_project_ref']],
                ['project_name_on_portal' => $r['name'], 'project_type_on_portal' => $r['type'], 'status_on_portal' => $r['status'], 'registration_no' => $r['registration_no']],
            );
        }

        $this->people($data, $entity, $source);

        if ($registration->project_id) {
            $this->professionals($registration->project_id, $data, $snapshot);
            $this->amenities($registration, $data);
        }
    }

    /** Names and roles only — no personal contact data (see PayloadSanitizer). */
    private function people(ReraProjectData $data, DeveloperEntity $entity, DataSource $source): void
    {
        foreach ($data->people as $p) {
            $normalized = Names::normalize($p['name']);

            // Reuse a person only within the same legal entity; same names elsewhere go to duplicate review.
            $person = Person::query()
                ->where('normalized_name', $normalized)
                ->whereIn('id', PersonRole::where('developer_entity_id', $entity->id)->select('person_id'))
                ->first()
                ?? Person::create([
                    'slug' => $this->uniquePersonSlug($p['name']),
                    'full_name' => $p['name'],
                    'normalized_name' => $normalized,
                    'verification_status' => VerificationStatus::SourceAvailable,
                ]);

            PersonRole::updateOrCreate(
                ['person_id' => $person->id, 'developer_id' => null, 'developer_entity_id' => $entity->id, 'role' => $p['role']],
                [
                    'source_kind' => SourceKind::ReraPortal,
                    'data_source_id' => $source->id,
                    'source_url' => $data->sourceUrl,
                    'verification_status' => VerificationStatus::SourceAvailable,
                ],
            );
        }
    }

    private function professionals(int $projectId, ReraProjectData $data, SourceSnapshot $snapshot): void
    {
        foreach ($data->professionals as $p) {
            $type = $p['type'] === 'agent' ? 'other' : $p['type'];

            $professional = $p['registration_no']
                ? Professional::firstOrCreate(
                    ['professional_type' => $type, 'registration_no' => $p['registration_no']],
                    ['name' => $p['name'], 'normalized_name' => Names::normalize($p['name'])],
                )
                : Professional::firstOrCreate(
                    ['professional_type' => $type, 'normalized_name' => Names::normalize($p['name']), 'registration_no' => null],
                    ['name' => $p['name']],
                );

            ProjectProfessional::updateOrCreate(
                ['project_id' => $projectId, 'professional_id' => $professional->id, 'role' => $p['type']],
                ['source_kind' => SourceKind::ReraPortal, 'source_snapshot_id' => $snapshot->id],
            );
        }
    }

    private function amenities(ReraRegistration $registration, ReraProjectData $data): void
    {
        if ($data->amenityLabels === []) {
            return;
        }

        $catalogue = Amenity::whereIn('portal_label', $data->amenityLabels)->pluck('id', 'portal_label');

        $rows = $catalogue->map(fn ($amenityId) => [
            'project_id' => $registration->project_id,
            'amenity_id' => $amenityId,
            'status' => 'available',
            'source_kind' => SourceKind::ReraPortal->value,
            'verification_status' => VerificationStatus::SourceAvailable->value,
            'created_at' => now(),
            'updated_at' => now(),
        ])->values()->all();

        DB::table('project_amenities')->upsert($rows, ['project_id', 'amenity_id'], ['status', 'source_kind', 'verification_status', 'updated_at']);

        $unmapped = array_values(array_diff($data->amenityLabels, $catalogue->keys()->all()));

        if ($unmapped !== []) {
            $this->reviews->open('project_content', $registration, priority: 4, meta: ['unmapped_amenities' => $unmapped]);
        }
    }

    /** Inventory is a point-in-time table: replace the rows for the same "as on" date. */
    private function inventory(int $regId, ReraProjectData $data, SourceSnapshot $snapshot): void
    {
        foreach (collect($data->inventory)->groupBy('as_of_date') as $asOf => $rows) {
            ReraInventory::where('rera_registration_id', $regId)->whereDate('as_of_date', $asOf)->delete();

            foreach ($rows as $row) {
                ReraInventory::create($row + ['rera_registration_id' => $regId, 'source_snapshot_id' => $snapshot->id]);
            }
        }
    }

    private function units(int $regId, ReraProjectData $data, SourceSnapshot $snapshot): void
    {
        $now = now();

        foreach (array_chunk($data->units, 500) as $chunk) {
            DB::table('rera_units')->upsert(
                array_map(fn ($u) => $u + ['rera_registration_id' => $regId, 'source_snapshot_id' => $snapshot->id, 'created_at' => $now, 'updated_at' => $now], $chunk),
                ['rera_registration_id', 'tower_name', 'unit_no'],
                ['unit_type', 'carpet_area_sqm', 'balcony_area_sqm', 'booking_status', 'agreement_date', 'encumbrance_status', 'as_of_date', 'source_snapshot_id', 'updated_at'],
            );
        }
    }

    /** Estimated cost and designated (escrow) bank. The account number is stored encrypted and shown masked. */
    private function financials(int $regId, ReraProjectData $data, SourceSnapshot $snapshot, ?string $account): void
    {
        if (! $data->financials) {
            return;
        }

        $account = $account ? preg_replace('/\s+/', '', $account) : null;

        ReraFinancial::updateOrCreate(['rera_registration_id' => $regId], $data->financials + [
            'as_of_date' => now()->toDateString(),
            'designated_account_masked' => $account ? str_repeat('X', max(0, strlen($account) - 4)).substr($account, -4) : null,
            'designated_account_encrypted' => $account,
            'source_snapshot_id' => $snapshot->id,
        ]);
    }

    /** The portal project id is stable; the registration number changes when an extension is granted. */
    private function findRegistration(ReraAuthority $authority, ReraProjectData $data): ?ReraRegistration
    {
        $query = ReraRegistration::where('rera_authority_id', $authority->id);

        if ($data->portalProjectRef !== '') {
            $byRef = (clone $query)->where('portal_project_ref', $data->portalProjectRef)->first();

            if ($byRef) {
                return $byRef;
            }
        }

        return $query->where('registration_number', $data->registrationNumber)->first();
    }

    private function externalRef(ReraProjectData $data): string
    {
        return $data->portalProjectRef !== '' ? 'project:'.$data->portalProjectRef : $data->registrationNumber;
    }

    private function districtId(?string $name): ?int
    {
        return $name ? District::whereRaw('lower(name) = ?', [Str::lower(trim($name))])->value('id') : null;
    }

    private function talukaId(?string $name): ?int
    {
        if (! $name) {
            return null;
        }

        // Portal spellings: "Kalol (G)", "Dahegam".
        $name = Str::lower(trim(preg_replace('/\s*\(.*\)\s*$/', '', $name)));
        $name = ['dahegam' => 'dehgam'][$name] ?? $name;

        return Taluka::whereRaw('lower(name) = ?', [$name])->value('id');
    }

    private function uniquePersonSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'person';
        $slug = $base;

        for ($i = 2; Person::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    /** String form used to compare old and new values (dates, decimals, enums, booleans). */
    private function comparable(mixed $value): ?string
    {
        return match (true) {
            $value === null => null,
            $value instanceof CarbonInterface => $value->toDateString(),
            $value instanceof \BackedEnum => (string) $value->value,
            is_bool($value) => $value ? 'true' : 'false',
            is_numeric($value) => (string) (0 + $value),
            is_array($value) => json_encode($value),
            default => (string) $value,
        };
    }
}
