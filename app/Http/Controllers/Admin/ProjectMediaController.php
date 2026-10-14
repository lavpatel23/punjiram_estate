<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SourceKind;
use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Project images uploaded by the team (developer-supplied or licensed). Never RERA portal files —
 * media.source_kind cannot be 'rera_portal'.
 */
class ProjectMediaController extends Controller
{
    public const COLLECTIONS = ['gallery', 'exterior', 'interior', 'amenity', 'master_plan', 'layout_plan', 'floor_plan', 'construction', 'sample_flat', 'location_map'];

    public function store(Request $request, Project $project): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage'), 403);

        $data = $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:8192', 'dimensions:min_width=600,min_height=400'],
            'collection' => ['required', Rule::in(self::COLLECTIONS)],
            'source_kind' => ['required', Rule::in([SourceKind::DeveloperDocument->value, SourceKind::LicensedProvider->value, SourceKind::AdminEntry->value])],
            'caption' => ['nullable', 'string', 'max:255'],
        ], ['files.*.dimensions' => 'Images must be at least 600 × 400 pixels.']);

        $hasPrimary = Media::where('mediable_type', 'project')->where('mediable_id', $project->id)->where('is_primary', true)->exists();
        $order = (int) Media::where('mediable_type', 'project')->where('mediable_id', $project->id)->max('sort_order');

        foreach ($data['files'] as $i => $file) {
            $path = $file->store("projects/{$project->public_id}/{$data['collection']}", 'public');
            [$width, $height] = getimagesize($file->getRealPath()) ?: [null, null];

            Media::create([
                'mediable_type' => $project->getMorphClass(),
                'mediable_id' => $project->id,
                'collection' => $data['collection'],
                'disk' => 'public',
                'path' => $path,
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $file->getSize(),
                'width' => $width,
                'height' => $height,
                'caption' => $data['caption'] ?? null,
                'alt_text' => $data['caption'] ?? $project->name,
                'source_kind' => $data['source_kind'],
                'uploaded_by' => $request->user()->id,
                'is_primary' => ! $hasPrimary && $i === 0 && $data['collection'] === 'gallery',
                'sort_order' => $order + $i + 1,
            ]);
        }

        return back()->with('success', count($data['files']).' image(s) uploaded.');
    }

    public function primary(Request $request, Project $project, Media $media): RedirectResponse
    {
        $this->guard($request, $project, $media);

        Media::where('mediable_type', 'project')->where('mediable_id', $project->id)->where('is_primary', true)->get()
            ->each(fn (Media $m) => $m->update(['is_primary' => false]));
        $media->update(['is_primary' => true]);

        return back()->with('success', 'Cover image set.');
    }

    public function destroy(Request $request, Project $project, Media $media): RedirectResponse
    {
        $this->guard($request, $project, $media);

        if ($media->path) {
            Storage::disk($media->disk)->delete($media->path);
        }
        $media->forceDelete(); // the file is gone, so the row goes too

        return back()->with('success', 'Image removed.');
    }

    private function guard(Request $request, Project $project, Media $media): void
    {
        abort_unless($request->user()->can('projects.manage'), 403);
        abort_unless($media->mediable_type === $project->getMorphClass() && $media->mediable_id === $project->id, 404);
    }
}
