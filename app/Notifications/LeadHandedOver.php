<?php

namespace App\Notifications;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** The lead as passed to the developer's contact, with the buyer's consent. */
class LeadHandedOver extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Lead $lead, public ?string $note = null) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $lead = $this->lead;
        $project = $lead->project()->first();
        $visit = $lead->lead_type === 'site_visit' ? $lead->siteVisit()->first() : null;

        $mail = (new MailMessage)
            ->subject("PUNJIRAM lead — {$project->name}")
            ->line("A buyer enquired about {$project->name} on PUNJIRAM and agreed to share their details with you.")
            ->line("Name: {$lead->name}")
            ->line("Phone: {$lead->phone}")
            ->line('Email: '.($lead->email ?? '—'))
            ->line('Preferred contact: '.($lead->preferred_contact ?? 'phone'));

        if ($lead->configuration_interest) {
            $mail->line("Interested in: {$lead->configuration_interest}");
        }
        if ($visit) {
            $mail->line("Site visit requested: {$visit->requested_date->toFormattedDateString()} ({$visit->requested_slot})");
        }
        if ($lead->message) {
            $mail->line("Message: {$lead->message}");
        }
        if ($this->note) {
            $mail->line("Note from PUNJIRAM: {$this->note}");
        }

        return $mail->line("Lead reference: {$lead->public_id}");
    }
}
