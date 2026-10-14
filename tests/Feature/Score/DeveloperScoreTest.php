<?php

namespace Tests\Feature\Score;

use App\Domain\Score\ScoreCalculator;
use App\Enums\LegalCaseOutcome;
use App\Enums\RecordImpact;
use App\Models\Court;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\LegalCase;
use App\Models\PublicRecord;
use App\Models\Score;
use Database\Seeders\ScoreMethodologySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The PUNJIRAM Developer Score end to end — see SCORE.md. */
class DeveloperScoreTest extends TestCase
{
    use RefreshDatabase;

    private Developer $developer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
        $this->seed(ScoreMethodologySeeder::class);
        $this->developer = Developer::whereNotNull('published_at')->firstOrFail();
    }

    private function compute(): Score
    {
        return app(ScoreCalculator::class)->forDeveloper($this->developer->fresh());
    }

    public function test_a_score_is_computed_from_the_active_methodology(): void
    {
        $score = $this->compute();

        $this->assertGreaterThan(0, (float) $score->total_score);
        $this->assertLessThanOrEqual(100, (float) $score->total_score);
        $this->assertTrue($score->is_current);
        // 11 base criteria + 3 record groups.
        $this->assertSame(14, $score->components()->count());

        $onTime = $score->components()->whereHas('criterion', fn ($q) => $q->where('code', 'on_time_delivery'))->firstOrFail();
        $this->assertNotEmpty($onTime->explanation);
    }

    public function test_a_check_without_data_is_left_out_instead_of_scored_zero(): void
    {
        $score = $this->compute();
        $onTime = $score->components()->whereHas('criterion', fn ($q) => $q->where('code', 'on_time_delivery'))->firstOrFail();

        if (! $onTime->evidence['applicable']) {
            $this->assertSame(0.0, (float) $onTime->points);
            $this->assertLessThan(100, (float) $score->data_coverage_pct);
            $this->assertStringContainsString('no delivery record', $onTime->explanation);
        }

        $this->assertGreaterThan(0, (float) $score->data_coverage_pct);
        $this->assertLessThanOrEqual(100, (float) $score->data_coverage_pct);
    }

    public function test_recomputing_keeps_the_old_score_as_history(): void
    {
        $first = $this->compute();
        $second = $this->compute();

        $this->assertNotSame($first->id, $second->id);
        $this->assertNull($first->fresh()->is_current);
        $this->assertTrue($second->is_current);
        $this->assertSame(2, Score::where('subject_id', $this->developer->id)->count());
    }

    public function test_a_case_decided_against_the_developer_costs_more_than_a_pending_one(): void
    {
        $before = (float) $this->compute()->total_score;

        $case = $this->case(LegalCaseOutcome::Pending, 'pending');
        $pending = (float) $this->compute()->total_score;
        $this->assertLessThan($before, $pending);

        $case->update(['outcome' => LegalCaseOutcome::AgainstDeveloper, 'status' => 'disposed', 'disposed_on' => now()->subMonths(2)]);
        $decided = (float) $this->compute()->total_score;
        $this->assertLessThan($pending, $decided);

        // Decided in their favour costs nothing at all.
        $case->update(['outcome' => LegalCaseOutcome::InFavourOfDeveloper]);
        $this->assertSame($before, (float) $this->compute()->total_score);
    }

    public function test_an_unpublished_or_unlinked_case_never_touches_the_score(): void
    {
        $before = (float) $this->compute()->total_score;

        $case = $this->case(LegalCaseOutcome::AgainstDeveloper, 'disposed', published: false);
        $this->assertSame($before, (float) $this->compute()->total_score);

        $case->update(['is_published' => true]);
        $this->assertLessThan($before, (float) $this->compute()->total_score);

        $case->parties()->delete();
        $this->assertSame($before, (float) $this->compute()->total_score);
    }

    public function test_only_news_a_reviewer_marked_adverse_costs_points(): void
    {
        $before = (float) $this->compute()->total_score;

        $record = PublicRecord::create([
            'record_type' => 'regulatory_action',
            'impact' => RecordImpact::Neutral,
            'title' => 'Civic body clears the drainage plan',
            'summary' => 'The municipal corporation approved the drainage plan for the area.',
            'source_name' => 'Ahmedabad Mirror',
            'source_url' => 'https://example.com/record-'.uniqid(),
            'published_on' => now()->subYear(),
            'is_published' => true,
        ]);
        $record->links()->create(['linkable_type' => 'developer', 'linkable_id' => $this->developer->id, 'relevance' => 'primary']);

        $this->assertSame($before, (float) $this->compute()->total_score);

        $record->update(['impact' => RecordImpact::Adverse]);
        $this->assertLessThan($before, (float) $this->compute()->total_score);
    }

    public function test_an_old_record_costs_less_than_a_recent_one(): void
    {
        $case = $this->case(LegalCaseOutcome::AgainstDeveloper, 'disposed');
        $recent = (float) $this->compute()->total_score;

        $case->update(['disposed_on' => now()->subYears(9)]);
        $old = (float) $this->compute()->total_score;

        $this->assertGreaterThan($recent, $old);
    }

    public function test_the_deduction_is_capped_however_many_records_there_are(): void
    {
        for ($i = 0; $i < 25; $i++) {
            $this->case(LegalCaseOutcome::AgainstDeveloper, 'disposed', number: "CC/2026/{$i}");
        }

        $score = $this->compute();
        $deducted = abs((float) $score->components()
            ->whereHas('criterion', fn ($q) => $q->where('kind', 'penalty'))
            ->sum('points'));

        $this->assertLessThanOrEqual(15.0, $deducted); // court cases alone are capped at 15 of the 25
        $this->assertGreaterThan(0, (float) $score->total_score);
    }

    public function test_the_score_shows_on_the_developer_profile_once_it_passes_the_gates(): void
    {
        $score = $this->compute();
        $this->assertTrue($score->is_published, 'The demo developer should pass the publishing gates.');

        auth()->logout();
        $this->get(route('developers.show', $this->developer->slug))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('score.total', (int) round((float) $score->total_score))
                ->has('score.blocks', 3)
                ->where('score.blocks.0.label', 'Delivery record')
                ->has('score.deductions.groups', 3)
                ->where('score.methodology.version', ScoreMethodologySeeder::VERSION));
    }

    public function test_a_held_back_score_is_never_sent_to_the_public_page(): void
    {
        $this->compute()->update(['is_published' => false]);

        auth()->logout();
        $this->get(route('developers.show', $this->developer->slug))
            ->assertInertia(fn (Assert $page) => $page->where('score', null));
    }

    public function test_the_command_scores_published_developers(): void
    {
        $this->artisan('score:compute', ['--id' => [$this->developer->id]])->assertSuccessful();

        $this->assertDatabaseHas('scores', ['subject_id' => $this->developer->id, 'is_current' => true]);
    }

    private function case(LegalCaseOutcome $outcome, string $status, bool $published = true, string $number = 'CC/2026/114'): LegalCase
    {
        $court = Court::firstOrCreate(['name' => 'Gujarat State Consumer Commission', 'court_type' => 'consumer_state']);

        $case = LegalCase::create([
            'court_id' => $court->id,
            'case_number' => $number,
            'status' => $status,
            'outcome' => $outcome,
            'filed_on' => now()->subYear(),
            'disposed_on' => $status === 'disposed' ? now()->subMonths(2) : null,
            'nature_summary' => 'A buyer asked the commission to order possession and interest for the delay.',
            'is_published' => $published,
        ]);

        $entity = DeveloperEntity::where('developer_id', $this->developer->id)->firstOrFail();
        $case->parties()->create([
            'party_role' => 'opposite_party',
            'party_name_display' => $entity->legal_name,
            'developer_entity_id' => $entity->id,
        ]);

        return $case;
    }
}
