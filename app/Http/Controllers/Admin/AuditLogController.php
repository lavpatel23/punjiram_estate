<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'action' => $request->string('action')->value(),
            'type' => $request->string('type')->value(),
            'id' => $request->integer('id') ?: null,
            'actor' => $request->integer('actor') ?: null,
            'q' => trim($request->string('q')->value()),
        ];

        $logs = AuditLog::query()
            ->with('actorUser:id,name')
            ->when($filters['action'], fn ($q, $v) => $q->where('action', $v))
            ->when($filters['type'], fn ($q, $v) => $q->where('auditable_type', $v))
            ->when($filters['id'], fn ($q, $v) => $q->where('auditable_id', $v))
            ->when($filters['actor'], fn ($q, $v) => $q->where('actor_user_id', $v))
            // Free text searches what changed, so "price" or a project name finds the entry.
            ->when($filters['q'] !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('new_values', 'ilike', "%{$filters['q']}%")
                ->orWhere('old_values', 'ilike', "%{$filters['q']}%")
                ->orWhere('action', 'ilike', "%{$filters['q']}%")))
            ->latest('id')
            ->paginate(40)
            ->withQueryString()
            ->through(fn (AuditLog $l) => [
                'id' => $l->id,
                'at' => $l->created_at?->toIso8601String(),
                'actor' => $l->actorUser?->name ?? ucfirst($l->actor_type),
                'action' => $l->action,
                'type' => $l->auditable_type,
                'recordId' => $l->auditable_id,
                'old' => $l->old_values,
                'new' => $l->new_values,
                'ip' => $l->ip_address,
            ]);

        return Inertia::render('admin/audit/index', [
            'logs' => $logs,
            'filters' => $filters,
            'actions' => AuditLog::query()->distinct()->orderBy('action')->pluck('action'),
            'types' => AuditLog::query()->distinct()->orderBy('auditable_type')->pluck('auditable_type'),
            // Only people who actually appear in the log, so the list stays short.
            'actors' => User::whereIn('id', AuditLog::query()->whereNotNull('actor_user_id')->distinct()->select('actor_user_id'))
                ->orderBy('name')->get(['id', 'name'])
                ->map(fn (User $u) => ['value' => (string) $u->id, 'label' => $u->name]),
        ]);
    }
}
