<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Projects\ProjectPublisher;
use App\Domain\Projects\ReraProjectSync;
use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Http\Presenters\AdminReraPresenter;
use App\Http\Requests\Admin\UpdateProjectRequest;
use App\Models\Amenity;
use App\Models\AuditLog;
use App\Models\City;
use App\Models\Developer;
use App\Models\Locality;
use App\Models\Media;
use App\Models\Project;
use App\Models\ProjectConfiguration;
use App\Models\ReraRegistration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /** project_type values — mirrors the enum in the create_projects_table migration. */
    public const TYPES = ['residential', 'commercial', 'mixed_use', 'plotted', 'villa', 'township', 'industrial', 'other'];

    public function index(Request $request): Response
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', Rule::in([...PublishState::values(), 'archived'])],
            'developer' => ['nullable', 'string', 'regex:/^(none|\\d+)$/'], // developer id, or "none" for unmapped
            'city' => ['nullable', 'integer'],
            'locality' => ['nullable', 'string', 'regex:/^(none|\\d+)$/'],
            'type' => ['nullable', Rule::in(self::TYPES)],
            'status' => ['nullable', Rule::in(ProjectStatus::values())],
            'rera' => ['nullable', Rule::in(['linked', 'missing'])],
        ]);

        $filters = [
            'q' => trim($request->string('q')->value()),
            'state' => $request->string('state')->value(),
            'developer' => $request->string('developer')->value(),
            'city' => $request->string('city')->value(),
            'locality' => $request->string('locality')->value(),
            'type' => $request->string('type')->value(),
            'status' => $request->string('status')->value(),
            'rera' => $request->string('rera')->value(),
        ];

        $search = $filters['q'];

        $projects = Project::query()
            ->when($filters['state'] === 'archived', fn ($q) => $q->onlyTrashed())
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('name', 'ilike', "%{$search}%")
                ->orWhere('slug', 'ilike', "%{$search}%")
                ->orWhere('address_line', 'ilike', "%{$search}%")
                ->orWhere('pincode', 'like', "%{$search}%")
                ->orWhereHas('developer', fn ($d) => $d->where('brand_name', 'ilike', "%{$search}%"))
                ->orWhereHas('locality', fn ($l) => $l->where('name', 'ilike', "%{$search}%"))
                ->orWhereHas('reraRegistrations', fn ($r) => $r->where('registration_number', 'ilike', "%{$search}%"))))
            ->when($filters['state'] !== '' && $filters['state'] !== 'archived', fn ($q) => $q->where('publish_state', $filters['state']))
            ->when($filters['developer'] === 'none', fn ($q) => $q->whereNull('developer_id'))
            ->when($filters['developer'] !== '' && $filters['developer'] !== 'none', fn ($q) => $q->where('developer_id', $filters['developer']))
            ->when($filters['city'] !== '', fn ($q) => $q->where('city_id', $filters['city']))
            ->when($filters['locality'] === 'none', fn ($q) => $q->whereNull('locality_id'))
            ->when($filters['locality'] !== '' && $filters['locality'] !== 'none', fn ($q) => $q->where('locality_id', $filters['locality']))
            ->when($filters['type'] !== '', fn ($q) => $q->where('project_type', $filters['type']))
            ->when($filters['status'] !== '', fn ($q) => $q->where('status', $filters['status']))
            ->when($filters['rera'] === 'linked', fn ($q) => $q->whereHas('reraRegistrations'))
            ->when($filters['rera'] === 'missing', fn ($q) => $q->whereDoesntHave('reraRegistrations'))
            ->with(['developer:id,brand_name', 'locality:id,name', 'city:id,name'])
            ->orderByRaw("case publish_state when 'draft' then 0 when 'in_review' then 1 else 2 end")
            ->orderBy('name')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Project $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'developer' => $p->developer?->brand_name,
                'location' => collect([$p->locality?->name, $p->city?->name])->filter()->implode(', '),
                'status' => $p->status->value,
                'publishState' => $p->publish_state->value,
                'archived' => $p->trashed(),
                'updatedAt' => $p->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/projects/index', [
            'projects' => $projects,
            'filters' => $filters,
            'options' => [
                // Only brands that actually have projects — the filter is for narrowing this list.
                'developers' => Developer::whereHas('projects', fn ($q) => $q->withTrashed())->orderBy('brand_name')->get(['id', 'brand_name'])
                    ->map(fn (Developer $d) => ['value' => (string) $d->id, 'label' => $d->brand_name]),
                'cities' => City::orderBy('name')->get(['id', 'name'])
                    ->map(fn (City $c) => ['value' => (string) $c->id, 'label' => $c->name]),
                // Localities are city-specific, so the picker only appears once a city is chosen.
                'localities' => $filters['city'] === '' ? [] : Locality::where('city_id', $filters['city'])->orderBy('name')->get(['id', 'name'])
                    ->map(fn (Locality $l) => ['value' => (string) $l->id, 'label' => $l->name]),
                'types' => self::TYPES,
                'statuses' => ProjectStatus::values(),
            ],
        ]);
    }

    public function edit(Request $request, Project $project, ProjectPublisher $publisher): Response
    {
        $registration = ReraRegistration::where('project_id', $project->id)->where('is_primary', true)->first();
        $selected = DB::table('project_amenities')->where('project_id', $project->id)->get(['amenity_id', 'source_kind'])->keyBy('amenity_id');

        return Inertia::render('admin/projects/edit', [
            'project' => [
                ...$project->only([
                    'id', 'name', 'slug', 'tagline', 'description', 'developer_id', 'project_type', 'locality_id',
                    'address_line', 'pincode', 'total_units', 'max_floors', 'total_towers',
                ]),
                'land_area_sqm' => $project->land_area_sqm !== null ? (float) $project->land_area_sqm : null,
                'open_space_pct' => $project->open_space_pct !== null ? (float) $project->open_space_pct : null,
                'latitude' => $project->latitude !== null ? (float) $project->latitude : null,
                'longitude' => $project->longitude !== null ? (float) $project->longitude : null,
                'lockedFields' => $project->locked_fields ?? [],
                'reraValues' => $registration ? ReraProjectSync::reraValues($registration) : [],
                'unitTypes' => $project->unit_types ?? [],
                'carpetSqft' => [$project->carpet_sqft_min, $project->carpet_sqft_max],
                'status' => $project->status->value,
                'launch_date' => $project->launch_date?->toDateString(),
                'marketed_possession_date' => $project->marketed_possession_date?->toDateString(),
                'publishState' => $project->publish_state->value,
                'archived' => $project->trashed(),
                'city' => $project->city()->value('name'),
                'priceSummary' => [
                    'min' => $project->price_min, 'max' => $project->price_max,
                    'bhk' => $project->bhk_options, 'onRequest' => $project->price_on_request,
                ],
            ],
            'rera' => $registration ? [
                'id' => $registration->id,
                'registrationNumber' => $registration->registration_number,
                'sourceUrl' => $registration->source_url,
                'reviewState' => $registration->review_state->value,
                'sections' => AdminReraPresenter::sections($registration),
                'facts' => array_values(array_filter([
                    ['label' => 'Registered on', 'value' => $registration->registration_date?->toDateString()],
                    ['label' => 'Original completion', 'value' => $registration->original_completion_date?->toDateString() ?? 'Unknown'],
                    ['label' => 'Revised completion', 'value' => $registration->revised_completion_date?->toDateString()],
                    ['label' => 'Actual completion', 'value' => $registration->actual_completion_date?->toDateString()],
                    ['label' => 'Extensions', 'value' => (string) $registration->extension_count],
                    ['label' => 'Derived status', 'value' => $registration->normalized_status?->label()],
                    ['label' => 'Configuration (portal)', 'value' => $registration->configuration_text],
                    ['label' => 'Carpet area (sq m)', 'value' => $registration->carpet_area_sqm_min ? "{$registration->carpet_area_sqm_min} – {$registration->carpet_area_sqm_max}" : null],
                    ['label' => 'Units (portal)', 'value' => $registration->total_units !== null ? (string) $registration->total_units : null],
                    ['label' => 'Last fetched', 'value' => $registration->last_fetched_at?->toDateString()],
                ], fn ($f) => filled($f['value']))),
            ] : null,
            'configurations' => ProjectConfiguration::where('project_id', $project->id)->orderBy('sort_order')->orderBy('bhk')->get()
                ->map(fn (ProjectConfiguration $c) => [
                    ...$c->only(['id', 'unit_type', 'label', 'total_units', 'available_units', 'price_on_request']),
                    'bhk' => $c->bhk !== null ? (float) $c->bhk : null,
                    'carpet_sqft_min' => $c->carpet_sqft_min !== null ? (float) $c->carpet_sqft_min : null,
                    'carpet_sqft_max' => $c->carpet_sqft_max !== null ? (float) $c->carpet_sqft_max : null,
                    'builtup_sqft' => $c->builtup_sqft !== null ? (float) $c->builtup_sqft : null,
                    'super_builtup_sqft' => $c->super_builtup_sqft !== null ? (float) $c->super_builtup_sqft : null,
                    'price_min' => $c->price_min !== null ? (float) $c->price_min : null,
                    'price_max' => $c->price_max !== null ? (float) $c->price_max : null,
                    'price_per_sqft' => $c->price_per_sqft !== null ? (float) $c->price_per_sqft : null,
                    'source_kind' => $c->source_kind->value,
                ]),
            'amenities' => Amenity::orderBy('category')->orderBy('name')->get(['id', 'name', 'category'])
                ->map(fn (Amenity $a) => [
                    'id' => $a->id,
                    'name' => $a->name,
                    'category' => $a->category,
                    'selected' => $selected->has($a->id),
                    'fromRera' => ($selected[$a->id]->source_kind ?? null) === 'rera_portal',
                ]),
            'media' => Media::where('mediable_type', $project->getMorphClass())->where('mediable_id', $project->id)
                ->orderBy('collection')->orderBy('sort_order')->get()
                ->map(fn (Media $m) => [
                    'id' => $m->id,
                    'url' => $m->path ? Storage::disk($m->disk)->url($m->path) : $m->external_url,
                    'collection' => $m->collection,
                    'caption' => $m->caption,
                    'isPrimary' => $m->is_primary,
                    'sourceKind' => $m->source_kind->value,
                ]),
            // What a buyer would miss on this page, and who has touched the record.
            'completeness' => $this->completeness($project, $registration),
            'activity' => $this->activity($project),
            'localities' => Locality::where('city_id', $project->city_id)->orderBy('name')->get(['id', 'name']),
            'developers' => Developer::orderBy('brand_name')->limit(500)->get(['id', 'brand_name']),
            'statuses' => ProjectStatus::values(),
            'blockers' => $publisher->blockers($project),
            'can' => [
                'manage' => $request->user()->can('projects.manage'),
                'publish' => $request->user()->can('projects.publish'),
            ],
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): RedirectResponse
    {
        $project->fill($request->validated());

        // A hand correction of a value that comes from RERA is kept: the next import leaves the field alone.
        $corrected = array_intersect(array_keys($project->getDirty()), [...ReraProjectSync::RERA_FIELDS, ...ReraProjectSync::FILLED_FIELDS]);
        $project->locked_fields = array_values(array_unique([...($project->locked_fields ?? []), ...$corrected]));
        $project->save();

        return back()->with('success', $corrected ? 'Project saved. Corrected RERA fields are now locked against imports.' : 'Project saved.');
    }

    /** Hand a field back to RERA: unlock it and, for RERA-owned facts, restore the RERA value now. */
    public function unlock(Request $request, Project $project, string $field): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage'), 403);
        abort_unless(in_array($field, [...ReraProjectSync::RERA_FIELDS, ...ReraProjectSync::FILLED_FIELDS], true), 404);

        $project->locked_fields = array_values(array_diff($project->locked_fields ?? [], [$field]));

        if (in_array($field, ReraProjectSync::RERA_FIELDS, true) && ($registration = $project->primaryRegistration()->first())) {
            $project->{$field} = ReraProjectSync::reraValues($registration)[$field];
        }

        $project->save();

        return back()->with('success', Str::headline($field).' follows RERA again.');
    }

    public function publish(Request $request, Project $project, ProjectPublisher $publisher): RedirectResponse
    {
        abort_unless($request->user()->can('projects.publish'), 403);
        $publisher->publish($project, $request->user());

        return back()->with('success', "{$project->name} is now live.");
    }

    public function unpublish(Request $request, Project $project, ProjectPublisher $publisher): RedirectResponse
    {
        abort_unless($request->user()->can('projects.publish'), 403);
        $publisher->unpublish($project, $request->user());

        return back()->with('success', "{$project->name} is hidden from the site.");
    }

    /**
     * What the project page would still be missing, grouped the way the editor's tabs are, so the
     * desk can see at a glance what is left before a reviewer can publish it.
     *
     * @return list<array{group: string, label: string, done: bool, hint: string|null, required: bool}>
     */
    private function completeness(Project $project, ?ReraRegistration $registration): array
    {
        $configurations = ProjectConfiguration::where('project_id', $project->id)->count();
        $media = Media::where('mediable_type', $project->getMorphClass())->where('mediable_id', $project->id);
        $amenities = DB::table('project_amenities')->where('project_id', $project->id)->count();

        $check = fn (string $group, string $label, bool $done, ?string $hint = null, bool $required = false) => [
            'group' => $group, 'label' => $label, 'done' => $done, 'hint' => $hint, 'required' => $required,
        ];

        return [
            $check('Overview', 'Developer brand', $project->developer_id !== null, 'Needed before publishing.', true),
            $check('Overview', 'Area (locality)', $project->locality_id !== null, 'Needed before publishing.', true),
            $check('Overview', 'Short tagline', filled($project->tagline)),
            $check('Overview', 'Description', filled($project->description)),
            $check('Overview', 'Street address', filled($project->address_line)),
            $check('Overview', 'Pincode', filled($project->pincode)),
            $check('Overview', 'Map location', $project->latitude !== null && $project->longitude !== null, 'Shows the project on the map.'),
            $check('Overview', 'Total units', $project->total_units !== null),
            $check('Overview', 'Towers / blocks', $project->total_towers !== null),
            $check('Overview', 'Possession date', $project->marketed_possession_date !== null),
            $check('RERA', 'RERA registration', $registration !== null, 'Only a RERA-registered project can be published.', true),
            $check('RERA', 'RERA record approved', $registration?->review_state?->value === 'approved', 'A RERA reviewer approves it.', true),
            $check('Configurations', 'At least one configuration', $configurations > 0, 'Drives the BHK and carpet-area filters.'),
            $check('Configurations', 'Price or "on request"', $project->price_min !== null || $project->price_on_request),
            $check('Amenities', 'Amenities listed', $amenities > 0),
            $check('Images', 'At least one image', (clone $media)->exists(), 'Needed before publishing.', true),
            $check('Images', 'Cover image chosen', (clone $media)->where('is_primary', true)->exists(), 'The card and the hero use it.'),
        ];
    }

    /**
     * Everything done to this project and the rows under it — configurations, images, amenities —
     * newest first, with who did it.
     *
     * @return list<array<string, mixed>>
     */
    private function activity(Project $project): array
    {
        $configurationIds = ProjectConfiguration::where('project_id', $project->id)->pluck('id');
        $mediaIds = Media::withTrashed()->where('mediable_type', $project->getMorphClass())->where('mediable_id', $project->id)->pluck('id');

        return AuditLog::query()
            ->with('actorUser:id,name')
            ->where(fn ($q) => $q
                ->where(fn ($w) => $w->where('auditable_type', $project->getMorphClass())->where('auditable_id', $project->id))
                ->orWhere(fn ($w) => $w->where('auditable_type', 'project_configuration')->whereIn('auditable_id', $configurationIds))
                ->orWhere(fn ($w) => $w->where('auditable_type', 'media')->whereIn('auditable_id', $mediaIds)))
            ->latest('id')
            ->limit(40)
            ->get()
            ->map(fn (AuditLog $l) => [
                'id' => $l->id,
                'at' => $l->created_at?->toIso8601String(),
                'actor' => $l->actorUser?->name ?? ucfirst($l->actor_type),
                'action' => $l->action,
                'subject' => $l->auditable_type === $project->getMorphClass() ? null : str_replace('_', ' ', $l->auditable_type),
                'fields' => array_values(array_diff(array_keys($l->new_values ?? []), ['updated_at', 'created_at'])),
            ])->all();
    }
}
