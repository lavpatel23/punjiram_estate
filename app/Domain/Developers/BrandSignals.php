<?php

namespace App\Domain\Developers;

use App\Domain\Rera\Data\ReraProjectData;
use App\Models\DeveloperEntity;
use App\Models\DeveloperEntitySignal;
use App\Support\Names;
use Illuminate\Support\Str;

/**
 * Builders register most projects through a separate LLP / firm per project (an SPV), so the
 * promoter name differs on every registration: "Shivalik Square LLP", "Shivalik Bodakdev Project LLP",
 * "Shivalik Satyamev"… What the SPVs share is recorded here, per legal entity:
 *
 *   web_domain    group website / project website      shivalikgroup.com
 *   email_domain  company email (free mail ignored)    shivalikprojects.com
 *   phone         promoter phone, last 10 digits       9879004400
 *   group_name    RERA "developer group name"          taral shah
 *   person        partner / director / signatory       taral shah   (first + last name only)
 *   office        first words of address + pincode     shivalik house 380015
 *   name_token    first distinctive word of the name   shivalik
 *
 * BrandSuggester scores pairs of entities by the signals they share.
 */
class BrandSignals
{
    /** Weight of one shared value. A pair of entities scoring >= BrandSuggester::LINK_THRESHOLD is suggested as one brand. */
    public const WEIGHTS = [
        'web_domain' => 0.5,
        'email_domain' => 0.4,
        'phone' => 0.4,
        'group_name' => 0.3,
        'person' => 0.2,
        'office' => 0.15,
        'name_token' => 0.1,
    ];

    /** Shared values that say nothing about common ownership. */
    private const IGNORED_DOMAINS = [
        'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.in', 'ymail.com', 'rediffmail.com',
        'rediff.com', 'hotmail.com', 'outlook.com', 'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com',
        'protonmail.com', 'proton.me', 'zoho.com', 'zohomail.in', 'mail.com', 'gmx.com', 'in.com',
        'gujrera.gujarat.gov.in', 'facebook.com', 'instagram.com', 'linkedin.com', 'twitter.com', 'x.com',
        'youtube.com', 'google.com', 'sites.google.com', 'blogspot.com', 'wixsite.com', 'wordpress.com',
        // Property listing portals: promoters sometimes give their listing page as "website".
        '99acres.com', 'housing.com', 'proptiger.com', 'magicbricks.com', 'makaan.com', 'nobroker.in', 'commonfloor.com',
        'squareyards.com', 'quikr.com', 'olx.in', 'justdial.com', 'indiamart.com', 'sulekha.com', 'nestoria.in',
        'wa.me', 'bit.ly', 'linktr.ee',
    ];

    /** Placeholder "websites" typed into the portal: notapplicable.com, nowebsite.com, abc.com, na.in … */
    private const PLACEHOLDER_SITE = '/^(abc|abcd|xyz|na|nil|none|no|test|demo|sample|dummy|web|website|www|x+|a+|not?appl?ic\w*|notavail\w*|nowebsite\w*|noweb|nosite\w*)$/';

    private const NAME_STOPWORDS = [
        'the', 'shree', 'shri', 'sri', 'new', 'm', 's', 'ms', 'and', 'of', 'a', 'infra', 'infrastructure',
        'developers', 'developer', 'builders', 'builder', 'buildcon', 'construction', 'constructions',
        'realty', 'realtors', 'estate', 'estates', 'real', 'properties', 'property', 'projects', 'project',
        'homes', 'housing', 'enterprise', 'enterprises', 'associates', 'corporation', 'group', 'land', 'landmark',
    ];

    private const ADDRESS_STOPWORDS = [
        'b', 's', 'bs', 'beside', 'besides', 'opp', 'opposite', 'near', 'nr', 'behind', 'office', 'off', 'no',
        'block', 'plot', 'shop', 'floor', 'flat', 'unit', 'survey', 'sr', 'tp', 'fp', 'op', 'rs', 'the', 'at', 'po',
        'ground', 'first', 'second', 'third', '1st', '2nd', '3rd', 'road', 'rd', 'nd', 'th', 'st',
    ];

    /** Record what this import says about the entity (additive: every project of an SPV adds its facts). */
    public function record(DeveloperEntity $entity, ReraProjectData $data): void
    {
        $p = $data->promoter;
        $signals = [
            'web_domain' => [$this->domain($p['website'] ?? null), $this->domain($data->project['website'] ?? null)],
            'email_domain' => [$this->domain(Str::after((string) ($p['email'] ?? ''), '@'))],
            'phone' => [$this->phone($p['phone'] ?? null)],
            'group_name' => [$this->groupName($p['group_name'] ?? null)],
            'person' => array_map(fn ($person) => $this->person($person['name']), $data->people),
            'office' => [$this->office($p['address_parts']['line1'] ?? null, $p['address_parts']['pincode'] ?? null)],
            'name_token' => [$this->nameToken($p['name'] ?? null)],
        ];

        $rows = [];
        $now = now();

        foreach ($signals as $signal => $values) {
            foreach (array_unique(array_filter($values)) as $value) {
                $rows[] = ['developer_entity_id' => $entity->id, 'signal' => $signal, 'value' => mb_substr($value, 0, 200), 'created_at' => $now, 'updated_at' => $now];
            }
        }

        DeveloperEntitySignal::insertOrIgnore($rows);
    }

    /** "https://www.ShivalikGroup.com/about" → "shivalikgroup.com"; portals, social sites and free mail → null. */
    public function domain(?string $value): ?string
    {
        $value = Str::lower(trim((string) $value));

        if ($value === '') {
            return null;
        }

        $host = parse_url(str_contains($value, '://') ? $value : 'http://'.$value, PHP_URL_HOST);
        $host = preg_replace('/^www\d*\./', '', (string) $host);

        if (! $host || ! str_contains($host, '.') || str_ends_with($host, '.gov.in') || $this->isIgnoredHost($host)) {
            return null;
        }

        return $host;
    }

    private function isIgnoredHost(string $host): bool
    {
        foreach (self::IGNORED_DOMAINS as $ignored) {
            if ($host === $ignored || str_ends_with($host, '.'.$ignored)) { // builders.99acres.com
                return true;
            }
        }

        $name = preg_replace('/[^a-z]/', '', explode('.', $host)[0]);

        return $name === '' || preg_match(self::PLACEHOLDER_SITE, $name) === 1
            || preg_match('/(^|\.)example\.(com|org|net)$|\.(test|example|invalid|localhost)$/', $host) === 1; // reserved
    }

    public function phone(?string $value): ?string
    {
        $digits = substr(preg_replace('/\D/', '', (string) $value), -10);

        // Placeholders such as 9999999999 or 0000000000 link unrelated promoters.
        return strlen($digits) === 10 && count(array_unique(str_split($digits))) > 2 ? $digits : null;
    }

    /** "TARAL S SHAH" and "Taral Shah" → "taral shah". */
    public function groupName(?string $value): ?string
    {
        $tokens = array_filter(explode(' ', Names::normalizeCompany($value)), fn ($t) => strlen($t) > 1);

        return $tokens ? implode(' ', $tokens) : null;
    }

    /** First and last name only: "TARAL SATISHKUMAR SHAH", "Taral S Shah" and "Taral Shah" → "taral shah". */
    public function person(?string $value): ?string
    {
        $tokens = array_values(array_filter(
            explode(' ', Names::normalize($value)),
            fn ($t) => strlen($t) > 1 && ! in_array($t, ['mr', 'mrs', 'ms', 'shri', 'smt', 'dr'], true),
        ));

        return count($tokens) >= 2 ? $tokens[0].' '.end($tokens) : null;
    }

    /** "SHIVALIK HOUSE, BESIDES SATELLITE POLICE STATION" + 380015 → "shivalik house 380015". */
    public function office(?string $line, ?string $pincode): ?string
    {
        $pincode = preg_replace('/\D/', '', (string) $pincode);
        $words = array_values(array_filter(
            explode(' ', Names::normalize($line)),
            fn ($w) => strlen($w) > 2 && ! ctype_digit($w) && ! in_array($w, self::ADDRESS_STOPWORDS, true),
        ));

        return strlen($pincode) === 6 && count($words) >= 2 ? "{$words[0]} {$words[1]} {$pincode}" : null;
    }

    /** "Shivalik Bodakdev Project LLP" → "shivalik"; generic words ("Shree", "Infra") are skipped. */
    public function nameToken(?string $value): ?string
    {
        foreach (explode(' ', Names::normalizeCompany($value)) as $token) {
            if (strlen($token) > 2 && ! ctype_digit($token) && ! in_array($token, self::NAME_STOPWORDS, true)) {
                return $token;
            }
        }

        return null;
    }
}
