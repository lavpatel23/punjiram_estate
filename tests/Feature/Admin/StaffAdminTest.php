<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Editing someone already on the team, and getting them a password. */
class StaffAdminTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
        $this->admin = $this->staff('super_admin');
    }

    public function test_a_staff_member_can_be_renamed_and_given_a_new_sign_in_address(): void
    {
        $member = $this->staff('content_reviewer');
        $member->update(['name' => 'Old Name', 'email' => 'old@punjiram.test']);
        $member->forceFill(['email_verified_at' => now()])->save();

        $this->actingAs($this->admin)->put(route('admin.staff.update', $member), [
            'name' => 'Priya Patel',
            'email' => 'priya@punjiram.test',
            'role' => 'data_entry',
            'status' => 'active',
        ])->assertSessionHasNoErrors()->assertSessionHas('success');

        $member->refresh();
        $this->assertSame('Priya Patel', $member->name);
        $this->assertSame('priya@punjiram.test', $member->email);
        $this->assertNull($member->email_verified_at);
        $this->assertTrue($member->hasRole('data_entry'));
        $this->assertDatabaseHas('audit_logs', ['action' => 'role_changed', 'auditable_id' => $member->id]);
    }

    public function test_an_address_another_person_already_uses_is_refused(): void
    {
        $other = $this->staff('rera_reviewer');
        $other->update(['email' => 'taken@punjiram.test']);
        $member = $this->staff('content_reviewer');

        $this->actingAs($this->admin)->put(route('admin.staff.update', $member), [
            'name' => $member->name, 'email' => 'taken@punjiram.test', 'role' => 'content_reviewer', 'status' => 'active',
        ])->assertSessionHasErrors('email');
    }

    public function test_the_role_and_status_still_change_on_their_own(): void
    {
        $member = $this->staff('content_reviewer');

        $this->actingAs($this->admin)->put(route('admin.staff.update', $member), ['role' => 'lead_manager', 'status' => 'suspended'])
            ->assertSessionHasNoErrors();

        $member->refresh();
        $this->assertSame('suspended', $member->status);
        $this->assertTrue($member->hasRole('lead_manager'));
    }

    public function test_the_admin_sets_a_password_directly_and_it_works_at_sign_in(): void
    {
        $member = $this->staff('content_reviewer');
        $member->update(['email' => 'new.person@punjiram.test']);
        $member->forceFill(['remember_token' => 'old-token'])->save();

        $this->actingAs($this->admin)->put(route('admin.staff.password', $member), [
            'password' => 'harbour-indigo-4821', 'password_confirmation' => 'harbour-indigo-4821',
        ])->assertSessionHasNoErrors()->assertSessionHas('success');

        $member->refresh();
        $this->assertTrue(Hash::check('harbour-indigo-4821', $member->password));
        $this->assertNotSame('old-token', $member->remember_token); // other devices are dropped
        $this->assertDatabaseHas('audit_logs', ['action' => 'password_set_by_admin', 'auditable_id' => $member->id]);

        auth()->logout();
        $this->post(route('login'), ['email' => 'new.person@punjiram.test', 'password' => 'harbour-indigo-4821'])
            ->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($member);
    }

    public function test_the_password_is_checked_before_it_is_set(): void
    {
        $member = $this->staff('content_reviewer');

        $this->actingAs($this->admin)->put(route('admin.staff.password', $member), [
            'password' => 'short', 'password_confirmation' => 'short',
        ])->assertSessionHasErrors('password');

        $this->actingAs($this->admin)->put(route('admin.staff.password', $member), [
            'password' => 'harbour-indigo-4821', 'password_confirmation' => 'something-else',
        ])->assertSessionHasErrors('password');
    }

    public function test_a_new_staff_member_is_given_their_password_by_the_admin_with_no_email(): void
    {
        Notification::fake();

        $this->actingAs($this->admin)->post(route('admin.staff.store'), [
            'name' => 'Ravi Mehta',
            'email' => 'ravi@punjiram.test',
            'role' => 'data_entry',
            'password' => 'granite-kestrel-7788',
            'password_confirmation' => 'granite-kestrel-7788',
        ])->assertSessionHasNoErrors();

        $member = User::where('email', 'ravi@punjiram.test')->firstOrFail();
        $this->assertTrue($member->hasRole('data_entry'));
        $this->assertTrue(Hash::check('granite-kestrel-7788', $member->password));
        Notification::assertNothingSent();

        auth()->logout();
        $this->post(route('login'), ['email' => 'ravi@punjiram.test', 'password' => 'granite-kestrel-7788']);
        $this->assertAuthenticatedAs($member);
    }

    public function test_a_new_staff_member_needs_a_password(): void
    {
        $this->actingAs($this->admin)->post(route('admin.staff.store'), [
            'name' => 'No Password', 'email' => 'nopass@punjiram.test', 'role' => 'data_entry',
        ])->assertSessionHasErrors('password');

        $this->assertDatabaseMissing('users', ['email' => 'nopass@punjiram.test']);
    }

    public function test_only_a_super_admin_manages_staff(): void
    {
        $member = $this->staff('content_reviewer');

        $this->actingAs($this->staff('data_entry'))->get(route('admin.staff.index'))->assertForbidden();
        $this->actingAs($this->staff('data_entry'))->put(route('admin.staff.password', $member), [
            'password' => 'harbour-indigo-4821', 'password_confirmation' => 'harbour-indigo-4821',
        ])->assertForbidden();
    }
}
