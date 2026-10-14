<?php

namespace App\Domain\Geo;

use App\Models\City;
use Illuminate\Contracts\Session\Session;
use Illuminate\Support\Collection;

/**
 * Which city the visitor is browsing. PUNJIRAM launches in more than one city, so the header lets
 * them switch and every listing follows: the choice is remembered in the session and any city in a
 * URL (?city= or an SEO category path) wins and becomes the new choice.
 */
class CityContext
{
    private const KEY = 'city';

    public function __construct(private Session $session) {}

    /** Active cities, in the order the header shows them. */
    public function cities(): Collection
    {
        return City::where('is_active', true)->orderBy('tier')->orderBy('name')->get(['id', 'name', 'slug']);
    }

    /** The city to use now: the one in the URL, else the remembered one, else the first active city. */
    public function current(?string $slug = null): ?City
    {
        $cities = $this->cities();

        if ($slug && $city = $cities->firstWhere('slug', $slug)) {
            $this->remember($city);

            return $city;
        }

        return $cities->firstWhere('slug', $this->session->get(self::KEY)) ?? $cities->first();
    }

    public function remember(City $city): void
    {
        $this->session->put(self::KEY, $city->slug);
    }
}
