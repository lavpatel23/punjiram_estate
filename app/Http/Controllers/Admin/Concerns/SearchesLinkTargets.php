<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\Person;
use App\Models\Project;
use Illuminate\Http\Request;

/**
 * Server-side search behind the admin link picker: a public record or a court-case party
 * is attached to a brand, a legal entity, a project or a person, and those lists are far
 * too long to send to the browser.
 */
trait SearchesLinkTargets
{
    /** Morph aliases (App\Support\MorphMap) the picker can attach to, with their labels. */
    public const TARGET_TYPES = [
        'developer' => 'Developer brand',
        'developer_entity' => 'Legal entity',
        'project' => 'Project',
        'person' => 'Person',
    ];

    /**
     * Matches for ?target_type=…&target_q=…; empty until the admin types.
     *
     * @param  list<string>  $types  the subset this screen allows
     * @return list<array{type: string, id: int, label: string, hint: string|null}>
     */
    protected function searchTargets(Request $request, array $types): array
    {
        $type = $request->string('target_type')->value();
        $search = trim($request->string('target_q')->value());

        if ($search === '' || ! in_array($type, $types, true)) {
            return [];
        }

        $like = "%{$search}%";

        return match ($type) {
            'developer' => Developer::where('brand_name', 'ilike', $like)->orderBy('brand_name')->limit(20)->get()
                ->map(fn (Developer $d) => $this->target('developer', $d->id, $d->brand_name, "/{$d->slug}"))->all(),
            'developer_entity' => DeveloperEntity::where('legal_name', 'ilike', $like)->orderBy('legal_name')->limit(20)->get()
                ->map(fn (DeveloperEntity $e) => $this->target('developer_entity', $e->id, $e->legal_name, $e->cin ?: $e->llpin))->all(),
            'project' => Project::where('name', 'ilike', $like)->with('city:id,name')->orderBy('name')->limit(20)->get()
                ->map(fn (Project $p) => $this->target('project', $p->id, $p->name, $p->city?->name))->all(),
            'person' => Person::where('full_name', 'ilike', $like)->orderBy('full_name')->limit(20)->get()
                ->map(fn (Person $p) => $this->target('person', $p->id, $p->full_name, $p->din ? "DIN {$p->din}" : null))->all(),
            default => [],
        };
    }

    /** Display name of an already-attached target. */
    protected function targetLabel(string $type, int $id): string
    {
        return match ($type) {
            'developer' => (string) Developer::whereKey($id)->value('brand_name'),
            'developer_entity' => (string) DeveloperEntity::whereKey($id)->value('legal_name'),
            'project' => (string) Project::whereKey($id)->value('name'),
            'person' => (string) Person::whereKey($id)->value('full_name'),
            default => '',
        };
    }

    /**
     * The entities and projects that belong to a brand — a record or case attached to either
     * shows on that brand's profile, so the admin filters follow the same rule.
     *
     * @return array{entities: list<int>, projects: list<int>}
     */
    protected function developerScope(int $developerId): array
    {
        return [
            'entities' => DeveloperEntity::where('developer_id', $developerId)->pluck('id')->all(),
            'projects' => Project::where('developer_id', $developerId)->pluck('id')->all(),
        ];
    }

    /** @return array{type: string, id: int, label: string, hint: string|null} */
    private function target(string $type, int $id, string $label, ?string $hint): array
    {
        return ['type' => $type, 'id' => $id, 'label' => $label, 'hint' => $hint];
    }
}
