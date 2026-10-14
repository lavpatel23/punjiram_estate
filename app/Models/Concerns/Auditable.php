<?php

namespace App\Models\Concerns;

use App\Support\Audit;

/**
 * Records created / updated / deleted in audit_logs with before and after values.
 * Publish, verify and merge actions are recorded explicitly with Audit::record().
 */
trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(fn ($model) => Audit::record('created', $model, null, $model->getAttributes()));

        static::updated(function ($model) {
            $changes = $model->getChanges();
            unset($changes['updated_at']);

            if ($changes === []) {
                return;
            }

            $old = array_intersect_key($model->getRawOriginal(), $changes);
            Audit::record('updated', $model, $old, $changes);
        });

        static::deleted(fn ($model) => Audit::record('deleted', $model, $model->getRawOriginal(), null));
    }
}
