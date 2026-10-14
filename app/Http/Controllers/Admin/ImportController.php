<?php

namespace App\Http\Controllers\Admin;

use App\Console\Commands\ReraImportCommand;
use App\Http\Controllers\Controller;
use App\Jobs\ImportReraFiles;
use App\Models\ScrapeRun;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/** Import control (requirements §8): upload scraper JSON or re-import the scraper folder; see run history. */
class ImportController extends Controller
{
    public function index(): Response
    {
        $runs = ScrapeRun::query()
            ->with(['dataSource:id,name', 'triggeredBy:id,name'])
            ->latest('id')
            ->paginate(20)
            ->through(fn (ScrapeRun $r) => [
                'id' => $r->id,
                'source' => $r->dataSource?->name,
                'type' => $r->run_type,
                'status' => $r->status,
                'by' => $r->triggeredBy?->name ?? 'Scheduler / CLI',
                'startedAt' => $r->started_at?->toIso8601String(),
                'finishedAt' => $r->finished_at?->toIso8601String(),
                'found' => $r->items_found,
                'new' => $r->items_new,
                'changed' => $r->items_changed,
                'failed' => $r->items_failed,
                'errors' => $r->error_log,
            ]);

        $folder = config('punjiram.rera.import_path');

        return Inertia::render('admin/imports/index', [
            'runs' => $runs,
            'folder' => [
                'path' => $folder,
                'files' => count(ReraImportCommand::collectFiles([$folder])),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'files' => ['required', 'array', 'max:200'],
            'files.*' => ['file', 'mimetypes:application/json,text/plain', 'max:20480'],
        ]);

        $batch = 'uploads/'.now()->format('Ymd-His').'-'.Str::random(6);
        $paths = [];

        foreach ($data['files'] as $file) {
            $name = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)).'.json';
            $paths[] = storage_path('app/private/'.$file->storeAs("rera/{$batch}", $name, 'local'));
        }

        ImportReraFiles::dispatch(config('punjiram.rera.default_source'), $paths, count($paths) === 1 ? 'single' : 'manual', $request->user()->id, ['uploaded' => count($paths)]);

        return back()->with('success', count($paths).' file(s) queued. The run appears below when the queue worker picks it up.');
    }

    public function refresh(Request $request): RedirectResponse
    {
        $files = ReraImportCommand::collectFiles([config('punjiram.rera.import_path')]);

        if ($files === []) {
            return back()->with('error', 'The scraper folder has no JSON files.');
        }

        ImportReraFiles::dispatch(config('punjiram.rera.default_source'), $files, 'incremental', $request->user()->id, ['path' => config('punjiram.rera.import_path')]);

        return back()->with('success', 'Re-import of the scraper folder queued ('.count($files).' files).');
    }
}
