<?php

namespace Tests\Feature\Web;

use App\Models\Lead;
use App\Models\Project;
use App\Models\User;
use App\Notifications\EnquiryReceived;
use App\Notifications\NewLeadForTeam;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Stage 4: enquiries and site visits reach PUNJIRAM first, with consent. */
class EnquiryTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/projects/shivalik-residences/enquiries';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
        Notification::fake();
    }

    private function payload(array $overrides = []): array
    {
        return [
            'lead_type' => 'enquiry',
            'name' => 'Asha Patel',
            'phone' => '098765 43210',
            'email' => 'Asha@Example.com',
            'configuration_interest' => '4 BHK Apartment',
            'message' => 'Is a sample flat available?',
            'preferred_contact' => 'whatsapp',
            'consent' => true,
            'source_page' => 'project_detail',
            ...$overrides,
        ];
    }

    public function test_an_enquiry_creates_a_lead_and_notifies_buyer_and_team(): void
    {
        $manager = $this->staff('lead_manager');

        $this->withSession(['utm' => ['utm_source' => 'google', 'utm_medium' => 'cpc', 'utm_campaign' => 'science-city']])
            ->post(self::URL, $this->payload())
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $lead = Lead::firstOrFail();
        $this->assertSame('+919876543210', $lead->phone);
        $this->assertSame('asha@example.com', $lead->email);
        $this->assertSame('shivalik-residences', $lead->project()->value('slug'));
        $this->assertNotNull($lead->developer_id);
        $this->assertTrue($lead->consent_given);
        $this->assertSame(config('punjiram.consent_text_version'), $lead->consent_text_version);
        $this->assertSame('google', $lead->utm_source);
        $this->assertSame('new', $lead->status);
        $this->assertNull($lead->delivered_at, 'leads come to PUNJIRAM first');

        Notification::assertSentOnDemand(EnquiryReceived::class, fn ($n, $channels, $notifiable) => $notifiable->routes['mail'] === 'asha@example.com');
        Notification::assertSentTo($manager, NewLeadForTeam::class);
    }

    public function test_consent_is_required(): void
    {
        $this->post(self::URL, $this->payload(['consent' => false]))->assertSessionHasErrors('consent');
        $this->assertDatabaseCount('leads', 0);
    }

    public function test_phone_must_be_an_indian_mobile(): void
    {
        $this->post(self::URL, $this->payload(['phone' => '12345']))->assertSessionHasErrors('phone');
        $this->post(self::URL, $this->payload(['phone' => '+91 5876543210']))->assertSessionHasErrors('phone');
    }

    public function test_honeypot_submissions_are_dropped_silently(): void
    {
        $this->post(self::URL, $this->payload(['website' => 'http://spam.example']))->assertSessionHas('success');
        $this->assertDatabaseCount('leads', 0);
        Notification::assertNothingSent();
    }

    public function test_a_repeat_from_the_same_phone_is_kept_but_not_notified_again(): void
    {
        $this->staff('lead_manager');
        $this->post(self::URL, $this->payload());
        $this->post(self::URL, $this->payload(['message' => 'Following up']));

        $this->assertDatabaseCount('leads', 2);
        $this->assertNotNull(Lead::latest('id')->first()->duplicate_of_lead_id);
        Notification::assertSentOnDemandTimes(EnquiryReceived::class, 1);
        Notification::assertSentTimes(NewLeadForTeam::class, 1);
    }

    public function test_site_visit_requests_need_a_future_date_and_slot(): void
    {
        $this->post(self::URL, $this->payload(['lead_type' => 'site_visit']))->assertSessionHasErrors(['visit_date', 'visit_slot']);
        $this->post(self::URL, $this->payload(['lead_type' => 'site_visit', 'visit_date' => now()->toDateString(), 'visit_slot' => 'morning']))->assertSessionHasErrors('visit_date');
        $this->post(self::URL, $this->payload(['lead_type' => 'site_visit', 'visit_date' => now()->addDays(90)->toDateString(), 'visit_slot' => 'morning']))->assertSessionHasErrors('visit_date');

        $this->post(self::URL, $this->payload(['lead_type' => 'site_visit', 'visit_date' => now()->addDays(3)->toDateString(), 'visit_slot' => 'evening', 'visitors_count' => 3]))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('site_visits', ['requested_slot' => 'evening', 'visitors_count' => 3, 'status' => 'requested']);
    }

    public function test_signed_in_buyers_see_their_enquiries(): void
    {
        $buyer = User::factory()->create();
        $this->actingAs($buyer)->post(self::URL, $this->payload());

        $this->assertSame($buyer->id, Lead::firstOrFail()->user_id);
        $this->actingAs($buyer)->get(route('account.enquiries'))->assertOk()
            ->assertInertia(fn ($page) => $page->component('account/enquiries')->where('enquiries.0.progress', 'Received by PUNJIRAM'));
    }

    public function test_unpublished_projects_do_not_accept_enquiries(): void
    {
        Project::where('slug', 'shivalik-residences')->update(['publish_state' => 'draft']);

        $this->post(self::URL, $this->payload())->assertNotFound();
    }

    public function test_enquiries_are_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post(self::URL, $this->payload(['phone' => '98765432'.str_pad((string) $i, 2, '0', STR_PAD_LEFT)]));
        }

        $this->post(self::URL, $this->payload(['phone' => '9876543299']))->assertStatus(429);
    }
}
