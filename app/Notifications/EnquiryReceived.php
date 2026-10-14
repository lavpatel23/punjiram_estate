<?php

namespace App\Notifications;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Auto-acknowledgement to the buyer. */
class EnquiryReceived extends Notification implements ShouldQueue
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
        $isVisit = $this->lead->lead_type === 'site_visit';

        return (new MailMessage)
            ->subject(($isVisit ? 'Site visit request' : 'Your enquiry')." — {$project->name}")
            ->greeting("Hello {$this->lead->name},")
            ->line($isVisit
                ? "We've received your site visit request for {$project->name}. Our team will confirm a time with you shortly."
                : "We've received your enquiry about {$project->name}. Our team will get back to you shortly.")
            ->line('As you agreed, we will share your name and contact details with the developer so they can respond.')
            ->action('View the project', route('projects.show', $project->slug))
            ->line('Reference: '.$this->lead->public_id);
    }
}
