<?php

namespace App\Domain\Projects;

use App\Domain\Rera\Data\ReraProjectData;
use App\Models\City;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\ReraRegistration;
use Closure;

/**
 * After every import, copies what RERA says onto the project it is the primary registration of.
 *
 *  - RERA facts are always refreshed: status, units, towers, land area, open space —
 *    except fields an admin corrected (projects.locked_fields).
 *  - Location and brand are only filled when empty (and not locked), so a reviewer's correction is never overwritten.
 *  - Unit types and carpet range follow the configurations, falling back to RERA (SearchFieldsSync).
 */
class ReraProjectSync
{
    public function __construct(private DraftProjectFactory $factory, private SearchFieldsSync $searchFields) {}

    /** Project fields RERA owns, unless an admin locked them by correcting the value. */
    public const RERA_FIELDS = ['status', 'total_units', 'total_towers', 'land_area_sqm', 'open_space_pct'];

    /** Fields filled from RERA only while empty. */
    public const FILLED_FIELDS = ['developer_id', 'latitude', 'longitude', 'pincode', 'address_line', 'locality_id'];

    /** @return array<string, mixed> RERA_FIELDS as the registration currently states them */
    public static function reraValues(ReraRegistration $registration): array
    {
        return [
            'status' => $registration->normalized_status?->value,
            'total_units' => $registration->total_units,
            'total_towers' => $registration->total_buildings,
            'land_area_sqm' => $registration->land_area_sqm !== null ? (float) $registration->land_area_sqm : null,
            'open_space_pct' => DraftProjectFactory::openSpacePct([
                'land_area_sqm' => $registration->land_area_sqm !== null ? (float) $registration->land_area_sqm : null,
                'open_area_sqm' => $registration->open_area_sqm !== null ? (float) $registration->open_area_sqm : null,
            ]),
        ];
    }

    public function sync(ReraRegistration $registration, ReraProjectData $data, DeveloperEntity $entity): void
    {
        if (! $registration->project_id || ! $registration->is_primary || ! ($project = Project::find($registration->project_id))) {
            return;
        }

        $reg = $data->registration;
        $locked = $project->locked_fields ?? [];

        $project->fill(collect(self::reraValues($registration))->except($locked)->filter(fn ($v) => $v !== null)->all());

        $fillIfEmpty = [
            'developer_id' => $entity->developer_id,
            'latitude' => $data->centroid['lat'] ?? null,
            'longitude' => $data->centroid['lng'] ?? null,
            'pincode' => $reg['pincode'] ?? null,
            'address_line' => DraftProjectFactory::addressLine($data),
            'locality_id' => fn () => ($city = City::find($project->city_id)) ? $this->factory->localityFor($city, $data)?->id : null,
        ];

        foreach ($fillIfEmpty as $field => $value) {
            if ($project->{$field} === null && ! in_array($field, $locked, true)) {
                $project->{$field} = $value instanceof Closure ? $value() : $value;
            }
        }

        $project->save();
        $this->searchFields->sync($project);
    }
}
