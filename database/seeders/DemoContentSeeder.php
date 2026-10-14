<?php

namespace Database\Seeders;

use App\Domain\Developers\BrandMapper;
use App\Domain\Developers\DeveloperPublisher;
use App\Domain\Projects\ProjectPublisher;
use App\Domain\Projects\SearchFieldsSync;
use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Domain\Review\ReviewDecisions;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\City;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DeveloperVerificationCheck;
use App\Models\Locality;
use App\Models\Media;
use App\Models\Project;
use App\Models\ProjectConfiguration;
use App\Models\ReraRegistration;
use App\Models\ReraUnit;
use App\Models\ReviewQueue;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * LOCAL DEMO ONLY: publishes the two sample GujRERA projects so the public site has real content.
 * Goes through the same services as the admin (review, brand mapping, publish guards).
 * Prices are left "on request" and images are labelled placeholders — nothing is invented.
 *
 *   php artisan db:seed --class=DemoContentSeeder
 */
class DemoContentSeeder extends Seeder
{
    private const FIXTURES = [
        'tests/Fixtures/rera/gujrera/shivalik-residences.json' => 'shahibaug',
        'tests/Fixtures/rera/gujrera/shivalik-sharda-parkview-2.json' => 'sanand',
    ];

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('DemoContentSeeder must not run in production.');
        }

        $actor = User::role('super_admin')->firstOrFail();
        Auth::login($actor); // audit entries are attributed to the admin

        $city = City::where('slug', 'ahmedabad')->firstOrFail();
        $developer = Developer::firstOrCreate(['slug' => 'shivalik-group'], ['brand_name' => 'Shivalik Group']);

        foreach (self::FIXTURES as $fixture => $localitySlug) {
            $payload = json_decode(file_get_contents(base_path($fixture)), true);
            $registration = app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload)->registration;

            $this->approveOpenItems($registration, $actor);

            $entity = DeveloperEntity::findOrFail($registration->reraPromoter()->value('developer_entity_id'));
            if ($entity->developer_id !== $developer->id) {
                app(BrandMapper::class)->map($entity, $developer, $actor);
            }

            $project = Project::findOrFail($registration->project_id);
            $project->update([
                'developer_id' => $developer->id,
                'locality_id' => Locality::where('city_id', $city->id)->where('slug', $localitySlug)->value('id'),
            ]);

            $this->configurations($project, $registration);
            $this->placeholderImage($project, $actor);
        }

        $developer->update([
            'short_description' => 'Ahmedabad developer whose projects are registered on GujRERA under Shivalik Developers Pvt Ltd and Shivalik Jhanvi Infraspace LLP.',
            'hq_city_id' => $city->id,
            'website' => DeveloperEntity::where('developer_id', $developer->id)->whereNotNull('website')->value('website'),
        ]);

        DeveloperVerificationCheck::updateOrCreate(
            ['developer_id' => $developer->id, 'entity_id' => null, 'check_type' => 'developer_identity'],
            ['status' => 'verified', 'notes' => 'Demo data: CIN and RERA promoter details match.', 'checked_by' => $actor->id, 'checked_at' => now()],
        );
        DeveloperVerificationCheck::updateOrCreate(
            ['developer_id' => $developer->id, 'entity_id' => null, 'check_type' => 'rera_promoter_identity'],
            ['status' => 'verified', 'notes' => 'Demo data: promoters registered on GujRERA.', 'source_url' => 'https://gujrera.gujarat.gov.in/', 'checked_by' => $actor->id, 'checked_at' => now()],
        );
        $developer->update(['verification_status' => VerificationStatus::Verified, 'last_verified_at' => now()]);

        app(DeveloperPublisher::class)->publish($developer->fresh(), $actor);

        Project::where('developer_id', $developer->id)->get()->each(fn (Project $p) => app(ProjectPublisher::class)->publish($p, $actor));

        $this->command?->info('Demo content published: Shivalik Group with '.Project::where('developer_id', $developer->id)->count().' projects.');
    }

    private function approveOpenItems(ReraRegistration $registration, User $actor): void
    {
        ReviewQueue::where('reviewable_type', 'rera_registration')->where('reviewable_id', $registration->id)->where('is_open', true)->get()
            ->each(fn (ReviewQueue $item) => app(ReviewDecisions::class)->approve($item, $actor, 'Demo content'));
    }

    /** From RERA unit-level data when published; otherwise the portal's configuration text. Prices stay on request. */
    private function configurations(Project $project, ReraRegistration $registration): void
    {
        if (ProjectConfiguration::where('project_id', $project->id)->exists()) {
            return;
        }

        $units = ReraUnit::where('rera_registration_id', $registration->id)->get()->groupBy('unit_type');

        if ($units->isNotEmpty()) {
            foreach ($units as $usage => $rows) {
                $isShop = str_contains(strtolower((string) $usage), 'shop');
                $carpet = $rows->pluck('carpet_area_sqm')->filter()->map(fn ($v) => round($v * 10.7639));

                ProjectConfiguration::create([
                    'project_id' => $project->id,
                    'unit_type' => $isShop ? 'shop' : 'apartment',
                    'label' => $isShop ? 'Shops' : 'Residential units',
                    'carpet_sqft_min' => $carpet->min(),
                    'carpet_sqft_max' => $carpet->max(),
                    'total_units' => $rows->count(),
                    'available_units' => $rows->where('booking_status', 'available')->count(),
                    'price_on_request' => true,
                    'source_kind' => SourceKind::PublicSource,
                    'verification_status' => VerificationStatus::SourceAvailable,
                ]);
            }
        } elseif (preg_match_all('/(\d)/', (string) $registration->configuration_text, $m)) {
            foreach (array_unique($m[1]) as $bhk) {
                ProjectConfiguration::create([
                    'project_id' => $project->id,
                    'unit_type' => 'apartment',
                    'bhk' => (int) $bhk,
                    'label' => "{$bhk} BHK Apartment",
                    'price_on_request' => true,
                    'source_kind' => SourceKind::PublicSource,
                    'verification_status' => VerificationStatus::SourceAvailable,
                ]);
            }
        }

        app(SearchFieldsSync::class)->sync($project);
    }

    /** A clearly labelled placeholder (no real photos are available for the demo). */
    private function placeholderImage(Project $project, User $actor): void
    {
        if (Media::where('mediable_type', 'project')->where('mediable_id', $project->id)->exists()) {
            return;
        }

        $img = imagecreatetruecolor(1600, 1000);
        for ($y = 0; $y < 1000; $y++) {
            $c = imagecolorallocate($img, 15 + (int) (5 * $y / 1000), 76 + (int) (44 * $y / 1000), 92 + (int) (51 * $y / 1000));
            imageline($img, 0, $y, 1600, $y, $c);
        }
        $white = imagecolorallocate($img, 255, 255, 255);
        imagestring($img, 5, 80, 440, strtoupper($project->name), $white);
        imagestring($img, 3, 80, 480, 'PLACEHOLDER IMAGE - DEMO CONTENT', $white);

        $path = "projects/{$project->public_id}/gallery/placeholder.jpg";
        ob_start();
        imagejpeg($img, null, 85);
        Storage::disk('public')->put($path, ob_get_clean());
        imagedestroy($img);

        Media::create([
            'mediable_type' => 'project',
            'mediable_id' => $project->id,
            'collection' => 'gallery',
            'disk' => 'public',
            'path' => $path,
            'mime_type' => 'image/jpeg',
            'width' => 1600,
            'height' => 1000,
            'caption' => 'Placeholder image (demo content)',
            'alt_text' => "{$project->name} placeholder",
            'source_kind' => SourceKind::AdminEntry,
            'uploaded_by' => $actor->id,
            'is_primary' => true,
        ]);
    }
}
