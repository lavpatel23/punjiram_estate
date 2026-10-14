<?php

namespace App\Domain\Developers;

use App\Domain\Review\ReviewDecisions;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DuplicateCandidate;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Links a legal entity (LLP / company / firm that registered projects on RERA) to the developer
 * brand buyers know. Track record, people and complaints then roll up across all of a brand's entities.
 */
class BrandMapper
{
    public function __construct(private ReviewDecisions $reviews, private TrackRecordService $trackRecords) {}

    public function createBrand(string $brandName, User $actor): Developer
    {
        return Developer::create([
            'slug' => $this->uniqueSlug($brandName),
            'brand_name' => trim($brandName),
            'onboarding_status' => 'imported',
        ]);
    }

    public function map(DeveloperEntity $entity, Developer $developer, User $actor): void
    {
        $previous = $entity->developer_id;

        DB::transaction(function () use ($entity, $developer, $actor, $previous) {
            $entity->update(['developer_id' => $developer->id]);

            // Projects registered by this entity follow it to the brand (unless a reviewer set another brand).
            Project::where('promoter_entity_id', $entity->id)
                ->where(fn ($q) => $q->whereNull('developer_id')->orWhere('developer_id', $previous))
                ->get()
                ->each(fn (Project $p) => $p->update(['developer_id' => $developer->id]));

            Audit::record('mapped_to_brand', $entity, ['developer_id' => $previous], ['developer_id' => $developer->id]);

            $this->reviews->closeFor('entity_match', $entity, $actor, "Linked to brand {$developer->brand_name}");
            $this->flagSamePeople($developer);
        });

        $this->trackRecords->refresh($developer);

        if ($previous && $previous !== $developer->id && ($old = Developer::find($previous))) {
            $this->trackRecords->refresh($old); // the brand it was moved away from
        }
    }

    /** The same name on two entities of one brand is very likely one person — queue them for a merge decision. */
    private function flagSamePeople(Developer $developer): void
    {
        $byName = PersonRole::query()
            ->whereIn('developer_entity_id', DeveloperEntity::where('developer_id', $developer->id)->select('id'))
            ->with('person:id,normalized_name')
            ->get()
            ->pluck('person')
            ->unique('id')
            ->groupBy('normalized_name');

        foreach ($byName as $people) {
            $ids = $people->pluck('id')->sort()->values();

            for ($i = 0; $i < $ids->count() - 1; $i++) {
                DuplicateCandidate::firstOrCreate(
                    ['entity_type' => 'person', 'record_a_id' => $ids[$i], 'record_b_id' => $ids[$i + 1]],
                    ['similarity' => 1.0, 'match_reasons' => ['same_name' => true, 'same_brand' => $developer->slug]],
                );
            }
        }
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'developer';
        $slug = $base;

        for ($i = 2; Developer::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
