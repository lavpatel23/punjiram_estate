<?php

namespace App\Domain\Leads;

use App\Models\DeveloperContact;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\ProjectLeadSetting;
use App\Models\User;
use App\Notifications\LeadHandedOver;
use App\Support\Audit;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

/** A lead manager passes a lead to the developer (requirements §2 "Enquiry and site-visit requests"). */
class LeadHandover
{
    /** Where this lead can be sent: the project's lead settings first, then the developer's sales / support contacts. */
    public function recipients(Lead $lead): array
    {
        $fromProject = ProjectLeadSetting::find($lead->project_id)?->notify_emails ?? [];
        $fromDeveloper = DeveloperContact::where('developer_id', $lead->developer_id)
            ->whereIn('contact_type', ['sales', 'customer_support', 'corporate'])
            ->whereNotNull('email')
            ->pluck('email')
            ->all();

        return array_values(array_unique(array_filter([...$fromProject, ...$fromDeveloper])));
    }

    public function handOver(Lead $lead, string $email, User $actor, ?string $note = null): void
    {
        if (! $lead->consent_given) {
            throw ValidationException::withMessages(['email' => 'This buyer has not consented to sharing their details.']);
        }

        if ($lead->duplicate_of_lead_id) {
            throw ValidationException::withMessages(['email' => 'This is a repeat enquiry — hand over the original lead instead.']);
        }

        Notification::route('mail', $email)->notify(new LeadHandedOver($lead, $note));

        $previous = $lead->status;
        $lead->forceFill([
            'delivered_at' => $lead->delivered_at ?? now(),
            'status' => $previous === 'new' ? 'contacted' : $previous,
            'first_response_at' => $lead->first_response_at ?? now(),
        ])->save();

        LeadActivity::create([
            'lead_id' => $lead->id,
            'actor_user_id' => $actor->id,
            'activity_type' => 'delivery',
            'from_status' => $previous,
            'to_status' => $lead->status,
            'note' => "Handed over to {$email}".($note ? " — {$note}" : ''),
        ]);

        Audit::record('lead_handed_over', $lead, null, ['to' => $email]);
    }
}
