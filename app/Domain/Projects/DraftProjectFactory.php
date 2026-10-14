<?php

namespace App\Domain\Projects;

use App\Domain\Rera\Data\ReraProjectData;
use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use App\Models\City;
use App\Models\DeveloperEntity;
use App\Models\Locality;
use App\Models\Project;
use App\Support\Names;
use Illuminate\Support\Str;

/**
 * Creates the unpublished project record for a newly imported RERA registration.
 * Afterwards ReraProjectSync keeps its RERA facts current; content fields belong to the content team.
 */
class DraftProjectFactory
{
    public function create(ReraProjectData $data, DeveloperEntity $entity): ?Project
    {
        $city = $this->city($data->project['district'] ?? null, $data->project['taluka'] ?? null);

        if (! $city) {
            return null; // no city to list it under yet — the rera_import review item says so
        }

        $name = $data->project['name'];
        $reg = $data->registration;

        return Project::create([
            'slug' => $this->uniqueSlug($name),
            'name' => $name,
            'normalized_name' => Names::normalize($name),
            'developer_id' => $entity->developer_id,
            'promoter_entity_id' => $entity->id,
            'project_type' => $data->project['project_type'],
            'status' => $reg['normalized_status'] ?? ProjectStatus::Upcoming->value,
            'city_id' => $city->id,
            'locality_id' => $this->localityFor($city, $data)?->id,
            'address_line' => self::addressLine($data),
            'pincode' => $reg['pincode'] ?? null,
            'latitude' => $data->centroid['lat'] ?? null,
            'longitude' => $data->centroid['lng'] ?? null,
            'land_area_sqm' => $reg['land_area_sqm'] ?? null,
            'total_towers' => $reg['total_buildings'] ?? null,
            'total_units' => $reg['total_units'] ?? null,
            'open_space_pct' => self::openSpacePct($reg),
            'data_origin' => 'rera_import',
            'verification_status' => VerificationStatus::UnderReview,
            'publish_state' => PublishState::Draft,
        ]);
    }

    public static function addressLine(ReraProjectData $data): ?string
    {
        return Str::limit((string) ($data->project['address'] ?? ''), 250, '') ?: null;
    }

    /** Some portal entries show more open area than land; that is an entry error, not a percentage. */
    public static function openSpacePct(array $registration): ?float
    {
        $land = (float) ($registration['land_area_sqm'] ?? 0);
        $open = $registration['open_area_sqm'] ?? null;

        return $land > 0 && $open !== null && $open <= $land ? round($open / $land * 100, 2) : null;
    }

    public function city(?string $district, ?string $taluka): ?City
    {
        $names = array_filter([$district, $taluka ? preg_replace('/\s+city$/i', '', $taluka) : null]);

        foreach ($names as $name) {
            $city = City::query()
                ->whereRaw('lower(name) = ?', [Str::lower(trim($name))])
                ->orWhereHas('district', fn ($q) => $q->whereRaw('lower(name) = ?', [Str::lower(trim($name))]))
                ->first();

            if ($city) {
                return $city;
            }
        }

        return null;
    }

    /** Locality from the short portal address first, then the full one. */
    public function localityFor(City $city, ReraProjectData $data): ?Locality
    {
        return $this->locality($city, $data->project['locality_hint'] ?? null) ?? $this->locality($city, $data->project['address'] ?? null);
    }

    /**
     * Active locality of the city whose name or alias appears in the portal address. The longest
     * match wins, so "South Bopal" beats "Bopal" and "Sola Science City" beats "Sola".
     */
    public function locality(City $city, ?string $address): ?Locality
    {
        if (blank($address)) {
            return null;
        }

        $haystack = ' '.Names::normalize($address).' ';
        $best = null;
        $bestLength = 0;

        foreach (Locality::where('city_id', $city->id)->where('is_active', true)->get() as $locality) {
            foreach ([$locality->name, ...($locality->aliases ?? [])] as $label) {
                $label = Names::normalize($label);

                if ($label !== '' && strlen($label) > $bestLength && str_contains($haystack, ' '.$label.' ')) {
                    [$best, $bestLength] = [$locality, strlen($label)];
                }
            }
        }

        return $best;
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'project';
        $slug = $base;

        for ($i = 2; Project::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
