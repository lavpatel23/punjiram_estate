<?php

namespace App\Domain\Compare;

use Illuminate\Contracts\Session\Session;

/** Items a visitor has picked to compare, kept in the session (works without an account). */
class CompareTray
{
    public const TYPES = ['project', 'developer'];

    public function __construct(private Session $session) {}

    /** @return list<int> */
    public function items(string $type): array
    {
        return array_values($this->session->get("compare.{$type}", []));
    }

    /** @return array{added: bool, full: bool} */
    public function toggle(string $type, int $id): array
    {
        $items = $this->items($type);

        if (in_array($id, $items, true)) {
            $this->session->put("compare.{$type}", array_values(array_diff($items, [$id])));

            return ['added' => false, 'full' => false];
        }

        if (count($items) >= config('punjiram.compare_max_items')) {
            return ['added' => false, 'full' => true];
        }

        $this->session->put("compare.{$type}", [...$items, $id]);

        return ['added' => true, 'full' => false];
    }

    public function clear(string $type): void
    {
        $this->session->forget("compare.{$type}");
    }
}
