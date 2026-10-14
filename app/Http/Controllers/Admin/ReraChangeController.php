<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReraFieldChange;
use App\Models\ReviewQueue;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Everything that changed on the RERA portal between imports. Decisions are taken in the review queue. */
class ReraChangeController extends Controller
{
    public function index(Request $request): Response
    {
        $only = $request->string('only', 'pending')->value();

        $changes = ReraFieldChange::query()
            ->with('reraRegistration:id,project_name_on_portal,registration_number')
            ->when($only === 'pending', fn ($q) => $q->whereNull('acknowledged_at'))
            ->when($request->boolean('significant'), fn ($q) => $q->where('is_significant', true))
            ->latest('detected_at')
            ->paginate(30)
            ->withQueryString();

        $openItems = ReviewQueue::where('queue', 'rera_change')->where('is_open', true)
            ->whereIn('reviewable_id', $changes->pluck('rera_registration_id'))
            ->pluck('id', 'reviewable_id');

        return Inertia::render('admin/rera-changes/index', [
            'changes' => $changes->through(fn (ReraFieldChange $c) => [
                'id' => $c->id,
                'project' => $c->reraRegistration?->project_name_on_portal,
                'registrationNumber' => $c->reraRegistration?->registration_number,
                'field' => $c->field_name,
                'old' => $c->old_value,
                'new' => $c->new_value,
                'significant' => $c->is_significant,
                'acknowledged' => $c->acknowledged_at !== null,
                'detectedAt' => $c->detected_at?->toIso8601String(),
                'reviewItemId' => $openItems[$c->rera_registration_id] ?? null,
            ]),
            'filters' => ['only' => $only, 'significant' => $request->boolean('significant')],
        ]);
    }
}
