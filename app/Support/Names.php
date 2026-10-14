<?php

namespace App\Support;

use Illuminate\Support\Str;

/** Name clean-up shared by importers and duplicate matching. */
class Names
{
    /** Legal-form words ignored when comparing company names. */
    private const LEGAL_SUFFIXES = [
        'private limited', 'pvt ltd', 'pvt. ltd.', 'pvt', 'private', 'limited', 'ltd', 'llp',
        'and co', '& co', 'company', 'co', 'firm', 'partnership',
    ];

    /** "TARAL SATISHKUMAR SHAH" → "Taral Satishkumar Shah". With $keepCase, mixed-case input is left alone. */
    public static function title(?string $name, bool $keepCase = false): string
    {
        $name = trim(preg_replace('/\s+/', ' ', (string) $name));

        if ($keepCase && $name !== Str::upper($name) && $name !== Str::lower($name)) {
            return $name;
        }

        $title = Str::title(Str::lower($name));

        // Legal-form acronyms stay upper case: "Shivalik Jhanvi Infraspace LLP", "ABC Homes (OPC)".
        return preg_replace_callback('/\b(Llp|Opc|Huf|Llc)\b/', fn ($m) => Str::upper($m[1]), $title);
    }

    /** Lower-case, punctuation-free form used for trigram matching of people and projects. */
    public static function normalize(?string $name): string
    {
        $name = Str::lower(Str::ascii((string) $name));
        $name = preg_replace('/[^a-z0-9& ]+/', ' ', $name);

        return trim(preg_replace('/\s+/', ' ', $name));
    }

    /** Company name without its legal form: "Shivalik Developers Private Limited" → "shivalik developers". */
    public static function normalizeCompany(?string $name): string
    {
        $name = ' '.self::normalize($name).' ';

        foreach (self::LEGAL_SUFFIXES as $suffix) {
            $name = str_replace(' '.$suffix.' ', ' ', $name);
        }

        return trim(preg_replace('/\s+/', ' ', $name));
    }
}
