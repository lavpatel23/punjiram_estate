<?php

namespace App\Http\Controllers\Web;

use App\Domain\Geo\CityContext;
use App\Domain\Projects\SearchQuery;
use App\Enums\AccessLevel;
use App\Enums\PublishState;
use App\Http\Controllers\Admin\DeveloperController as AdminDeveloperController;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Http\Presenters\ScorePresenter;
use App\Models\City;
use App\Models\Developer;
use App\Models\DeveloperAward;
use App\Models\DeveloperContact;
use App\Models\DeveloperEntity;
use App\Models\DeveloperEntityRelation;
use App\Models\DeveloperMembership;
use App\Models\DeveloperVerificationCheck;
use App\Models\Document;
use App\Models\LegalCaseParty;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\PublicRecordLink;
use App\Models\RecordResponse;
use App\Models\ReraComplaint;
use App\Models\ReraOrder;
use App\Models\ReraRegistration;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DeveloperController extends Controller
{
    public function __construct(private CityContext $cities) {}

    /** Developer directory (requirements §2 "Developer directory"). */
    public function index(Request $request): Response
    {
        $q = trim($request->string('q')->value());
        // No ?city= means "the city in the header"; an empty one means the buyer asked for all cities.
        $city = $request->has('city') ? $request->string('city')->value() : (string) $this->cities->current()?->slug;

        $developers = Developer::query()
            ->where('publish_state', PublishState::Published)
            ->when($q !== '', fn ($b) => $b->where('brand_name', 'ilike', "%{$q}%"))
            // "In this city" means they build here, not that their office is here.
            ->when($city !== '', fn ($b) => $b->whereHas('projects', fn ($p) => $p
                ->where('publish_state', PublishState::Published)
                ->whereHas('city', fn ($c) => $c->where('slug', $city))))
            ->when($request->boolean('verified'), fn ($b) => $b->where('verification_status', 'verified'))
            ->with(['stats', 'hqCity:id,name', 'media'])
            ->orderByDesc('is_featured')
            ->orderBy('brand_name')
            ->paginate(18)
            ->withQueryString();

        return Inertia::render('public/developers', [
            'developers' => [
                'data' => $developers->getCollection()->map(fn (Developer $d) => [
                    ...PublicPresenter::developerStrip($d),
                    'shortDescription' => $d->short_description,
                    'city' => $d->hqCity?->name,
                    'foundedYear' => $d->founded_year,
                ])->values(),
                'links' => $developers->linkCollection(),
                'current_page' => $developers->currentPage(),
                'last_page' => $developers->lastPage(),
                'from' => $developers->firstItem(),
                'to' => $developers->lastItem(),
                'total' => $developers->total(),
            ],
            'filters' => ['q' => $q, 'city' => $city, 'verified' => $request->boolean('verified')],
            'cities' => City::where('is_active', true)->orderBy('name')->get(['name', 'slug']),
        ]);
    }

    /** The developer profile — the most important page (requirements §5). */
    public function show(string $slug): Response
    {
        $developer = Developer::where('slug', $slug)->where('publish_state', PublishState::Published)->with(['stats', 'hqCity:id,name', 'media'])->firstOrFail();

        $entities = DeveloperEntity::where('developer_id', $developer->id)->orderByDesc('is_primary_entity')->orderBy('legal_name')->get();
        $entityIds = $entities->pluck('id');
        $projects = SearchQuery::visible()->where('projects.developer_id', $developer->id)->with(PublicPresenter::CARD_WITH)->get();
        $projectIds = $projects->pluck('id');
        $registrations = ReraRegistration::whereIn('project_id', $projectIds)->where('is_primary', true)->get()->keyBy('project_id');

        $checks = DeveloperVerificationCheck::where('developer_id', $developer->id)->whereNull('entity_id')->get()->keyBy('check_type');
        $responses = RecordResponse::where('developer_id', $developer->id)->where('status', 'approved')->get()
            ->groupBy(fn ($r) => $r->respondable_type.':'.$r->respondable_id);
        $responseFor = fn (string $type, int $id) => $responses->get("{$type}:{$id}")?->map(fn ($r) => ['text' => $r->response_text, 'at' => $r->published_at?->toDateString()])->values();

        $byEntityOrProject = fn (Builder $q, string $projectColumn = 'project_id') => $q->where(fn ($w) => $w->whereIn('developer_entity_id', $entityIds)->orWhereIn($projectColumn, $projectColumn === 'project_id' ? $projectIds : $registrations->pluck('id')));

        return Inertia::render('public/developer', [
            'score' => ScorePresenter::forSubject($developer->getMorphClass(), $developer->id),
            'developer' => [
                ...PublicPresenter::developerStrip($developer),
                'about' => $developer->about,
                'shortDescription' => $developer->short_description,
                'city' => $developer->hqCity?->name,
                'foundedYear' => $developer->founded_year,
                'website' => $developer->website,
                'lastVerifiedAt' => $developer->last_verified_at?->toIso8601String(),
                'legalNames' => $entities->pluck('legal_name'),
                'cover' => ($cover = $developer->media->firstWhere('collection', 'cover')) ? PublicPresenter::url($cover) : null,
                'gallery' => $developer->media->where('collection', 'gallery')->sortBy('sort_order')
                    ->map(fn ($m) => ['url' => PublicPresenter::url($m), 'caption' => $m->caption])->values(),
            ],
            'verification' => collect(AdminDeveloperController::CHECK_TYPES)->map(fn ($label, $type) => [
                'label' => $label,
                'status' => $checks->get($type)?->status ?? 'pending',
                'checkedAt' => $checks->get($type)?->checked_at?->toIso8601String(),
                'sourceUrl' => $checks->get($type)?->source_url,
            ])->values(),
            'entities' => $entities->map(fn (DeveloperEntity $e) => [
                'legalName' => $e->legal_name,
                'kind' => $e->entity_kind->label(),
                'cin' => $e->cin,
                'llpin' => $e->llpin,
                'gstin' => $e->gstin,
                'incorporatedOn' => $e->date_of_incorporation?->toDateString(),
                'status' => $e->mca_status,
                'verification' => $e->verification_status->value,
            ]),
            'groupCompanies' => DeveloperEntityRelation::whereIn('entity_id', $entityIds)->with(['entity:id,legal_name', 'relatedEntity:id,legal_name'])->get()
                ->map(fn ($r) => ['from' => $r->entity?->legal_name, 'to' => $r->relatedEntity?->legal_name, 'relation' => str_replace('_', ' ', $r->relation_type), 'verification' => $r->verification_status->value]),
            // One card per person across all of the brand's legal entities (same normalized name = same person
            // within a brand; possible duplicates are also queued for an admin to merge).
            'people' => PersonRole::query()
                ->where(fn ($q) => $q->where('developer_id', $developer->id)->orWhereIn('developer_entity_id', $entityIds))
                ->whereNull('ceased_on')
                ->whereHas('person', fn ($q) => $q->where('is_public_profile', true))
                ->with(['person:id,full_name,normalized_name,photo_path,bio_short,linkedin_url', 'developerEntity:id,legal_name'])
                ->orderByDesc('is_highlighted')->orderBy('display_order')
                ->get()
                ->groupBy(fn (PersonRole $r) => $r->person->normalized_name)
                ->map(function ($roles) {
                    $first = $roles->first();
                    $photo = $roles->pluck('person.photo_path')->filter()->first();

                    return [
                        'key' => $first->person->normalized_name,
                        'name' => $first->person->full_name,
                        'photo' => $photo ? Storage::disk('public')->url($photo) : null,
                        'roles' => $roles->map(fn ($r) => str_replace('_', ' ', $r->role))->unique()->values(),
                        'designation' => $roles->pluck('designation')->filter()->first(),
                        'bio' => $roles->pluck('person.bio_short')->filter()->first(),
                        'linkedin' => $roles->pluck('person.linkedin_url')->filter()->first(),
                        'entities' => $roles->pluck('developerEntity.legal_name')->filter()->unique()->values(),
                        'highlighted' => (bool) $roles->max('is_highlighted'),
                        'verification' => $first->verification_status->value,
                        'source' => $roles->contains(fn ($r) => $r->source_kind->value === 'rera_portal') ? 'RERA promoter details' : 'Developer / admin',
                    ];
                })
                ->sortByDesc('highlighted')
                ->values(),
            'projects' => $projects->map(fn (Project $p) => [
                ...PublicPresenter::projectCard($p),
                'registeredOn' => $registrations->get($p->id)?->registration_date?->toDateString(),
                'originalCompletion' => $registrations->get($p->id)?->original_completion_date?->toDateString(),
                'revisedCompletion' => $registrations->get($p->id)?->revised_completion_date?->toDateString(),
                'actualCompletion' => $registrations->get($p->id)?->actual_completion_date?->toDateString(),
            ])->values(),
            'complaints' => $byEntityOrProject(ReraComplaint::query())->where('is_published', true)->with('project:id,name')->orderByDesc('filed_on')->get()
                ->map(fn (ReraComplaint $c) => [
                    'number' => $c->complaint_no, 'project' => $c->project?->name, 'filedOn' => $c->filed_on?->toDateString(), 'status' => $c->status,
                    'category' => $c->subject_category, 'summary' => $c->summary, 'sourceUrl' => $c->source_url, 'responses' => $responseFor('rera_complaint', $c->id),
                ]),
            'orders' => $byEntityOrProject(ReraOrder::query(), 'rera_registration_id')->where('is_published', true)->orderByDesc('order_date')->get()
                ->map(fn (ReraOrder $o) => [
                    'number' => $o->order_no, 'date' => $o->order_date?->toDateString(), 'type' => $o->order_type, 'summary' => $o->summary,
                    'compliance' => $o->compliance_status, 'sourceUrl' => $o->source_url, 'responses' => $responseFor('rera_order', $o->id),
                ]),
            'cases' => LegalCaseParty::query()
                ->where(fn ($w) => $w->where('developer_id', $developer->id)
                    ->orWhereIn('developer_entity_id', $entityIds)
                    ->orWhereIn('project_id', $projectIds))
                ->whereHas('legalCase', fn ($q) => $q->where('is_published', true))
                ->with('legalCase.court')->get()->pluck('legalCase')->unique('id')
                ->map(fn ($c) => [
                    'court' => $c->court?->name, 'number' => $c->case_number, 'status' => $c->status, 'filedOn' => $c->filed_on?->toDateString(),
                    'disposedOn' => $c->disposed_on?->toDateString(), 'summary' => $c->nature_summary, 'sourceUrl' => $c->source_url, 'responses' => $responseFor('legal_case', $c->id),
                ])->values(),
            'records' => PublicRecordLink::query()
                ->where(fn ($q) => $q->where(fn ($w) => $w->where('linkable_type', 'developer')->where('linkable_id', $developer->id))
                    ->orWhere(fn ($w) => $w->where('linkable_type', 'developer_entity')->whereIn('linkable_id', $entityIds))
                    ->orWhere(fn ($w) => $w->where('linkable_type', 'project')->whereIn('linkable_id', $projectIds)))
                ->whereHas('publicRecord', fn ($q) => $q->where('is_published', true))
                ->with('publicRecord')->get()->pluck('publicRecord')->unique('id')
                ->map(fn ($r) => ['title' => $r->title, 'type' => $r->record_type, 'summary' => $r->summary, 'source' => $r->source_name, 'url' => $r->source_url, 'date' => $r->published_on?->toDateString(), 'responses' => $responseFor('public_record', $r->id)])->values(),
            'memberships' => DeveloperMembership::where('developer_id', $developer->id)->get()->map(fn ($m) => ['organisation' => $m->organisation, 'number' => $m->membership_no, 'validTo' => $m->valid_to?->toDateString(), 'verification' => $m->verification_status->value]),
            'awards' => DeveloperAward::where('developer_id', $developer->id)->orderByDesc('award_year')->get()->map(fn ($a) => ['title' => $a->title, 'by' => $a->awarded_by, 'year' => $a->award_year, 'verification' => $a->verification_status->value]),
            'documents' => Document::query()
                ->where('is_published', true)
                ->where('access_level', AccessLevel::Public)
                ->where(fn ($q) => $q->where(fn ($w) => $w->where('documentable_type', 'developer')->where('documentable_id', $developer->id))
                    ->orWhere(fn ($w) => $w->where('documentable_type', 'developer_entity')->whereIn('documentable_id', $entityIds)))
                ->with('documentType:id,name')->get()
                ->map(fn (Document $d) => ['title' => $d->title, 'type' => $d->documentType?->name, 'issuedOn' => $d->issued_on?->toDateString(), 'verification' => $d->verification_status->value]),
            'contacts' => DeveloperContact::where('developer_id', $developer->id)->where('is_public', true)->get(['contact_type', 'label', 'phone', 'email'])
                ->map(fn ($c) => ['type' => str_replace('_', ' ', $c->contact_type), 'label' => $c->label, 'phone' => $c->phone, 'email' => $c->email]),
        ]);
    }
}
