<?php

namespace App\Domain\Review;

use App\Models\ReviewQueue;
use Illuminate\Database\Eloquent\Model;

/** Opens review items without duplicating one that is already open for the same record. */
class ReviewQueueService
{
    /** @param array<string, mixed> $meta merged into the open item's meta */
    public function open(string $queue, Model $reviewable, int $priority = 3, array $meta = []): ReviewQueue
    {
        $item = ReviewQueue::query()->firstOrNew([
            'queue' => $queue,
            'reviewable_type' => $reviewable->getMorphClass(),
            'reviewable_id' => $reviewable->getKey(),
            'is_open' => true,
        ]);

        $item->priority = $item->exists ? min($item->priority, $priority) : $priority;
        $item->meta = array_merge($item->meta ?? [], $meta);
        $item->save();

        return $item;
    }
}
