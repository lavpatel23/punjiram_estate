<?php

namespace Tests\Feature\Rera;

use App\Domain\Developers\TrackRecordService;
use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\ReraComplaint;
use App\Models\ReraRegistration;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrackRecordTest extends TestCase
{
    use RefreshDatabase;

    private Developer $developer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();

        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-residences.json')), true);
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);

        // What a reviewer does in the admin: map the entity to a brand.
        $this->developer = Developer::create(['slug' => 'shivalik-group', 'brand_name' => 'Shivalik Group']);
        DeveloperEntity::query()->update(['developer_id' => $this->developer->id]);
        Project::query()->update(['developer_id' => $this->developer->id]);
    }

    public function test_unpublished_projects_do_not_count(): void
    {
        $stats = app(TrackRecordService::class)->refresh($this->developer);

        $this->assertSame(0, $stats->total_projects);
        $this->assertSame(0, $stats->rera_registrations);
    }

    public function test_published_projects_build_the_track_record(): void
    {
        Project::query()->update(['publish_state' => 'published']);

        $stats = app(TrackRecordService::class)->refresh($this->developer);

        $this->assertSame(1, $stats->total_projects);
        $this->assertSame(1, $stats->ongoing);
        $this->assertSame(1, $stats->currently_delayed, 'original completion 30 Oct 2018 has passed');
        $this->assertSame(1, $stats->rera_registrations);
        $this->assertSame(1, $stats->cities_present);
        $this->assertSame(2017, $stats->first_project_year);
        $this->assertSame(0, $stats->rera_complaints_total, 'unpublished complaint is not counted');
    }

    public function test_completed_on_time_is_measured_against_the_original_date(): void
    {
        Project::query()->update(['publish_state' => 'published', 'status' => 'completed']);
        ReraRegistration::query()->update(['actual_completion_date' => '2019-04-30']); // 182 days after 30 Oct 2018
        ReraComplaint::query()->update(['is_published' => true]);

        $stats = app(TrackRecordService::class)->refresh($this->developer);

        $this->assertSame(1, $stats->completed);
        $this->assertSame(0, $stats->completed_on_time);
        $this->assertSame(1, $stats->completed_after_original_date);
        $this->assertEquals(182.0, $stats->avg_delay_days_completed);
        $this->assertSame(0, $stats->currently_delayed);
        $this->assertSame(1, $stats->rera_complaints_total);
        $this->assertSame(1, $stats->rera_complaints_pending);
    }
}
