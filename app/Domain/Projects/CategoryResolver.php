<?php

namespace App\Domain\Projects;

use App\Enums\PublishState;
use App\Models\CategoryPage;
use App\Models\City;
use App\Models\Developer;
use App\Models\Locality;
use Illuminate\Support\Str;

/**
 * Turns SEO category URLs into search filters (requirements §2 "Category pages"):
 *
 *   /ahmedabad                                   city
 *   /ahmedabad/science-city                      locality
 *   /ahmedabad/3-bhk-apartments                  BHK, city-wide
 *   /ahmedabad/3-bhk-apartments-in-science-city  BHK in a locality
 *   /ahmedabad/ready-to-move-projects[-in-x]     status
 *   /ahmedabad/under-construction-projects[-in-x]
 *   /ahmedabad/commercial-projects[-in-x]        property type
 *   /ahmedabad/projects-under-1-crore[-in-x]     budget
 *   /ahmedabad/projects-by-shivalik-group        developer
 */
class CategoryResolver
{
    private const STATUSES = ['ready-to-move' => ['ready', 'Ready-to-move'], 'under-construction' => ['under-construction', 'Under-construction'], 'upcoming' => ['upcoming', 'Upcoming']];

    private const TYPES = ['residential' => 'Residential', 'commercial' => 'Commercial', 'mixed-use' => 'Mixed-use', 'plotted' => 'Plotted', 'villa' => 'Villa'];

    private const BUDGETS = [
        'under-50-lakh' => ['under-50-lakh', 'under ₹50 lakh'],
        'between-50-lakh-and-1-crore' => ['50-lakh-1-crore', '₹50 lakh – ₹1 crore'],
        'between-1-and-2-crore' => ['1-2-crore', '₹1 – 2 crore'],
        'between-2-and-5-crore' => ['2-5-crore', '₹2 – 5 crore'],
        'above-5-crore' => ['above-5-crore', 'above ₹5 crore'],
    ];

    /**
     * @return array{city: City, filters: array<string, mixed>, title: string, heading: string, intro: string|null, metaDescription: string|null, noindex: bool, crumbs: list<array{label: string, href: string|null}>}|null
     */
    public function resolve(string $citySlug, ?string $slug): ?array
    {
        $resolved = $this->generate($citySlug, $slug);

        return $resolved === null ? null : $this->applyCopy($resolved, (string) $slug);
    }

    /**
     * The category URLs this resolver can serve for a city — what the admin can write copy for.
     *
     * @return list<array{slug: string, label: string}>
     */
    public function suggestions(City $city): array
    {
        $pages = [['slug' => '', 'label' => $city->name.' (city page)']];

        foreach (Locality::where('city_id', $city->id)->where('is_active', true)->orderBy('name')->get() as $locality) {
            $pages[] = ['slug' => $locality->slug, 'label' => $locality->name];
        }

        foreach (['1', '2', '3', '4', '5'] as $bhk) {
            $pages[] = ['slug' => "{$bhk}-bhk-apartments", 'label' => "{$bhk} BHK apartments"];
        }

        foreach (self::STATUSES as $key => [, $label]) {
            $pages[] = ['slug' => "{$key}-projects", 'label' => "{$label} projects"];
        }

        foreach (self::TYPES as $key => $label) {
            $pages[] = ['slug' => "{$key}-projects", 'label' => "{$label} projects"];
        }

        foreach (self::BUDGETS as $key => [, $label]) {
            $pages[] = ['slug' => "projects-{$key}", 'label' => 'Projects '.$label];
        }

        foreach (Developer::where('publish_state', PublishState::Published)->orderBy('brand_name')->get() as $developer) {
            $pages[] = ['slug' => "projects-by-{$developer->slug}", 'label' => "Projects by {$developer->brand_name}"];
        }

        return $pages;
    }

    /** Admin copy wins over the generated heading / intro / meta; an unpublished row changes nothing. */
    private function applyCopy(array $resolved, string $slug): array
    {
        $copy = CategoryPage::where('city_id', $resolved['city']->id)->where('slug', $slug)->where('is_published', true)->first();

        if (! $copy) {
            return $resolved;
        }

        $heading = $copy->heading ?: $resolved['heading'];

        return [
            ...$resolved,
            'heading' => $heading,
            'title' => $copy->meta_title ?: $heading,
            'intro' => $copy->intro ?: $resolved['intro'],
            'metaDescription' => $copy->meta_description,
            'noindex' => ! $copy->is_indexed,
        ];
    }

    /** @return array<string, mixed>|null */
    private function generate(string $citySlug, ?string $slug): ?array
    {
        $city = City::where('slug', $citySlug)->where('is_active', true)->first();

        if (! $city) {
            return null;
        }

        $filters = ['city_id' => $city->id];
        $crumbs = [['label' => $city->name, 'href' => "/{$city->slug}"]];

        if ($slug === null || $slug === '') {
            return $this->result($city, $filters, "New RERA-registered projects in {$city->name}", $crumbs);
        }

        // Optional "-in-{locality}" suffix shared by most patterns.
        $locality = null;
        if (preg_match('/^(.+)-in-([a-z0-9-]+)$/', $slug, $m) && ($loc = $this->locality($city, $m[2]))) {
            [$slug, $locality] = [$m[1], $loc];
        }

        if ($locality) {
            $filters['locality_id'] = $locality->id;
        }

        $where = $locality ? "{$locality->name}, {$city->name}" : $city->name;

        // Plain locality page: /ahmedabad/science-city
        if (! $locality && ($loc = $this->locality($city, $slug))) {
            $filters['locality_id'] = $loc->id;
            $crumbs[] = ['label' => $loc->name, 'href' => null];

            return $this->result($city, $filters, "New projects in {$loc->name}, {$city->name}", $crumbs);
        }

        if (preg_match('/^(\d(?:\.5)?)-bhk-(apartments|homes|flats)$/', $slug, $m)) {
            $filters['bhk'] = [(float) $m[1]];

            return $this->result($city, $filters, "{$m[1]} BHK apartments in {$where}", $this->crumbs($crumbs, $locality, "{$m[1]} BHK"));
        }

        foreach (self::STATUSES as $key => [$status, $label]) {
            if ($slug === "{$key}-projects") {
                $filters['status'] = $status;

                return $this->result($city, $filters, "{$label} projects in {$where}", $this->crumbs($crumbs, $locality, $label));
            }
        }

        foreach (self::TYPES as $key => $label) {
            if ($slug === "{$key}-projects") {
                $filters['type'] = str_replace('-', '_', $key);

                return $this->result($city, $filters, "{$label} projects in {$where}", $this->crumbs($crumbs, $locality, $label));
            }
        }

        foreach (self::BUDGETS as $key => [$budget, $label]) {
            if ($slug === "projects-{$key}") {
                $filters['budget'] = $budget;

                return $this->result($city, $filters, "Projects {$label} in {$where}", $this->crumbs($crumbs, $locality, ucfirst($label)));
            }
        }

        if (! $locality && str_starts_with($slug, 'projects-by-')) {
            $developer = Developer::where('slug', Str::after($slug, 'projects-by-'))->where('publish_state', PublishState::Published)->first();

            if ($developer) {
                $filters['developer_id'] = $developer->id;
                $crumbs[] = ['label' => $developer->brand_name, 'href' => null];

                return $this->result($city, $filters, "{$developer->brand_name} projects in {$city->name}", $crumbs);
            }
        }

        return null;
    }

    private function locality(City $city, string $slug): ?Locality
    {
        return Locality::where('city_id', $city->id)->where('slug', $slug)->where('is_active', true)->first();
    }

    private function crumbs(array $crumbs, ?Locality $locality, string $label): array
    {
        if ($locality) {
            $crumbs[] = ['label' => $locality->name, 'href' => '/'.Str::before(ltrim($crumbs[0]['href'], '/'), '/').'/'.$locality->slug];
        }

        $crumbs[] = ['label' => $label, 'href' => null];

        return $crumbs;
    }

    private function result(City $city, array $filters, string $heading, array $crumbs): array
    {
        return [
            'city' => $city,
            'filters' => $filters,
            'title' => $heading,
            'heading' => $heading,
            'intro' => 'Every project here is registered with GujRERA and reviewed by PUNJIRAM. Each card shows the developer behind it and their delivery track record.',
            'metaDescription' => null,
            'noindex' => false,
            'crumbs' => $crumbs,
        ];
    }
}
