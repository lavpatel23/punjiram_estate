<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Developers\BrandMapper;
use App\Domain\Developers\DeveloperPublisher;
use App\Domain\Review\ReviewQueueService;
use App\Enums\PublishState;
use App\Enums\SourceKind;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateDeveloperRequest;
use App\Models\AuditLog;
use App\Models\City;
use App\Models\Developer;
use App\Models\DeveloperAward;
use App\Models\DeveloperContact;
use App\Models\DeveloperEntity;
use App\Models\DeveloperMembership;
use App\Models\DeveloperVerificationCheck;
use App\Models\Media;
use App\Models\PersonRole;
use App\Models\Project;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DeveloperController extends Controller
{
    public const CHECK_TYPES = [
        'developer_identity' => 'Developer identity',
        'rera_promoter_identity' => 'RERA promoter identity',
        'project_registrations' => 'Project registrations',
        'entity_information' => 'Entity information',
        'key_people' => 'Key people',
        'office_address' => 'Office address',
        'contact_details' => 'Contact details',
        'documents' => 'Documents',
    ];

    public function index(Request $request): Response
    {
        $search = trim($request->string('q')->value());
        $state = $request->string('state')->value();

        $developers = Developer::query()
            ->when($search !== '', fn ($q) => $q->where('brand_name', 'ilike', "%{$search}%"))
            ->when($state !== '', fn ($q) => $q->where('publish_state', $state))
            ->withCount(['entities', 'projects'])
            ->orderBy('brand_name')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Developer $d) => [
                'id' => $d->id,
                'brandName' => $d->brand_name,
                'logo' => $d->logo_path ? Storage::disk('public')->url($d->logo_path) : null,
                'slug' => $d->slug,
                'publishState' => $d->publish_state->value,
                'verificationStatus' => $d->verification_status->value,
                'isFeatured' => $d->is_featured,
                'entities' => $d->entities_count,
                'projects' => $d->projects_count,
                'updatedAt' => $d->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/developers/index', [
            'developers' => $developers,
            'filters' => ['q' => $search, 'state' => $state],
            'unmappedEntities' => DeveloperEntity::whereNull('developer_id')->count(),
            'canManage' => $request->user()->can('developers.manage'),
        ]);
    }

    public function store(Request $request, BrandMapper $mapper): RedirectResponse
    {
        abort_unless($request->user()->can('developers.manage'), 403);
        $data = $request->validate(['brand_name' => ['required', 'string', 'min:2', 'max:200']]);

        $developer = $mapper->createBrand($data['brand_name'], $request->user());

        return redirect()->route('admin.developers.edit', $developer)->with('success', 'Developer brand created.');
    }

    public function edit(Request $request, Developer $developer, DeveloperPublisher $publisher): Response
    {
        $checks = DeveloperVerificationCheck::where('developer_id', $developer->id)->whereNull('entity_id')
            ->with('checkedBy:id,name')->get()->keyBy('check_type');

        return Inertia::render('admin/developers/edit', [
            'developer' => [
                'id' => $developer->id,
                'brand_name' => $developer->brand_name,
                'slug' => $developer->slug,
                'short_description' => $developer->short_description,
                'about' => $developer->about,
                'founded_year' => $developer->founded_year,
                'hq_city_id' => $developer->hq_city_id,
                'website' => $developer->website,
                'market_tier' => $developer->market_tier,
                'publishState' => $developer->publish_state->value,
                'isFeatured' => $developer->is_featured,
                'publishedAt' => $developer->published_at?->toIso8601String(),
            ],
            'cities' => City::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'entities' => DeveloperEntity::where('developer_id', $developer->id)->orderBy('legal_name')->get()->map(fn (DeveloperEntity $e) => [
                'id' => $e->id,
                'legalName' => $e->legal_name,
                'kind' => $e->entity_kind->label(),
                'identifier' => $e->cin ?? $e->llpin,
                'verificationStatus' => $e->verification_status->value,
            ]),
            'people' => PersonRole::query()
                ->where(fn ($q) => $q->where('developer_id', $developer->id)
                    ->orWhereIn('developer_entity_id', DeveloperEntity::where('developer_id', $developer->id)->select('id')))
                ->with(['person', 'developerEntity:id,legal_name'])
                ->orderByDesc('is_highlighted')->orderBy('display_order')
                ->get()
                ->map(fn (PersonRole $r) => [
                    'id' => $r->id,
                    'name' => $r->person?->full_name,
                    'role' => $r->role,
                    'roleLabel' => str_replace('_', ' ', $r->role),
                    'designation' => $r->designation,
                    'entityId' => $r->developer_entity_id,
                    'entity' => $r->developerEntity?->legal_name,
                    'isHighlighted' => $r->is_highlighted,
                    'displayOrder' => $r->display_order,
                    'appointedOn' => $r->appointed_on?->toDateString(),
                    'bio' => $r->person?->bio_short,
                    'din' => $r->person?->din,
                    'linkedin' => $r->person?->linkedin_url,
                    'photo' => $r->person?->photo_path ? Storage::disk('public')->url($r->person->photo_path) : null,
                    'fromRera' => $r->source_kind === SourceKind::ReraPortal,
                    'verificationStatus' => $r->verification_status->value,
                ]),
            'images' => $this->images($developer),
            'contacts' => DeveloperContact::where('developer_id', $developer->id)->orderBy('contact_type')->get()
                ->map(fn (DeveloperContact $c) => $c->only(['id', 'contact_type', 'label', 'phone', 'email', 'whatsapp', 'is_public'])),
            'memberships' => DeveloperMembership::where('developer_id', $developer->id)->orderBy('organisation')->get()
                ->map(fn (DeveloperMembership $m) => [
                    ...$m->only(['id', 'organisation', 'membership_no']),
                    'valid_from' => $m->valid_from?->toDateString(),
                    'valid_to' => $m->valid_to?->toDateString(),
                    'verification_status' => $m->verification_status->value,
                ]),
            'awards' => DeveloperAward::where('developer_id', $developer->id)->orderByDesc('award_year')->get()
                ->map(fn (DeveloperAward $a) => [
                    ...$a->only(['id', 'title', 'awarded_by', 'award_year', 'project_id', 'source_url']),
                    'verification_status' => $a->verification_status->value,
                ]),
            'options' => [
                'roles' => DeveloperContentController::PERSON_ROLES,
                'contactTypes' => DeveloperContentController::CONTACT_TYPES,
                'imageSources' => array_map(fn ($s) => $s->value, DeveloperContentController::IMAGE_SOURCES),
            ],
            'checks' => collect(self::CHECK_TYPES)->map(function ($label, $type) use ($checks) {
                $check = $checks->get($type);

                return [
                    'type' => $type,
                    'label' => $label,
                    'status' => $check->status ?? 'pending',
                    'notes' => $check?->notes,
                    'sourceUrl' => $check?->source_url,
                    'validUntil' => $check?->valid_until?->toDateString(),
                    'checkedBy' => $check?->checkedBy?->name,
                    'checkedAt' => $check?->checked_at?->toIso8601String(),
                ];
            })->values(),
            'projects' => Project::where('developer_id', $developer->id)->orderBy('name')->get(['id', 'name', 'status', 'publish_state'])
                ->map(fn (Project $p) => ['id' => $p->id, 'name' => $p->name, 'status' => $p->status->value, 'publishState' => $p->publish_state->value]),
            'stats' => $developer->stats()->first()?->only([
                'total_projects', 'completed', 'ongoing', 'upcoming', 'completed_on_time', 'completed_after_original_date',
                'projects_ever_extended', 'currently_delayed', 'avg_delay_days_completed', 'computed_at',
            ]),
            'activity' => $this->activity($developer),
            'blockers' => $publisher->blockers($developer),
            'can' => [
                'manage' => $request->user()->can('developers.manage'),
                'publish' => $request->user()->can('developers.publish'),
                'verify' => $request->user()->can('verification.manage'),
            ],
        ]);
    }

    /** @return array{logo: ?array, cover: ?array, gallery: list<array<string, mixed>>} */
    private function images(Developer $developer): array
    {
        $media = Media::where('mediable_type', $developer->getMorphClass())->where('mediable_id', $developer->id)
            ->orderBy('sort_order')->get();
        $shape = fn (Media $m) => [
            'id' => $m->id,
            'url' => $m->path ? Storage::disk($m->disk)->url($m->path) : $m->external_url,
            'caption' => $m->caption,
            'width' => $m->width,
            'height' => $m->height,
            'sourceKind' => $m->source_kind->value,
        ];

        return [
            'logo' => ($logo = $media->firstWhere('collection', 'logo')) ? $shape($logo) : null,
            'cover' => ($cover = $media->firstWhere('collection', 'cover')) ? $shape($cover) : null,
            'gallery' => $media->where('collection', 'gallery')->map($shape)->values()->all(),
        ];
    }

    public function update(UpdateDeveloperRequest $request, Developer $developer): RedirectResponse
    {
        $developer->update($request->validated());

        return back()->with('success', 'Developer saved.');
    }

    /**
     * Delete a brand that is not live. Its legal entities and projects stay (they come from RERA) and
     * go back to the "Entity → brand" queue to be linked again.
     */
    public function destroy(Request $request, Developer $developer, ReviewQueueService $reviews): RedirectResponse
    {
        if ($developer->publish_state === PublishState::Published) {
            return back()->with('error', 'Unpublish the developer before deleting it.');
        }

        DB::transaction(function () use ($developer, $reviews) {
            Project::where('developer_id', $developer->id)->get()->each(fn (Project $p) => $p->update(['developer_id' => null]));

            DeveloperEntity::where('developer_id', $developer->id)->get()->each(function (DeveloperEntity $entity) use ($reviews) {
                $entity->update(['developer_id' => null]);
                $reviews->open('entity_match', $entity, priority: 2, meta: ['reason' => 'Its developer brand was deleted; link it to a brand again.']);
            });

            PersonRole::where('developer_id', $developer->id)->where('source_kind', '!=', SourceKind::ReraPortal->value)->delete();
            $developer->delete(); // audited by the Auditable trait
        });

        return redirect()->route('admin.developers.index')->with('success', "{$developer->brand_name} deleted. Its legal entities are back in the review queue.");
    }

    public function publish(Request $request, Developer $developer, DeveloperPublisher $publisher): RedirectResponse
    {
        abort_unless($request->user()->can('developers.publish'), 403);
        $publisher->publish($developer, $request->user());

        return back()->with('success', "{$developer->brand_name} is now live.");
    }

    public function unpublish(Request $request, Developer $developer, DeveloperPublisher $publisher): RedirectResponse
    {
        abort_unless($request->user()->can('developers.publish'), 403);
        $publisher->unpublish($developer, $request->user());

        return back()->with('success', "{$developer->brand_name} and its projects are hidden from the site.");
    }

    public function feature(Request $request, Developer $developer): RedirectResponse
    {
        abort_unless($request->user()->can('developers.publish'), 403);
        $developer->update(['is_featured' => ! $developer->is_featured]);

        return back()->with('success', $developer->is_featured ? 'Featured on the home page.' : 'No longer featured.');
    }

    public function highlightPerson(Request $request, Developer $developer, PersonRole $role): RedirectResponse
    {
        abort_unless($request->user()->can('developers.manage'), 403);
        $role->update(['is_highlighted' => ! $role->is_highlighted]);

        return back();
    }

    public function updateCheck(Request $request, Developer $developer, string $type): RedirectResponse
    {
        abort_unless($request->user()->can('verification.manage'), 403);
        abort_unless(array_key_exists($type, self::CHECK_TYPES), 404);

        $data = $request->validate([
            'status' => ['required', 'in:pending,verified,partially_verified,failed,not_applicable,expired'],
            'notes' => ['nullable', 'string', 'max:2000', 'required_if:status,failed,partially_verified'],
            'source_url' => ['nullable', 'url:http,https', 'max:500'],
            'valid_until' => ['nullable', 'date', 'after:today'],
        ]);

        $check = DeveloperVerificationCheck::updateOrCreate(
            ['developer_id' => $developer->id, 'entity_id' => null, 'check_type' => $type],
            $data + ['checked_by' => $request->user()->id, 'checked_at' => now()],
        );

        if ($data['status'] === 'verified') {
            Audit::record('verified', $check, null, ['check_type' => $type]);
            $developer->update(['last_verified_at' => now()]);
        }

        return back()->with('success', self::CHECK_TYPES[$type].' check saved.');
    }

    /**
     * Who touched this brand and the rows under it — its legal entities, people and verification
     * checks — newest first.
     *
     * @return list<array<string, mixed>>
     */
    private function activity(Developer $developer): array
    {
        $entityIds = DeveloperEntity::withTrashed()->where('developer_id', $developer->id)->pluck('id');
        $roleIds = PersonRole::whereIn('developer_entity_id', $entityIds)->pluck('id');
        $checkIds = DeveloperVerificationCheck::where('developer_id', $developer->id)->pluck('id');

        return AuditLog::query()
            ->with('actorUser:id,name')
            ->where(fn ($q) => $q
                ->where(fn ($w) => $w->where('auditable_type', $developer->getMorphClass())->where('auditable_id', $developer->id))
                ->orWhere(fn ($w) => $w->where('auditable_type', 'developer_entity')->whereIn('auditable_id', $entityIds))
                ->orWhere(fn ($w) => $w->where('auditable_type', 'person_role')->whereIn('auditable_id', $roleIds))
                ->orWhere(fn ($w) => $w->where('auditable_type', 'developer_verification_check')->whereIn('auditable_id', $checkIds)))
            ->latest('id')
            ->limit(40)
            ->get()
            ->map(fn (AuditLog $l) => [
                'id' => $l->id,
                'at' => $l->created_at?->toIso8601String(),
                'actor' => $l->actorUser?->name ?? ucfirst($l->actor_type),
                'action' => $l->action,
                'subject' => $l->auditable_type === $developer->getMorphClass() ? null : str_replace('_', ' ', $l->auditable_type),
                'fields' => array_values(array_diff(array_keys($l->new_values ?? []), ['updated_at', 'created_at'])),
            ])->all();
    }
}
