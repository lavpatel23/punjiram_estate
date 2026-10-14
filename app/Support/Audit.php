<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/** Writes audit_logs rows (requirements §8 "Audit log": every create, update, publish, verify and merge). */
class Audit
{
    /** Never written to the audit log. */
    public const REDACTED = ['password', 'remember_token', 'pan_encrypted', 'designated_account_encrypted'];

    /**
     * @param  array<string, mixed>|null  $old
     * @param  array<string, mixed>|null  $new
     */
    public static function record(string $action, Model $model, ?array $old = null, ?array $new = null): AuditLog
    {
        $request = app()->runningInConsole() && ! app()->runningUnitTests() ? null : request();
        $userId = auth()->id();

        return AuditLog::create([
            'actor_user_id' => $userId,
            'actor_type' => $userId ? 'user' : (app()->runningInConsole() ? 'scraper' : 'system'),
            'action' => $action,
            'auditable_type' => $model->getMorphClass(),
            'auditable_id' => $model->getKey(),
            'old_values' => self::clean($old),
            'new_values' => self::clean($new),
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent() ? mb_substr($request->userAgent(), 0, 500) : null,
        ]);
    }

    /** @param array<string, mixed>|null $values */
    private static function clean(?array $values): ?array
    {
        if ($values === null) {
            return null;
        }

        foreach (self::REDACTED as $key) {
            if (array_key_exists($key, $values)) {
                $values[$key] = '[redacted]';
            }
        }

        unset($values['updated_at'], $values['created_at']);

        return $values ?: null;
    }
}
