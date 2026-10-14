<?php

namespace App\Domain\Developers;

use App\Models\DeveloperEntity;
use App\Models\Project;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Groups legal entities that are probably one builder, from the signals they share (BrandSignals).
 * Suggestions only: a reviewer confirms every link to a brand (BrandMapper).
 */
class BrandSuggester
{
    /** Pair score at which two entities are suggested as the same builder, e.g. website + name word, or email domain + one shared person. */
    public const LINK_THRESHOLD = 0.5;

    /**
     * A link also needs this many different KINDS of evidence. One shared value alone (a phone, a website)
     * is often a filing consultant's or a typo, and groups are transitive, so single-signal links chain
     * unrelated builders together (seen in the first full GujRERA import).
     */
    public const MIN_SIGNAL_KINDS = 2;

    /** A value shared by more entities than this is too common to mean anything (a popular CA's domain, "Rajesh Patel"). */
    public const MAX_SHARED_BY = 40;

    /** At most two shared people count towards a pair's score. */
    private const MAX_PEOPLE = 2;

    private const LABELS = [
        'web_domain' => 'Website',
        'email_domain' => 'Email domain',
        'phone' => 'Phone',
        'group_name' => 'RERA developer group',
        'person' => 'Same person',
        'office' => 'Office',
        'name_token' => 'Name',
    ];

    /**
     * Brands that an entity probably belongs to, best first: brands of entities in its group
     * (directly linked, or linked through another SPV of the same builder).
     *
     * @return Collection<int, array{id: int, brandName: string, score: float, reasons: list<string>}>
     */
    public function brandsFor(DeveloperEntity $entity): Collection
    {
        $pairs = $this->linkedPairs();
        $root = $this->components($pairs);

        if (! isset($root[$entity->id])) {
            return collect();
        }

        $group = collect($root)->filter(fn ($r) => $r === $root[$entity->id])->keys();
        $own = $pairs->filter(fn ($p) => $p['a'] === $entity->id || $p['b'] === $entity->id);
        $reasons = $own->flatMap(fn ($p) => $p['reasons'])->unique()->values()->all();

        return DeveloperEntity::query()
            ->whereIn('id', $group)
            ->whereNotNull('developer_id')
            ->where('developer_id', '!=', $entity->developer_id ?? 0)
            ->with('developer:id,brand_name')
            ->get(['id', 'developer_id'])
            ->groupBy('developer_id')
            ->map(function (Collection $members) use ($own, $reasons) {
                $ids = $members->pluck('id')->all();
                $direct = $own->filter(fn ($p) => in_array($p['a'], $ids, true) || in_array($p['b'], $ids, true));

                return [
                    'id' => $members[0]->developer_id,
                    'brandName' => $members[0]->developer->brand_name,
                    'score' => round(min(1, (float) ($direct->max('score') ?? $own->max('score'))), 2),
                    'reasons' => $direct->isNotEmpty() ? $direct->flatMap(fn ($p) => $p['reasons'])->unique()->values()->all() : ['Linked through another entity in its group', ...$reasons],
                ];
            })
            ->sortByDesc('score')
            ->values();
    }

    /**
     * Groups of entities that look like one builder and still have at least one entity without a brand.
     *
     * @return Collection<int, array{key: string, suggestedName: string, brands: list<array{id: int, brandName: string}>, reasons: list<array{label: string, value: string, count: int}>, members: list<array<string, mixed>>}>
     */
    public function clusters(): Collection
    {
        $pairs = $this->linkedPairs();
        $groups = collect($this->components($pairs))->groupBy(fn ($root) => $root, preserveKeys: true)
            ->map(fn (Collection $members) => $members->keys());

        if ($groups->isEmpty()) {
            return collect();
        }

        $entities = DeveloperEntity::query()
            ->whereIn('id', $groups->flatten())
            ->with(['developer:id,brand_name', 'signals:id,developer_entity_id,signal,value'])
            ->get(['id', 'legal_name', 'entity_kind', 'developer_id'])
            ->keyBy('id');

        $projectCounts = Project::query()
            ->whereIn('promoter_entity_id', $entities->keys())
            ->selectRaw('promoter_entity_id, count(*) as aggregate')
            ->groupBy('promoter_entity_id')
            ->pluck('aggregate', 'promoter_entity_id');

        return $groups
            ->map(function (Collection $ids) use ($entities, $projectCounts, $pairs) {
                $members = $ids->map(fn ($id) => $entities[$id] ?? null)->filter();

                if ($members->every(fn ($e) => $e->developer_id !== null) && $members->pluck('developer_id')->unique()->count() === 1) {
                    return null; // already one brand: nothing to decide
                }

                $idSet = $members->pluck('id')->flip();
                $links = $pairs->filter(fn ($p) => isset($idSet[$p['a']], $idSet[$p['b']]));

                return [
                    'key' => 'c'.$members->pluck('id')->min(),
                    'suggestedName' => $this->suggestName($members),
                    'brands' => $members->pluck('developer')->filter()->unique('id')
                        ->map(fn ($d) => ['id' => $d->id, 'brandName' => $d->brand_name])->values()->all(),
                    'reasons' => $this->sharedValues($members),
                    'members' => $members->map(fn (DeveloperEntity $e) => [
                        'id' => $e->id,
                        'legalName' => $e->legal_name,
                        'kind' => $e->entity_kind->label(),
                        'brand' => $e->developer?->brand_name,
                        'projects' => (int) ($projectCounts[$e->id] ?? 0),
                        'strength' => round(min(1, (float) $links->filter(fn ($p) => $p['a'] === $e->id || $p['b'] === $e->id)->max('score')), 2),
                    ])->sortBy('legalName')->values()->all(),
                ];
            })
            ->filter()
            ->sortByDesc(fn ($c) => count($c['members']))
            ->values();
    }

    /**
     * Scored pairs of entities that share at least one (not too common) signal value.
     *
     * @return Collection<int, array{a: int, b: int, score: float, kinds: int, reasons: list<string>}>
     */
    public function pairs(?int $entityId = null): Collection
    {
        $common = DB::table('developer_entity_signals as s')
            ->join('developer_entities as e', fn ($j) => $j->on('e.id', '=', 's.developer_entity_id')->whereNull('e.deleted_at'))
            ->select('s.signal', 's.value')
            ->groupBy('s.signal', 's.value')
            ->havingRaw('count(distinct s.developer_entity_id) between 2 and ?', [self::MAX_SHARED_BY]);

        $rows = DB::table('developer_entity_signals as a')
            ->join('developer_entity_signals as b', function ($j) {
                $j->on('a.signal', '=', 'b.signal')
                    ->on('a.value', '=', 'b.value')
                    ->on('a.developer_entity_id', '<', 'b.developer_entity_id');
            })
            ->joinSub($common, 'c', fn ($j) => $j->on('c.signal', '=', 'a.signal')->on('c.value', '=', 'a.value'))
            ->when($entityId, fn ($q) => $q->where(fn ($w) => $w->where('a.developer_entity_id', $entityId)->orWhere('b.developer_entity_id', $entityId)))
            ->get(['a.developer_entity_id as a', 'b.developer_entity_id as b', 'a.signal', 'a.value']);

        return $rows
            ->groupBy(fn ($r) => $r->a.'-'.$r->b)
            ->map(function (Collection $shared) {
                $score = 0.0;
                $people = 0;

                foreach ($shared as $r) {
                    if ($r->signal === 'person' && ++$people > self::MAX_PEOPLE) {
                        continue;
                    }

                    $score += BrandSignals::WEIGHTS[$r->signal] ?? 0;
                }

                return [
                    'a' => (int) $shared[0]->a,
                    'b' => (int) $shared[0]->b,
                    'score' => round($score, 2),
                    'kinds' => $shared->pluck('signal')->unique()->count(),
                    'reasons' => $shared->map(fn ($r) => self::LABELS[$r->signal].': '.$this->display($r->signal, $r->value))->values()->all(),
                ];
            })
            ->values();
    }

    /** @return Collection<int, array{a: int, b: int, score: float, reasons: list<string>}> pairs strong enough to suggest one builder */
    private function linkedPairs(): Collection
    {
        return $this->pairs()->filter(fn ($p) => $p['score'] >= self::LINK_THRESHOLD && $p['kinds'] >= self::MIN_SIGNAL_KINDS)->values();
    }

    /**
     * Connected groups of linked entities (union-find): A–B and B–C put A, B and C in one group.
     *
     * @return array<int, int> entity id => group root id (only entities that have at least one link)
     */
    private function components(Collection $pairs): array
    {
        $parent = [];
        $find = function (int $x) use (&$parent, &$find): int {
            $parent[$x] ??= $x;

            return $parent[$x] === $x ? $x : ($parent[$x] = $find($parent[$x]));
        };

        foreach ($pairs as $p) {
            $parent[$find($p['a'])] = $find($p['b']);
        }

        return collect(array_keys($parent))->mapWithKeys(fn ($id) => [$id => $find($id)])->all();
    }

    /** @return list<array{label: string, value: string, count: int}> values held by two or more members, strongest first */
    private function sharedValues(Collection $members): array
    {
        return $members
            ->flatMap(fn (DeveloperEntity $e) => $e->signals->map(fn ($s) => ['signal' => $s->signal, 'value' => $s->value]))
            ->groupBy(fn ($s) => $s['signal'].'|'.$s['value'])
            ->filter(fn ($g) => $g->count() > 1)
            ->map(fn ($g) => [
                'label' => self::LABELS[$g[0]['signal']],
                'value' => $this->display($g[0]['signal'], $g[0]['value']),
                'count' => $g->count(),
                'weight' => BrandSignals::WEIGHTS[$g[0]['signal']],
            ])
            ->sortBy([['weight', 'desc'], ['count', 'desc']])
            ->map(fn ($r) => collect($r)->except('weight')->all())
            ->values()
            ->all();
    }

    /** Existing brand name if any member has one, else the most common distinctive name word: "Shivalik". */
    private function suggestName(Collection $members): string
    {
        $brand = $members->pluck('developer')->filter()->countBy('brand_name')->sortDesc()->keys()->first();

        if ($brand) {
            return $brand;
        }

        $token = $members->flatMap(fn ($e) => $e->signals->where('signal', 'name_token')->pluck('value'))
            ->countBy()->sortDesc()->keys()->first();

        return $token ? Str::title($token) : $members->first()->legal_name;
    }

    private function display(string $signal, string $value): string
    {
        return match ($signal) {
            'email_domain' => '@'.$value,
            'phone' => '•••••'.substr($value, -5), // reviewers see enough to compare, not the full number
            'person', 'group_name', 'office', 'name_token' => Str::title($value),
            default => $value,
        };
    }
}
