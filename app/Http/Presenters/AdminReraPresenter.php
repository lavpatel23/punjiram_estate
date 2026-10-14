<?php

namespace App\Http\Presenters;

use App\Models\DeveloperEntity;
use App\Models\District;
use App\Models\PersonRole;
use App\Models\ProjectProfessional;
use App\Models\ReraAnnualCompliance;
use App\Models\ReraApplication;
use App\Models\ReraApprovalOnRecord;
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
use App\Models\ReraUnit;
use App\Models\Taluka;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Everything imported from RERA for one registration, for the admin project screen.
 * Shaped as generic sections ({title, facts} or {title, columns, rows}) so every table renders the same way.
 * Internal screen: the escrow account stays masked and personal contact data was never stored.
 */
class AdminReraPresenter
{
    /** Units beyond this are not sent to the browser (largest GujRERA projects have a few thousand). */
    private const MAX_UNITS = 5000;

    /** @return list<array<string, mixed>> */
    public static function sections(ReraRegistration $reg): array
    {
        $id = $reg->id;

        return array_values(array_filter([
            self::facts('Registration', [
                'Registration number' => $reg->registration_number,
                'Acknowledgement number' => $reg->acknowledgement_no,
                'Portal project id' => $reg->portal_project_ref,
                'Name on portal' => $reg->project_name_on_portal,
                'Type on portal' => $reg->project_type_on_portal,
                'Portal category' => $reg->status_on_portal,
                'Derived status' => $reg->normalized_status?->label(),
                'Registered on' => $reg->registration_date,
                'Valid until' => $reg->valid_until,
                'Proposed start' => $reg->proposed_start_date,
                'Original completion' => $reg->original_completion_date ?? 'Unknown — set it in the review queue',
                'Revised completion' => $reg->revised_completion_date,
                'Actual completion (BU/OC)' => $reg->actual_completion_date,
                'Extensions' => $reg->extension_count,
                'Plan passing authority' => $reg->plan_passing_authority,
                'Plan approved on' => $reg->plan_approved_on,
                'Redevelopment' => $reg->is_redevelopment,
                'Affordable housing' => $reg->is_affordable_housing,
                'District' => $reg->district_id ? District::whereKey($reg->district_id)->value('name') : null,
                'Taluka' => $reg->taluka_id ? Taluka::whereKey($reg->taluka_id)->value('name') : null,
                'PIN code' => $reg->pincode,
                'Address on portal' => $reg->address_on_portal,
                'Last fetched' => $reg->last_fetched_at,
                'Last changed on portal' => $reg->last_changed_at,
            ]),
            self::facts('Areas and units', [
                'Land area' => self::sqm($reg->land_area_sqm),
                'Built-up (covered) area' => self::sqm($reg->built_up_area_sqm),
                'Open area' => self::sqm($reg->open_area_sqm),
                'Carpet area of units' => $reg->carpet_area_sqm_min ? self::sqm($reg->carpet_area_sqm_min).' – '.self::sqm($reg->carpet_area_sqm_max) : null,
                'Total units' => $reg->total_units,
                'Towers / blocks' => $reg->total_buildings,
                'About the property' => $reg->configuration_text,
            ]),
            self::facts('Compliance', [
                'Quarterly reports' => $reg->qpr_required_count !== null ? "{$reg->qpr_complied_count} of {$reg->qpr_required_count} filed · {$reg->qpr_defaulted_count} defaulted" : null,
                'Annual reports' => $reg->annual_required_count !== null ? "{$reg->annual_complied_count} of {$reg->annual_required_count} filed · {$reg->annual_defaulted_count} defaulted" : null,
                'Project-end compliance verified' => $reg->pe_compliance_verified,
            ]),
            self::promoter($reg),
            self::table('People (from RERA)', ['name' => 'Name', 'role' => 'Role'], self::people($reg)),
            self::table('Professionals', ['role' => 'Role', 'name' => 'Name', 'registration' => 'Registration no.'],
                $reg->project_id ? ProjectProfessional::where('project_id', $reg->project_id)->with('professional:id,name,registration_no')->get()
                    ->map(fn ($p) => ['role' => Str::headline($p->role), 'name' => $p->professional?->name, 'registration' => $p->professional?->registration_no]) : collect()),
            self::table('Inventory (as declared)', ['asOf' => 'As on', 'block' => 'Block', 'type' => 'Unit type', 'total' => 'Units', 'booked' => 'Booked', 'available' => 'Available', 'carpet' => 'Carpet (sq m)'],
                ReraInventory::where('rera_registration_id', $id)->orderByDesc('as_of_date')->orderBy('tower_name')->get()
                    ->map(fn (ReraInventory $i) => [
                        'asOf' => self::value($i->as_of_date), 'block' => $i->tower_name, 'type' => $i->unit_type,
                        'total' => $i->total_units, 'booked' => $i->booked_units, 'available' => $i->available_units,
                        'carpet' => $i->carpet_area_sqm !== null ? (float) $i->carpet_area_sqm : null,
                    ])),
            self::table('Units', [
                'block' => 'Block', 'unit' => 'Unit', 'type' => 'Type', 'carpet' => 'Carpet (sq m)', 'balcony' => 'Balcony (sq m)',
                'status' => 'Booking', 'agreement' => 'Agreement date', 'encumbrance' => 'Encumbrance', 'asOf' => 'As on',
            ], ReraUnit::where('rera_registration_id', $id)->orderBy('tower_name')->orderByRaw('length(unit_no), unit_no')->limit(self::MAX_UNITS)->get()
                ->map(fn (ReraUnit $u) => [
                    'block' => $u->tower_name, 'unit' => $u->unit_no, 'type' => $u->unit_type,
                    'carpet' => $u->carpet_area_sqm !== null ? (float) $u->carpet_area_sqm : null,
                    'balcony' => $u->balcony_area_sqm !== null ? (float) $u->balcony_area_sqm : null,
                    'status' => Str::headline($u->booking_status), 'agreement' => self::value($u->agreement_date),
                    'encumbrance' => $u->encumbrance_status, 'asOf' => self::value($u->as_of_date),
                ]), searchable: true),
            self::table('Blocks and BU / OC', ['block' => 'Block', 'progress' => 'Progress %', 'amenities' => 'Common amenities %', 'asOf' => 'As on', 'bu' => 'BU / OC no.', 'buOn' => 'BU / OC received'],
                ReraBlock::where('rera_registration_id', $id)->orderBy('block_name')->get()
                    ->map(fn (ReraBlock $b) => [
                        'block' => $b->block_name, 'progress' => self::number($b->progress_pct), 'amenities' => self::number($b->common_amenities_pct),
                        'asOf' => self::value($b->progress_as_of), 'bu' => $b->bu_oc_number, 'buOn' => self::value($b->bu_oc_received_on),
                    ])),
            self::table('Quarterly progress reports', ['period' => 'Quarter', 'from' => 'Period', 'progress' => 'Construction %', 'status' => 'Filing'],
                ReraQuarterlyReport::where('rera_registration_id', $id)->orderBy('period_start')->get()
                    ->map(fn (ReraQuarterlyReport $q) => [
                        'period' => "FY {$q->fiscal_year} Q{$q->quarter}", 'from' => self::value($q->period_start).' – '.self::value($q->period_end),
                        'progress' => self::number($q->construction_progress_pct), 'status' => $q->filing_status,
                    ])),
            self::table('Annual compliance', ['year' => 'Financial year', 'status' => 'Status', 'filed' => 'Filed on'],
                ReraAnnualCompliance::where('rera_registration_id', $id)->orderBy('fiscal_year')->get()
                    ->map(fn ($a) => ['year' => $a->fiscal_year, 'status' => Str::headline((string) self::value($a->status)), 'filed' => self::value($a->filed_on)])),
            self::table('Applications (registration, extension, alteration)', ['type' => 'Type', 'number' => 'Application no.', 'applied' => 'Applied', 'decided' => 'Decision', 'status' => 'Status', 'until' => 'Extended until'],
                ReraApplication::where('rera_registration_id', $id)->orderBy('decision_date')->get()
                    ->map(fn (ReraApplication $a) => [
                        'type' => Str::headline((string) self::value($a->application_type)), 'number' => $a->application_no, 'applied' => self::value($a->applied_on),
                        'decided' => self::value($a->decision_date), 'status' => Str::headline((string) self::value($a->status)), 'until' => self::value($a->extended_until),
                    ])),
            self::table('Complaints on RERA', ['number' => 'Complaint no.', 'filed' => 'Filed', 'status' => 'Status', 'published' => 'Published', 'summary' => 'Summary (reviewer)'],
                ReraComplaint::where('rera_registration_id', $id)->orderByDesc('filed_on')->get()
                    ->map(fn (ReraComplaint $c) => [
                        'number' => $c->complaint_no, 'filed' => self::value($c->filed_on), 'status' => self::value($c->status),
                        'published' => $c->is_published ? 'Yes' : 'No', 'summary' => $c->summary,
                    ])),
            self::table('Certificate submissions', ['type' => 'Submission', 'on' => 'Submitted', 'architect' => 'Architect', 'engineer' => 'Engineer', 'ca' => 'CA', 'form8' => 'Form 8'],
                ReraCertificateSubmission::where('rera_registration_id', $id)->orderBy('submitted_on')->get()
                    ->map(fn (ReraCertificateSubmission $c) => [
                        'type' => $c->application_type, 'on' => self::value($c->submitted_on),
                        'architect' => self::yes($c->has_architect_cert), 'engineer' => self::yes($c->has_engineer_cert), 'ca' => self::yes($c->has_ca_cert), 'form8' => self::yes($c->has_form8),
                    ])),
            self::table('Approvals / NOCs on record', ['type' => 'Approval', 'block' => 'Block', 'label' => 'Name on portal'],
                ReraApprovalOnRecord::where('rera_registration_id', $id)->orderBy('approval_type')->get()
                    ->map(fn (ReraApprovalOnRecord $a) => ['type' => $a->approval_type->label(), 'block' => $a->block_name, 'label' => $a->name_on_portal])),
            self::financials($id),
            self::table('Other projects of this promoter (portal)', ['name' => 'Project', 'type' => 'Type', 'status' => 'Status', 'number' => 'Registration no.', 'ref' => 'Portal id'],
                ReraRelatedProject::where('rera_registration_id', $id)->orderBy('project_name_on_portal')->get()
                    ->map(fn ($r) => ['name' => $r->project_name_on_portal, 'type' => $r->project_type_on_portal, 'status' => $r->status_on_portal, 'number' => $r->registration_no, 'ref' => $r->portal_project_ref])),
            self::table('Changes detected between imports', ['on' => 'Detected', 'field' => 'Field', 'old' => 'Before', 'new' => 'After', 'significant' => 'Significant'],
                ReraFieldChange::where('rera_registration_id', $id)->latest('detected_at')->limit(200)->get()
                    ->map(fn (ReraFieldChange $c) => [
                        'on' => self::value($c->detected_at), 'field' => Str::headline($c->field_name), 'old' => $c->old_value, 'new' => $c->new_value,
                        'significant' => $c->is_significant ? 'Yes' : '',
                    ])),
        ]));
    }

    private static function promoter(ReraRegistration $reg): ?array
    {
        $promoter = $reg->rera_promoter_id ? ReraPromoter::find($reg->rera_promoter_id) : null;

        if (! $promoter) {
            return null;
        }

        $entity = $promoter->developer_entity_id ? DeveloperEntity::with('developer:id,brand_name')->find($promoter->developer_entity_id) : null;
        $group = $promoter->group_profile ?? [];

        return self::facts('Promoter', [
            'Name on portal' => $promoter->name_on_portal,
            'Portal promoter id' => $promoter->portal_promoter_ref,
            'Type' => $promoter->promoter_type_on_portal,
            'Status on portal' => $promoter->status_on_portal,
            'Office address' => $promoter->address_on_portal,
            'Company email' => $promoter->email_on_portal,
            'Company phone' => $promoter->phone_on_portal,
            'Legal entity' => $entity?->legal_name,
            'CIN / LLPIN' => $entity?->cin ?? $entity?->llpin,
            'PAN' => $entity?->pan_masked,
            'Developer brand' => $entity?->developer?->brand_name ?? 'Not linked yet',
            // Declared by the promoter, not verified by anyone.
            'Declared group name' => $group['developerGroupName'] ?? null,
            'Declared group website' => $group['websiteUrl'] ?? null,
            'Declared group office' => $group['officeAddress'] ?? null,
            'Declared projects (total / completed / ongoing)' => isset($group['totalProjectsTillDate'])
                ? "{$group['totalProjectsTillDate']} / ".($group['completedProjectsByGroupEntity'] ?? '?').' / '.($group['ongoingProjectsByGroupEntity'] ?? '?')
                : null,
            'Declared experience (group / Gujarat / other states, years)' => isset($group['yearsOfExperienceOfGroupEntity'])
                ? "{$group['yearsOfExperienceOfGroupEntity']} / ".($group['yearsOfExperienceInGujarat'] ?? '?').' / '.($group['yearsOfExperienceInOtherStates'] ?? '?')
                : null,
            'Declared area built (total / completed / ongoing, sq m)' => isset($group['totalAreaConstructedTillDate'])
                ? number_format((float) $group['totalAreaConstructedTillDate']).' / '.number_format((float) ($group['areaConstructedForCompletedProjects'] ?? 0)).' / '.number_format((float) ($group['areaConstructedForOngoingProjects'] ?? 0))
                : null,
        ]);
    }

    /** @return Collection<int, array<string, mixed>> */
    private static function people(ReraRegistration $reg): Collection
    {
        $entityId = $reg->rera_promoter_id ? ReraPromoter::whereKey($reg->rera_promoter_id)->value('developer_entity_id') : null;

        return $entityId
            ? PersonRole::where('developer_entity_id', $entityId)->with('person:id,full_name')->get()
                ->map(fn (PersonRole $r) => ['name' => $r->person?->full_name, 'role' => Str::headline($r->role)])
            : collect();
    }

    private static function financials(int $registrationId): ?array
    {
        $f = ReraFinancial::where('rera_registration_id', $registrationId)->first();

        return $f ? self::facts('Finance (as declared)', [
            'Estimated project cost' => $f->estimated_project_cost !== null ? '₹ '.number_format((float) $f->estimated_project_cost) : null,
            'Loan against estimated cost' => $f->loan_pct_of_cost !== null ? "{$f->loan_pct_of_cost}%" : null,
            'Collection (escrow) bank' => $f->designated_bank_name,
            'IFSC' => $f->designated_ifsc,
            'Account' => $f->designated_account_masked,
        ]) : null;
    }

    /** @param array<string, mixed> $values */
    private static function facts(string $title, array $values): ?array
    {
        $facts = collect($values)
            ->map(fn ($v, $label) => ['label' => $label, 'value' => self::value($v)])
            ->filter(fn ($f) => $f['value'] !== null && $f['value'] !== '')
            ->values()
            ->all();

        return $facts ? ['title' => $title, 'facts' => $facts] : null;
    }

    /** @param array<string, string> $columns */
    private static function table(string $title, array $columns, Collection $rows, bool $searchable = false): ?array
    {
        return $rows->isEmpty() ? null : [
            'title' => $title,
            'columns' => collect($columns)->map(fn ($label, $key) => ['key' => $key, 'label' => $label])->values()->all(),
            'rows' => $rows->values()->all(),
            'searchable' => $searchable,
        ];
    }

    private static function value(mixed $v): string|int|float|null
    {
        return match (true) {
            $v instanceof CarbonInterface => $v->toDateString(),
            $v instanceof \BackedEnum => $v->value,
            is_bool($v) => $v ? 'Yes' : 'No',
            default => $v,
        };
    }

    private static function sqm(mixed $v): ?string
    {
        return $v !== null ? number_format((float) $v, 2).' sq m ('.number_format((float) $v * 10.7639).' sq ft)' : null;
    }

    private static function number(mixed $v): ?float
    {
        return $v !== null ? (float) $v : null;
    }

    private static function yes(?bool $v): string
    {
        return $v ? 'Yes' : '—';
    }
}
