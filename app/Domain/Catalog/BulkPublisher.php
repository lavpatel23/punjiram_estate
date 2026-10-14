<?php

namespace App\Domain\Catalog;

use App\Domain\Developers\BrandSuggester;
use App\Domain\Developers\TrackRecordService;
use App\Domain\Review\ReviewDecisions;
use App\Enums\PublishState;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\User;
use App\Support\Audit;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Puts the whole imported catalogue online in one step (owner's decision, 13 Oct 2026):
 *
 *   1. brands  — each Brand-suggestion group becomes one brand (joining the brand a member already has);
 *                every company still without a brand gets its own, named from its legal name;
 *   2. builders — every brand with a company is published, with a factual short description from RERA;
 *   3. projects — every project linked to a builder and a RERA registration is published.
 *
 * Nothing is marked as reviewed or verified: verification badges keep their real state and the review
 * queues stay open. Everything published in one run shares `published_at`, so a run can be reverted.
 */
class BulkPublisher
{
    public function __construct(
        private BrandSuggester $suggester,
        private ReviewDecisions $reviews,
        private TrackRecordService $trackRecords,
    ) {}

    /** @return array{groups: int, groups_skipped: int, brands_created: int, entities_linked: int, developers: int, projects: int} */
    public function plan(): array
    {
        $clusters = $this->clusters();
        $clustered = $clusters->flatMap(fn ($c) => collect($c['members'])->whereNull('brand')->pluck('id'));

        return [
            'groups' => $clusters->where('skip', false)->count(),
            'groups_skipped' => $clusters->where('skip', true)->count(),
            'brands_created' => $clusters->where('skip', false)->filter(fn ($c) => $c['brands'] === [])->count()
                + DeveloperEntity::whereNull('developer_id')->whereNotIn('id', $clustered)->count(),
            'entities_linked' => DeveloperEntity::whereNull('developer_id')->count(),
            'developers' => Developer::where('publish_state', '!=', PublishState::Published)->count() + DeveloperEntity::whereNull('developer_id')->count(),
            'projects' => Project::where('publish_state', '!=', PublishState::Published)->whereHas('reraRegistrations', fn ($q) => $q->where('is_primary', true))->count(),
        ];
    }

    /** @return array<string, int|string> counts plus the run's timestamp (for --revert) */
    public function run(User $actor, ?callable $progress = null): array
    {
        $at = CarbonImmutable::now()->startOfSecond();
        $note = 'Linked automatically by catalog:publish-all';
        $counts = ['groups' => 0, 'groups_skipped' => 0, 'brands_created' => 0, 'entities_linked' => 0, 'developers' => 0, 'projects' => 0];
        $touched = [];

        // 1a. Brand-suggestion groups.
        foreach ($this->clusters() as $cluster) {
            if ($cluster['skip']) {
                $counts['groups_skipped']++;

                continue; // members already sit in different brands: a person must decide
            }

            $developer = $cluster['brands'] !== []
                ? Developer::findOrFail($cluster['brands'][0]['id'])
                : $this->createBrand($this->groupName($cluster), $counts);

            $ids = collect($cluster['members'])->whereNull('brand')->pluck('id')->all();
            $counts['entities_linked'] += $this->link($developer, $ids, $actor, "{$note} (brand group).");
            $touched[$developer->id] = true;
            $counts['groups']++;
            $progress && $progress('group');
        }

        // 1b. Every company still without a brand becomes its own brand.
        DeveloperEntity::whereNull('developer_id')->orderBy('id')->lazyById(200)->each(function (DeveloperEntity $entity) use (&$counts, &$touched, $actor, $note, $progress) {
            $developer = $this->createBrand($this->entityBrandName($entity->legal_name), $counts);
            $counts['entities_linked'] += $this->link($developer, [$entity->id], $actor, "{$note} (own brand).");
            $touched[$developer->id] = true;
            $progress && $progress('entity');
        });

        // 2. Builders.
        Developer::where('publish_state', '!=', PublishState::Published)
            ->whereHas('entities')
            ->orderBy('id')
            ->lazyById(200)
            ->each(function (Developer $developer) use ($at, $actor, &$counts, &$touched) {
                $developer->forceFill([
                    'short_description' => $developer->short_description ?: $this->description($developer),
                    'publish_state' => PublishState::Published,
                    'published_at' => $at,
                    'published_by' => $actor->id,
                ])->saveQuietly();
                $touched[$developer->id] = true;
                $counts['developers']++;
            });

        // 3. Projects (one statement; the run's timestamp marks them).
        $counts['projects'] = Project::where('publish_state', '!=', PublishState::Published)
            ->whereNotNull('developer_id')
            ->whereHas('reraRegistrations', fn ($q) => $q->where('is_primary', true))
            ->update(['publish_state' => PublishState::Published->value, 'published_at' => $at, 'published_by' => $actor->id]);

        foreach (Developer::whereIn('id', array_keys($touched))->lazyById(200) as $developer) {
            $this->trackRecords->refresh($developer);
            $progress && $progress('stats');
        }

        Audit::record('bulk_published', $actor, null, [...$counts, 'published_at' => $at->toIso8601String()]);

        return [...$counts, 'published_at' => $at->toIso8601String()];
    }

    /** Takes back what one run published (brands and links stay; they can be edited in the admin). */
    public function revert(User $actor, CarbonImmutable $at): array
    {
        $projects = Project::where('published_at', $at)->where('publish_state', PublishState::Published)
            ->update(['publish_state' => PublishState::Draft->value, 'published_at' => null, 'published_by' => null]);
        $developers = Developer::where('published_at', $at)->where('publish_state', PublishState::Published)
            ->update(['publish_state' => PublishState::Draft->value, 'published_at' => null, 'published_by' => null]);

        Audit::record('bulk_unpublished', $actor, null, ['projects' => $projects, 'developers' => $developers, 'published_at' => $at->toIso8601String()]);

        return ['projects' => $projects, 'developers' => $developers];
    }

    /** @return Collection<int, array<string, mixed>> suggester clusters, each flagged skip when its members are in several brands */
    private function clusters(): Collection
    {
        return $this->suggester->clusters()->map(fn ($c) => [...$c, 'skip' => count($c['brands']) > 1]);
    }

    /** @param list<int> $entityIds */
    private function link(Developer $developer, array $entityIds, User $actor, string $note): int
    {
        if ($entityIds === []) {
            return 0;
        }

        DB::transaction(function () use ($developer, $entityIds, $actor, $note) {
            DeveloperEntity::whereIn('id', $entityIds)->whereNull('developer_id')->update(['developer_id' => $developer->id]);
            Project::whereIn('promoter_entity_id', $entityIds)->whereNull('developer_id')->update(['developer_id' => $developer->id]);

            DeveloperEntity::whereIn('id', $entityIds)->get()
                ->each(fn (DeveloperEntity $e) => $this->reviews->closeFor('entity_match', $e, $actor, $note));
        });

        return count($entityIds);
    }

    private function createBrand(string $name, array &$counts): Developer
    {
        $counts['brands_created']++;
        $base = Str::slug($name) ?: 'developer';
        $slug = $base;

        for ($i = 2; Developer::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return Developer::create(['slug' => $slug, 'brand_name' => $name, 'onboarding_status' => 'imported']);
    }

    /** "Shivalik" for a group of Shivalik SPVs; a group without a shared word takes its first company's name. */
    private function groupName(array $cluster): string
    {
        $token = $cluster['suggestedName'];
        $first = collect($cluster['members'])->first();

        return str_word_count($token) === 1 && mb_strlen($token) > 2 && Str::lower($token) !== Str::lower((string) $first['legalName'])
            ? Str::title($token).' Group'
            : $this->entityBrandName($first['legalName']);
    }

    /** "SHIVALIK SQUARE LLP" → "Shivalik Square"; "Rashmi & Dobariya Developers Pvt. Ltd." → "Rashmi & Dobariya Developers". */
    private function entityBrandName(string $legalName): string
    {
        $name = trim(preg_replace('/[\s,.]*\b(private\s+limited|pvt\.?\s*ltd\.?|limited|ltd\.?|l\.?l\.?p\.?|\(opc\)|co\.?)\s*$/i', '', $legalName));
        $name = trim(preg_replace('/\s*-\s*$/', '', $name));

        return $name !== '' ? $name : $legalName;
    }

    /** One factual sentence from RERA data: how many registered projects, where, through how many companies. */
    private function description(Developer $developer): string
    {
        $entities = DeveloperEntity::where('developer_id', $developer->id)->count();
        $projects = Project::where('developer_id', $developer->id)->with('city:id,name')->get(['id', 'city_id']);
        $cities = $projects->pluck('city.name')->filter()->unique()->sort()->values();
        $count = $projects->count();

        return Str::limit(
            ($cities->isNotEmpty() ? $cities->join(', ', ' and ').' builder' : 'Builder')
            ." with {$count} RERA-registered ".Str::plural('project', $count)
            .', registered through '.$entities.' '.Str::plural('company', $entities).'.',
            295,
        );
    }
}
