<?php

namespace App\Http\Presenters;

use App\Models\Developer;
use App\Models\DeveloperStat;
use App\Models\Media;
use App\Models\Project;
use App\Models\ReraRegistration;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Storage;

/**
 * Shapes public data for the buyer site. Only fields meant for buyers leave here —
 * never PAN, bank details, internal notes or unpublished records.
 */
class PublicPresenter
{
    /** Eager loads needed by projectCard(). */
    public const CARD_WITH = [
        'developer:id,slug,brand_name,verification_status',
        'developer.stats',
        'locality:id,name,slug',
        'city:id,name,slug',
        'primaryRegistration:id,project_id,registration_number,original_completion_date,revised_completion_date,actual_completion_date,extension_count,verification_status,last_fetched_at,source_url',
        'media',
    ];

    /** @param Collection<int, Project> $projects */
    public static function projectCards(Collection $projects): array
    {
        return $projects->map(fn (Project $p) => self::projectCard($p))->values()->all();
    }

    public static function projectCard(Project $p): array
    {
        $reg = $p->primaryRegistration;

        return [
            'id' => $p->public_id,
            'slug' => $p->slug,
            'name' => $p->name,
            'tagline' => $p->tagline,
            'locality' => $p->locality?->name,
            'city' => $p->city?->name,
            'type' => $p->project_type,
            'status' => $p->status->value,
            'bhk' => array_map('floatval', $p->bhk_options ?? []),
            'unitTypes' => $p->unit_types ?? [],
            'priceMin' => $p->price_min !== null ? (float) $p->price_min : null,
            'priceMax' => $p->price_max !== null ? (float) $p->price_max : null,
            'priceOnRequest' => $p->price_on_request || $p->price_min === null,
            'carpetSqftMin' => $p->carpet_sqft_min !== null ? (float) $p->carpet_sqft_min : null,
            'carpetSqftMax' => $p->carpet_sqft_max !== null ? (float) $p->carpet_sqft_max : null,
            'possession' => ($reg?->revised_completion_date ?? $reg?->original_completion_date)?->toDateString(),
            'cover' => self::cover($p->media),
            'latitude' => $p->latitude !== null ? (float) $p->latitude : null,
            'longitude' => $p->longitude !== null ? (float) $p->longitude : null,
            'rera' => $reg ? [
                'number' => $reg->registration_number,
                'status' => $reg->verification_status->value,
                'checkedAt' => $reg->last_fetched_at?->toIso8601String(),
                'sourceUrl' => $reg->source_url,
                'extensions' => $reg->extension_count,
            ] : null,
            'developer' => $p->developer ? self::developerStrip($p->developer) : null,
        ];
    }

    /** The builder strip shown on every project card (requirements §4.2). */
    public static function developerStrip(Developer $d): array
    {
        return [
            'slug' => $d->slug,
            'name' => $d->brand_name,
            'verificationStatus' => $d->verification_status->value,
            'logo' => self::firstUrl($d->relationLoaded('media') ? $d->media : null, ['logo']),
            'stats' => self::stats($d->stats),
        ];
    }

    public static function stats(?DeveloperStat $s): ?array
    {
        if (! $s) {
            return null;
        }

        return [
            'total' => $s->total_projects,
            'completed' => $s->completed,
            'ongoing' => $s->ongoing,
            'upcoming' => $s->upcoming,
            'extended' => $s->extended,
            'onTime' => $s->completed_on_time,
            'late' => $s->completed_after_original_date,
            'everExtended' => $s->projects_ever_extended,
            'currentlyDelayed' => $s->currently_delayed,
            'avgDelayDays' => $s->avg_delay_days_completed !== null ? (float) $s->avg_delay_days_completed : null,
            'reraRegistrations' => $s->rera_registrations,
            'complaints' => $s->rera_complaints_total,
            'legalCases' => $s->legal_cases_total,
            'firstYear' => $s->first_project_year,
            'computedAt' => $s->computed_at?->toIso8601String(),
        ];
    }

    /** @param \Illuminate\Support\Collection<int, Media>|null $media */
    public static function cover($media): ?string
    {
        if (! $media || $media->isEmpty()) {
            return null;
        }

        $cover = $media->firstWhere('is_primary', true) ?? $media->whereIn('collection', ['gallery', 'exterior', 'cover'])->sortBy('sort_order')->first();

        return $cover ? self::url($cover) : null;
    }

    public static function firstUrl($media, array $collections): ?string
    {
        $item = $media?->whereIn('collection', $collections)->sortBy('sort_order')->first();

        return $item ? self::url($item) : null;
    }

    public static function url(Media $m): ?string
    {
        return $m->path ? Storage::disk($m->disk)->url($m->path) : $m->external_url;
    }

    /** RERA facts carry their source so the UI can show the badge + popover. */
    public static function reraSource(ReraRegistration $reg): array
    {
        return [
            'name' => 'GujRERA portal',
            'url' => $reg->source_url,
            'checkedAt' => ($reg->last_verified_at ?? $reg->last_fetched_at)?->toIso8601String(),
        ];
    }
}
