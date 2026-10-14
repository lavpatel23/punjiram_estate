<?php

namespace App\Enums\Concerns;

/**
 * Helpers for string-backed enums used as database enum columns and validation rules.
 */
trait HasValues
{
    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /** @return list<string> */
    public static function valuesExcept(self ...$except): array
    {
        $skip = array_map(fn (self $case) => $case->value, $except);

        return array_values(array_diff(self::values(), $skip));
    }

    public function label(): string
    {
        return ucfirst(str_replace('_', ' ', $this->value));
    }
}
