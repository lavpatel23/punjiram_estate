<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Developers\BrandMapper;
use App\Domain\Rera\ReraImportRunner;
use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Developer;
use App\Models\GujreraProject;
use App\Models\Locality;
use App\Models\Project;
use App\Models\ReraRegistration;
use App\Support\Names;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Adding a project by hand (the data-entry desk). Before anything is typed we look the RERA number
 * up: if we already imported it the project exists, and if the scraper has it in `gujrera_projects`
 * we import that row instead of retyping it. Only when GujRERA has nothing does the form take over.
 */
class ProjectIntakeController extends Controller
{
    public function create(Request $request): Response
    {
        $city = $request->integer('city') ?: City::where('is_active', true)->orderBy('tier')->value('id');

        return Inertia::render('admin/projects/new', [
            'city' => $city,
            'cities' => City::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'localities' => Locality::where('city_id', $city)->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'developers' => Developer::orderBy('brand_name')->get(['id', 'brand_name'])
                ->map(fn (Developer $d) => ['value' => (string) $d->id, 'label' => $d->brand_name]),
            'types' => ProjectController::TYPES,
            'statuses' => ProjectStatus::values(),
            'lookup' => fn () => $this->lookup($request),
            // What this person added today, so the desk can see its own progress.
            'addedToday' => Project::where('data_origin', 'admin_created')
                ->where('created_at', '>=', now()->startOfDay())
                ->latest('id')->limit(10)->get(['id', 'name', 'created_at'])
                ->map(fn (Project $p) => ['id' => $p->id, 'name' => $p->name, 'at' => $p->created_at?->toIso8601String()]),
        ]);
    }

    /**
     * What we know about a RERA number (or a GujRERA link) before the form is filled in.
     *
     * @return array{state: string, ...}|null
     */
    private function lookup(Request $request): ?array
    {
        $input = trim($request->string('rera')->value());

        if (mb_strlen($input) < 4) {
            return null;
        }

        // A pasted portal link carries the GujRERA project id: .../viewProjectDetailPage?projectID=4944
        $portalId = preg_match('/projectid=(\d+)/i', $input, $m) ? (int) $m[1] : null;
        $number = $portalId ? null : $input;

        $registration = ReraRegistration::query()
            ->when($number, fn ($q) => $q->where('registration_number', 'ilike', "%{$number}%"))
            ->when($portalId, fn ($q) => $q->where('portal_project_ref', (string) $portalId))
            ->with('project:id,name,publish_state')
            ->first();

        if ($registration?->project) {
            return [
                'state' => 'imported',
                'registrationNumber' => $registration->registration_number,
                'projectId' => $registration->project->id,
                'projectName' => $registration->project->name,
                'publishState' => $registration->project->publish_state->value,
            ];
        }

        $staged = GujreraProject::query()
            ->when($number, fn ($q) => $q->where('registration_no', 'ilike', "%{$number}%"))
            ->when($portalId, fn ($q) => $q->where('project_id', $portalId))
            ->first();

        if ($staged) {
            return [
                'state' => 'staged',
                'id' => $staged->id,
                'registrationNumber' => $staged->registration_no,
                'projectName' => $staged->project_name,
                'promoter' => $staged->promoter_name,
                'district' => $staged->district,
                'type' => $staged->project_type,
                'status' => $staged->project_status,
                'units' => $staged->total_units,
                'sourceUrl' => $staged->source_url,
                'importedAt' => $staged->imported_at?->toIso8601String(),
                'importError' => $staged->import_error,
            ];
        }

        return ['state' => 'unknown', 'registrationNumber' => $number ?: $input];
    }

    /** Imports the one staged GujRERA row the lookup found, so nothing is retyped. */
    public function import(Request $request, ReraImportRunner $runner): RedirectResponse
    {
        $staged = GujreraProject::findOrFail($request->integer('staged'));

        $runner->runItems(
            config('punjiram.rera.default_source'),
            [$staged->id.':'.$staged->project_id => fn () => $staged->scrapped_data],
            1,
            'manual',
            $request->user()->id,
            ['table' => 'gujrera_projects', 'project' => [$staged->project_id], 'by' => 'data_entry'],
        );

        $staged->update(['imported_hash' => md5(json_encode($staged->scrapped_data)), 'imported_at' => now(), 'import_error' => null]);

        $registration = ReraRegistration::where('registration_number', $staged->registration_no)->with('project')->first();

        if (! $registration?->project) {
            return back()->with('error', 'GujRERA had the project but it could not be imported — pass it to a RERA reviewer.');
        }

        return redirect()->route('admin.projects.edit', $registration->project)
            ->with('success', "{$registration->project->name} imported from GujRERA. Check the details and fill in what RERA does not carry.");
    }

    /** Creates the draft by hand. It still has to be reviewed and published by someone else. */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:200'],
            'developer_id' => ['nullable', Rule::exists('developers', 'id')],
            // The brand can be unknown at entry time — the desk lists drafts that still need one.
            'new_developer' => ['nullable', 'string', 'min:2', 'max:200'],
            'project_type' => ['required', Rule::in(ProjectController::TYPES)],
            'status' => ['required', Rule::in(ProjectStatus::values())],
            'city_id' => ['required', Rule::exists('cities', 'id')],
            'locality_id' => ['nullable', Rule::exists('localities', 'id')],
            'address_line' => ['nullable', 'string', 'max:255'],
            'pincode' => ['nullable', 'digits:6'],
            'total_units' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'total_towers' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'registration_number' => ['nullable', 'string', 'max:120'],
            'again' => ['boolean'],
        ]);

        $developerId = $data['developer_id'] ?? null;

        if (! $developerId && filled($data['new_developer'] ?? null)) {
            $developerId = app(BrandMapper::class)->createBrand($data['new_developer'], $request->user())->id;
        }

        $project = Project::create([
            'slug' => $this->uniqueSlug($data['name']),
            'name' => $data['name'],
            'normalized_name' => Names::normalize($data['name']),
            'developer_id' => $developerId,
            'project_type' => $data['project_type'],
            'status' => $data['status'],
            'city_id' => $data['city_id'],
            'locality_id' => $data['locality_id'] ?? null,
            'address_line' => $data['address_line'] ?? null,
            'pincode' => $data['pincode'] ?? null,
            'total_units' => $data['total_units'] ?? null,
            'total_towers' => $data['total_towers'] ?? null,
            'data_origin' => 'admin_created',
            'verification_status' => VerificationStatus::UnderReview,
            'publish_state' => PublishState::Draft,
        ]);

        $note = filled($data['registration_number'] ?? null)
            ? " Noted RERA number {$data['registration_number']} — a reviewer will link the official record."
            : '';

        // "Save and add another" keeps the desk moving: same city, straight back to the RERA box.
        return $data['again'] ?? false
            ? redirect()->route('admin.projects.create', ['city' => $data['city_id']])
                ->with('success', "{$project->name} added as a draft.{$note}")
            : redirect()->route('admin.projects.edit', $project)
                ->with('success', "{$project->name} added as a draft.{$note}");
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'project';
        $slug = $base;

        for ($i = 2; Project::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
