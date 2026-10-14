<?php

namespace App\Domain\Projects;

use App\Models\Project;
use App\Models\ProjectConfiguration;
use App\Models\ReraInventory;
use App\Models\ReraRegistration;

/**
 * Keeps the denormalized search columns on projects in step with its configurations.
 * Until the content team adds configurations, unit types and the carpet range come from RERA.
 */
class SearchFieldsSync
{
    /** GujRERA "unitType" / "usage" → project_configurations.unit_type */
    public const RERA_UNIT_TYPES = [
        'residential' => 'apartment',
        'flat' => 'apartment',
        'apartment' => 'apartment',
        'shop' => 'shop',
        'office' => 'office',
        'showroom' => 'showroom',
        'bungalow' => 'bungalow',
        'villa' => 'villa',
        'plot' => 'plot',
        'row-house/tenament' => 'row_house',
        'row house' => 'row_house',
        'tenament' => 'row_house',
        'industrial shed' => 'warehouse',
        'warehouse' => 'warehouse',
        'other' => 'other',
    ];

    private const SQM_TO_SQFT = 10.7639;

    private const PRICE_FIELDS = ['price_min', 'price_max', 'price_per_sqft_min', 'price_per_sqft_max', 'price_on_request'];

    public function sync(Project $project): void
    {
        $configs = ProjectConfiguration::where('project_id', $project->id)->get();
        $priced = $configs->where('price_on_request', false);

        $project->fill([
            'bhk_options' => $configs->pluck('bhk')->filter()->map(fn ($b) => (float) $b)->unique()->sort()->values()->all(),
            'unit_types' => $configs->pluck('unit_type')->filter()->unique()->sort()->values()->all(),
            'price_min' => $priced->pluck('price_min')->filter()->min(),
            'price_max' => $priced->pluck('price_max')->filter()->max() ?? $priced->pluck('price_min')->filter()->max(),
            'price_per_sqft_min' => $priced->pluck('price_per_sqft')->filter()->min(),
            'price_per_sqft_max' => $priced->pluck('price_per_sqft')->filter()->max(),
            'carpet_sqft_min' => $configs->pluck('carpet_sqft_min')->filter()->min(),
            'carpet_sqft_max' => $configs->pluck('carpet_sqft_max')->filter()->max() ?? $configs->pluck('carpet_sqft_min')->filter()->max(),
            'price_on_request' => $configs->isNotEmpty() && $priced->isEmpty(),
        ]);

        if ($configs->isEmpty() && ($registration = $project->primaryRegistration()->first())) {
            $project->fill([
                'unit_types' => $this->reraUnitTypes($registration),
                'carpet_sqft_min' => $this->sqft($registration->carpet_area_sqm_min),
                'carpet_sqft_max' => $this->sqft($registration->carpet_area_sqm_max),
            ]);
        }

        if ($project->isDirty(self::PRICE_FIELDS)) {
            $project->price_updated_at = now();
        }

        $project->save();
    }

    /** @return list<string> */
    private function reraUnitTypes(ReraRegistration $registration): array
    {
        return ReraInventory::where('rera_registration_id', $registration->id)
            ->distinct()
            ->pluck('unit_type')
            ->map(fn ($type) => self::RERA_UNIT_TYPES[mb_strtolower(trim((string) $type))] ?? null)
            ->filter()
            ->unique()
            ->sort()
            ->values()
            ->all();
    }

    private function sqft(mixed $sqm): ?float
    {
        return $sqm !== null && (float) $sqm > 0 ? round((float) $sqm * self::SQM_TO_SQFT) : null;
    }
}
