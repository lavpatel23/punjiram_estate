<?php

namespace App\Notifications;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Tells PUNJIRAM lead managers a new enquiry is waiting in the inbox. */
class NewLeadForTeam extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Lead $lead) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $project = $this->lead->project()->first();

        return (new MailMessage)
            ->subject("New {$this->type()} — {$project->name}")
            ->line("A buyer sent a {$this->type()} for {$project->name}.")
            ->action('Open in the leads inbox', route('admin.leads.show', $this->lead))
            ->line('Contact details are in the admin only.');
    }

    private function type(): string
    {
        return $this->lead->lead_type === 'site_visit' ? 'site visit request' : 'enquiry';
    }
}
