<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Leads\LeadHandover;
use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Leads inbox (requirements §8 "Enquiries": inbox, status, notes, hand-over to developer contact). */
class LeadController extends Controller
{
    public const STATUSES = ['new', 'contacted', 'site_visit_scheduled', 'site_visit_done', 'negotiation', 'closed_won', 'closed_lost', 'invalid', 'spam'];

    public function index(Request $request): Response
    {
        $filters = [
            'status' => $request->string('status')->value(),
            'type' => $request->string('type')->value(),
            'q' => trim($request->string('q')->value()),
            'mine' => $request->boolean('mine'),
        ];

        $leads = Lead::query()
            ->with(['project:id,name', 'assignedTo:id,name', 'siteVisit:id,lead_id,requested_date,requested_slot,status'])
            ->when($filters['status'], fn ($q, $v) => $q->where('status', $v), fn ($q) => $q->whereNotIn('status', ['invalid', 'spam']))
            ->when($filters['type'], fn ($q, $v) => $q->where('lead_type', $v))
            ->when($filters['q'] !== '', fn ($q) => $q->where(fn ($w) => $w->where('name', 'ilike', "%{$filters['q']}%")->orWhere('phone', 'like', '%'.preg_replace('/\D/', '', $filters['q']).'%')))
            ->when($filters['mine'], fn ($q) => $q->where('assigned_to', $request->user()->id))
            ->orderByRaw("status = 'new' desc")
            ->latest('id')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Lead $l) => [
                'id' => $l->id,
                'name' => $l->name,
                'type' => $l->lead_type,
                'project' => $l->project?->name,
                'status' => $l->status,
                'assignee' => $l->assignedTo?->name,
                'duplicate' => $l->duplicate_of_lead_id !== null,
                'delivered' => $l->delivered_at !== null,
                'visit' => $l->siteVisit ? $l->siteVisit->requested_date?->toDateString().' · '.$l->siteVisit->requested_slot : null,
                'createdAt' => $l->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/leads/index', [
            'leads' => $leads,
            'filters' => $filters,
            'statuses' => self::STATUSES,
            'newCount' => Lead::where('status', 'new')->whereNull('duplicate_of_lead_id')->count(),
        ]);
    }

    public function show(Lead $lead, LeadHandover $handover): Response
    {
        $lead->load(['project:id,name,slug', 'developer:id,brand_name', 'siteVisit', 'assignedTo:id,name', 'user:id,name']);

        return Inertia::render('admin/leads/show', [
            'lead' => [
                'id' => $lead->id,
                'reference' => $lead->public_id,
                'type' => $lead->lead_type,
                'status' => $lead->status,
                'name' => $lead->name,
                'phone' => $lead->phone,
                'email' => $lead->email,
                'buyerCity' => $lead->buyer_city,
                'configurationInterest' => $lead->configuration_interest,
                'message' => $lead->message,
                'preferredContact' => $lead->preferred_contact,
                'project' => $lead->project ? ['name' => $lead->project->name, 'slug' => $lead->project->slug] : null,
                'developer' => $lead->developer?->brand_name,
                'assigneeId' => $lead->assigned_to,
                'registeredUser' => $lead->user?->name,
                'consent' => ['given' => $lead->consent_given, 'version' => $lead->consent_text_version, 'at' => $lead->consent_at?->toIso8601String()],
                'source' => array_filter(['page' => $lead->source_page, 'utm_source' => $lead->utm_source, 'utm_medium' => $lead->utm_medium, 'utm_campaign' => $lead->utm_campaign]),
                'duplicateOf' => $lead->duplicate_of_lead_id,
                'deliveredAt' => $lead->delivered_at?->toIso8601String(),
                'createdAt' => $lead->created_at?->toIso8601String(),
                'visit' => $lead->siteVisit ? [
                    'date' => $lead->siteVisit->requested_date?->toDateString(),
                    'slot' => $lead->siteVisit->requested_slot,
                    'visitors' => $lead->siteVisit->visitors_count,
                    'status' => $lead->siteVisit->status,
                    'confirmedFor' => $lead->siteVisit->confirmed_for?->toIso8601String(),
                ] : null,
            ],
            'activity' => LeadActivity::where('lead_id', $lead->id)->with('actorUser:id,name')->latest('id')->get()->map(fn (LeadActivity $a) => [
                'id' => $a->id,
                'type' => $a->activity_type,
                'from' => $a->from_status,
                'to' => $a->to_status,
                'note' => $a->note,
                'actor' => $a->actorUser?->name ?? 'System',
                'at' => $a->created_at?->toIso8601String(),
            ]),
            'recipients' => $handover->recipients($lead),
            'statuses' => self::STATUSES,
            'staff' => User::role(['lead_manager', 'super_admin'])->where('status', 'active')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Lead $lead): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'note' => ['nullable', 'string', 'max:2000', Rule::requiredIf(fn () => in_array($request->input('status'), ['invalid', 'spam', 'closed_lost'], true))],
        ]);

        $before = $lead->only(['status', 'assigned_to']);
        $lead->forceFill([
            'status' => $data['status'],
            'assigned_to' => $data['assigned_to'] ?? null,
            'first_response_at' => $lead->first_response_at ?? ($data['status'] !== 'new' ? now() : null),
        ])->save();

        if ($before['status'] !== $data['status'] || ! empty($data['note'])) {
            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_user_id' => $request->user()->id,
                'activity_type' => $before['status'] !== $data['status'] ? 'status_change' : 'note',
                'from_status' => $before['status'],
                'to_status' => $data['status'],
                'note' => $data['note'] ?? null,
            ]);
        }

        if ($before['assigned_to'] !== ($data['assigned_to'] ?? null)) {
            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_user_id' => $request->user()->id,
                'activity_type' => 'reassign',
                'note' => ($assignee = User::find($data['assigned_to'] ?? 0)) ? "Assigned to {$assignee->name}" : 'Unassigned',
            ]);
        }

        return back()->with('success', 'Lead updated.');
    }

    public function note(Request $request, Lead $lead): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['note', 'call', 'email', 'whatsapp'])],
            'note' => ['required', 'string', 'max:2000'],
        ]);

        LeadActivity::create(['lead_id' => $lead->id, 'actor_user_id' => $request->user()->id, 'activity_type' => $data['type'], 'note' => $data['note']]);

        if (in_array($data['type'], ['call', 'email', 'whatsapp'], true) && ! $lead->first_response_at) {
            $lead->forceFill(['first_response_at' => now()])->save();
        }

        return back()->with('success', 'Activity logged.');
    }

    public function handover(Request $request, Lead $lead, LeadHandover $handover): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $handover->handOver($lead, strtolower($data['email']), $request->user(), $data['note'] ?? null);

        return back()->with('success', "Lead sent to {$data['email']}.");
    }

    public function confirmVisit(Request $request, Lead $lead): RedirectResponse
    {
        $visit = $lead->siteVisit()->firstOrFail();
        $data = $request->validate(['confirmed_for' => ['required', 'date', 'after:now']]);

        $visit->update(['confirmed_for' => $data['confirmed_for'], 'status' => 'confirmed', 'confirmed_by' => $request->user()->id]);

        $previous = $lead->status;
        $lead->forceFill(['status' => 'site_visit_scheduled', 'first_response_at' => $lead->first_response_at ?? now()])->save();

        LeadActivity::create([
            'lead_id' => $lead->id,
            'actor_user_id' => $request->user()->id,
            'activity_type' => 'status_change',
            'from_status' => $previous,
            'to_status' => 'site_visit_scheduled',
            'note' => 'Site visit confirmed for '.$visit->confirmed_for->format('d M Y, h:i A'),
        ]);

        return back()->with('success', 'Site visit confirmed.');
    }
}
