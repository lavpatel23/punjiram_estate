<?php

namespace App\Http\Controllers\Web;

use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\CategoryPage;
use App\Models\City;
use App\Models\Developer;
use App\Models\Locality;
use Illuminate\Http\Response;

/** XML sitemap: published projects and developers, plus category pages that actually have listings. */
class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $urls = collect([
            ['loc' => route('home'), 'priority' => '1.0'],
            ['loc' => route('properties.index'), 'priority' => '0.9'],
            ['loc' => route('developers.index'), 'priority' => '0.9'],
            ['loc' => route('rera.search'), 'priority' => '0.6'],
        ]);

        foreach (PageController::PAGES as $page) {
            $urls->push(['loc' => route('pages.show', $page), 'priority' => '0.3']);
        }

        SearchQuery::visible()->select('projects.slug', 'projects.updated_at')->orderBy('projects.id')->each(function ($p) use ($urls) {
            $urls->push(['loc' => route('projects.show', $p->slug), 'lastmod' => $p->updated_at?->toDateString(), 'priority' => '0.8']);
        });

        Developer::where('publish_state', PublishState::Published)->select('slug', 'updated_at')->orderBy('id')->each(function ($d) use ($urls) {
            $urls->push(['loc' => route('developers.show', $d->slug), 'lastmod' => $d->updated_at?->toDateString(), 'priority' => '0.8']);
        });

        // Only localities with at least one listing, so crawlers never land on empty pages.
        $withListings = SearchQuery::visible()->whereNotNull('projects.locality_id')->distinct()->pluck('projects.locality_id');
        Locality::whereIn('id', $withListings)->with('city:id,slug')->get()->each(function ($l) use ($urls) {
            $urls->push(['loc' => url("/{$l->city->slug}/{$l->slug}"), 'priority' => '0.7']);
        });
        City::where('is_active', true)->get(['slug'])->each(fn ($c) => $urls->push(['loc' => url("/{$c->slug}"), 'priority' => '0.7']));

        // Category pages an admin has written copy for (and kept indexable).
        CategoryPage::where('is_published', true)->where('is_indexed', true)->with('city:id,slug')->get()
            ->each(fn (CategoryPage $p) => $urls->push(['loc' => url($p->path()), 'lastmod' => $p->updated_at?->toDateString(), 'priority' => '0.7']));

        $urls = $urls->unique('loc');

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($urls as $u) {
            $xml .= '<url><loc>'.e($u['loc']).'</loc>'.(isset($u['lastmod']) ? "<lastmod>{$u['lastmod']}</lastmod>" : '')."<priority>{$u['priority']}</priority></url>";
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}
