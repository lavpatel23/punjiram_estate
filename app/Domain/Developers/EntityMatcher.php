<?php

namespace App\Domain\Developers;

use App\Domain\Review\ReviewQueueService;
use App\Enums\EntityKind;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\Address;
use App\Models\DeveloperEntity;
use App\Models\DuplicateCandidate;
use App\Models\ReraPromoter;
use App\Models\State;
use App\Support\Names;
use Illuminate\Support\Str;

/**
 * Links a RERA promoter (as it appears on the portal) to a legal entity.
 *
 *  1. already linked                     → keep
 *  2. same CIN / LLPIN / PAN             → link (confidence 1.0): one legal entity can appear
 *                                           under several portal promoter ids and name spellings
 *  3. otherwise create the legal entity from the portal data; if an existing entity has a
 *     similar name, record a duplicate candidate for an admin to merge or dismiss.
 *
 * Mapping the entity to a developer BRAND is always an admin decision (review queue "entity_match");
 * BrandSuggester proposes brands from the signals SPVs of one builder share.
 */
class EntityMatcher
{
    /** pg_trgm similarity above which two entity names are flagged as possible duplicates. */
    public const DUPLICATE_THRESHOLD = 0.6;

    public function __construct(private ReviewQueueService $reviews) {}

    /** @param array<string, mixed> $promoter ReraProjectData::$promoter */
    public function resolve(ReraPromoter $reraPromoter, array $promoter, ?string $pan): DeveloperEntity
    {
        $panHash = self::panHash($pan);

        if ($reraPromoter->developer_entity_id && $reraPromoter->match_status !== 'rejected') {
            $entity = DeveloperEntity::findOrFail($reraPromoter->developer_entity_id);

            if ($panHash && ! $entity->pan_hash) {
                $entity->forceFill(['pan_hash' => $panHash])->save();
            }

            return $entity;
        }

        $entity = $this->findByIdentifier($promoter, $panHash);
        $confidence = $entity ? 1.0 : null;

        if (! $entity) {
            $entity = $this->create($promoter, $pan, $panHash);
            $this->flagSimilarNames($entity);
        }

        $reraPromoter->forceFill([
            'developer_entity_id' => $entity->id,
            'match_status' => 'auto_matched',
            'match_confidence' => $confidence,
            'matched_at' => now(),
        ])->save();

        if ($entity->developer_id === null) {
            $this->reviews->open('entity_match', $entity, priority: 2, meta: [
                'reason' => 'Legal entity imported from RERA is not linked to a developer brand yet.',
                'promoter_name' => $promoter['name'],
            ]);
        }

        return $entity;
    }

    /** Searchable stand-in for the encrypted PAN. Null for anything that is not a valid PAN. */
    public static function panHash(?string $pan): ?string
    {
        $pan = Str::upper(preg_replace('/\s+/', '', (string) $pan));

        return preg_match('/^[A-Z]{5}\d{4}[A-Z]$/', $pan) ? hash_hmac('sha256', $pan, (string) config('app.key')) : null;
    }

    private function findByIdentifier(array $promoter, ?string $panHash): ?DeveloperEntity
    {
        if ($promoter['cin'] && ($entity = DeveloperEntity::where('cin', $promoter['cin'])->first())) {
            return $entity;
        }

        if ($promoter['llpin'] && ($entity = DeveloperEntity::where('llpin', $promoter['llpin'])->first())) {
            return $entity;
        }

        return $panHash ? DeveloperEntity::where('pan_hash', $panHash)->oldest('id')->first() : null;
    }

    private function create(array $promoter, ?string $pan, ?string $panHash): DeveloperEntity
    {
        $pan = $pan ? Str::upper(trim($pan)) : null;

        $entity = DeveloperEntity::create([
            'legal_name' => Names::title($promoter['name']),
            'normalized_name' => Names::normalizeCompany($promoter['name']),
            'entity_kind' => $this->kind($promoter['type'] ?? null, $promoter['cin']),
            'date_of_incorporation' => $promoter['incorporated_on'],
            'registration_state_id' => State::where('code', 'GJ')->value('id'),
            'cin' => $promoter['cin'],
            'llpin' => $promoter['llpin'],
            'pan_encrypted' => $pan,
            'pan_masked' => $pan && strlen($pan) === 10 ? substr($pan, 0, 3).'*****'.substr($pan, -2) : null,
            'pan_hash' => $panHash,
            'email' => $promoter['email'] ? Str::lower($promoter['email']) : null,
            'phone' => $promoter['phone'],
            'website' => $promoter['website'],
            'verification_status' => VerificationStatus::SourceAvailable,
        ]);

        if (filled($promoter['address_parts']['line1'] ?? null)) {
            Address::create([
                'addressable_type' => $entity->getMorphClass(),
                'addressable_id' => $entity->id,
                'address_type' => 'corporate',
                'line1' => Str::limit($promoter['address_parts']['line1'], 250, ''),
                'state_id' => State::where('code', 'GJ')->value('id'),
                'pincode' => $promoter['address_parts']['pincode'],
                'source_kind' => SourceKind::ReraPortal,
                'verification_status' => VerificationStatus::SourceAvailable,
            ]);
        }

        return $entity;
    }

    private function flagSimilarNames(DeveloperEntity $entity): void
    {
        $similar = DeveloperEntity::query()
            ->where('id', '!=', $entity->id)
            ->selectRaw('id, similarity(normalized_name, ?) as score', [$entity->normalized_name])
            ->whereRaw('similarity(normalized_name, ?) >= ?', [$entity->normalized_name, self::DUPLICATE_THRESHOLD])
            ->orderByDesc('score')
            ->limit(5)
            ->get();

        foreach ($similar as $match) {
            DuplicateCandidate::firstOrCreate(
                ['entity_type' => 'developer_entity', 'record_a_id' => min($match->id, $entity->id), 'record_b_id' => max($match->id, $entity->id)],
                ['similarity' => round((float) $match->score, 3), 'match_reasons' => ['name_trgm' => round((float) $match->score, 3)]],
            );
        }
    }

    private function kind(?string $portalType, ?string $cin): EntityKind
    {
        return match (Str::upper(trim((string) $portalType))) {
            'COMPANY' => $cin && str_contains($cin, 'PLC') ? EntityKind::PublicLimited : EntityKind::PrivateLimited,
            'LLP', 'LIMITED LIABILITY PARTNERSHIP', 'LIMITED LIABILITY PARTNERSHIP FIRM' => EntityKind::Llp,
            'PARTNERSHIP', 'PARTNERSHIP FIRM' => EntityKind::Partnership,
            'PROPRIETORSHIP', 'PROPRIETOR' => EntityKind::Proprietorship,
            'INDIVIDUAL' => EntityKind::Individual,
            'TRUST' => EntityKind::Trust,
            'SOCIETY' => EntityKind::Society,
            'HUF' => EntityKind::Huf,
            'COOPERATIVE', 'CO-OPERATIVE SOCIETY' => EntityKind::Cooperative,
            'GOVERNMENT', 'GOVERNMENT BODY' => EntityKind::Government,
            default => EntityKind::Other,
        };
    }
}
