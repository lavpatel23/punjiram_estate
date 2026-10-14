<?php

namespace App\Providers;

use App\Models\NotificationLog;
use App\Support\MorphMap;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Events\NotificationFailed;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Relation::enforceMorphMap(MorphMap::map());

        Model::preventLazyLoading(! $this->app->isProduction());

        // Super admin passes every permission check.
        Gate::before(fn ($user) => $user->hasRole('super_admin') ? true : null);

        Vite::prefetch(concurrency: 3);

        // Every email we send (acknowledgements, team alerts, hand-overs) is logged in notification_logs.
        Event::listen(NotificationSent::class, fn (NotificationSent $e) => $this->logNotification($e->notifiable, $e->notification, $e->channel, 'sent'));
        Event::listen(NotificationFailed::class, fn (NotificationFailed $e) => $this->logNotification($e->notifiable, $e->notification, $e->channel, 'failed', json_encode($e->data)));
    }

    private function logNotification(object $notifiable, object $notification, string $channel, string $status, ?string $error = null): void
    {
        $recipient = $notifiable instanceof AnonymousNotifiable
            ? (string) collect($notifiable->routes)->flatten()->first()
            : (string) ($notifiable->email ?? $notifiable->getKey());
        $subject = $notification->lead ?? null;

        NotificationLog::create([
            'channel' => $channel === 'mail' ? 'email' : $channel,
            'recipient' => mb_substr($recipient, 0, 200),
            'template' => class_basename($notification),
            'notifiable_type' => $subject?->getMorphClass(),
            'notifiable_id' => $subject?->getKey(),
            'status' => $status,
            'error' => $error,
            'sent_at' => $status === 'sent' ? now() : null,
        ]);
    }
}
