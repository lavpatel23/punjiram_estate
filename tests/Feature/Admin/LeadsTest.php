<?php

namespace Tests\Feature\Admin;

use App\Models\DeveloperContact;
use App\Models\Lead;
use App\Models\User;
use App\Notifications\LeadHandedOver;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Stage 4 acceptance: leads appear in the admin inbox and can be handed over to the developer. */
class LeadsTest extends TestCase
{
    use RefreshDatabase;

    private Lead $lead;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
        Notification::fake();

        $this->post('/projects/shivalik-residences/enquiries', [
            'lead_type' => 'site_visit', 'name' => 'Asha Patel', 'phone' => '9876543210', 'consent' => true,
            'visit_date' => now()->addDays(3)->toDateString(), 'visit_slot' => 'morning',
        ])->assertSessionHasNoErrors();

        $this->lead = Lead::firstOrFail();
    }

    public function test_leads_appear_in_the_inbox(): void
    {
        $this->actingAs($this->staff('lead_manager'))->get(route('admin.leads.index'))->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/leads/index')->where('newCount', 1)->where('leads.data.0.name', 'Asha Patel'));

        $this->actingAs($this->staff('lead_manager'))->get(route('admin.leads.show', $this->lead))->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/leads/show')->where('lead.phone', '+919876543210')->where('lead.visit.slot', 'morning'));
    }

    public function test_hand_over_sends_the_lead_to_the_developer_contact(): void
    {
        DeveloperContact::create(['developer_id' => $this->lead->developer_id, 'contact_type' => 'sales', 'email' => 'sales@shivalik.test']);
        $manager = $this->staff('lead_manager');

        $this->actingAs($manager)->get(route('admin.leads.show', $this->lead))
            ->assertInertia(fn ($page) => $page->where('recipients', ['sales@shivalik.test']));

        $this->actingAs($manager)->post(route('admin.leads.handover', $this->lead), ['email' => 'sales@shivalik.test', 'note' => 'Prefers mornings'])
            ->assertSessionHasNoErrors();

        Notification::assertSentOnDemand(LeadHandedOver::class, fn ($n, $c, $notifiable) => $notifiable->routes['mail'] === 'sales@shivalik.test');
        $lead = $this->lead->fresh();
        $this->assertNotNull($lead->delivered_at);
        $this->assertSame('contacted', $lead->status);
        $this->assertDatabaseHas('lead_activities', ['lead_id' => $lead->id, 'activity_type' => 'delivery']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'lead_handed_over', 'auditable_id' => $lead->id]);

        // The buyer now sees it was shared.
        $this->assertSame('Shared with the developer', $this->buyerProgress($lead));
    }

    public function test_confirming_a_site_visit(): void
    {
        $this->actingAs($this->staff('lead_manager'))
            ->post(route('admin.leads.confirm-visit', $this->lead), ['confirmed_for' => now()->addDays(3)->setTime(11, 0)->toDateTimeString()])
            ->assertSessionHasNoErrors();

        $this->assertSame('site_visit_scheduled', $this->lead->fresh()->status);
        $this->assertDatabaseHas('site_visits', ['lead_id' => $this->lead->id, 'status' => 'confirmed']);
    }

    public function test_closing_as_spam_needs_a_note(): void
    {
        $manager = $this->staff('lead_manager');

        $this->actingAs($manager)->put(route('admin.leads.update', $this->lead), ['status' => 'spam'])->assertSessionHasErrors('note');
        $this->actingAs($manager)->put(route('admin.leads.update', $this->lead), ['status' => 'spam', 'note' => 'Test submission'])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('lead_activities', ['lead_id' => $this->lead->id, 'activity_type' => 'status_change', 'to_status' => 'spam']);
    }

    public function test_only_lead_managers_open_the_inbox(): void
    {
        $this->actingAs($this->staff('content_reviewer'))->get(route('admin.leads.index'))->assertForbidden();
        $this->actingAs($this->staff('rera_reviewer'))->get(route('admin.leads.show', $this->lead))->assertForbidden();
    }

    private function buyerProgress(Lead $lead): string
    {
        $buyer = User::factory()->create();
        $lead->forceFill(['user_id' => $buyer->id])->save();

        return $this->actingAs($buyer)->get(route('account.enquiries'))->inertiaProps('enquiries.0.progress');
    }
}
