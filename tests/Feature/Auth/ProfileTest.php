<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Everyone who can sign in can change their own name, email and password. */
class ProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
    }

    public function test_a_buyer_can_open_their_account_page(): void
    {
        $buyer = User::factory()->create(['name' => 'Nita Shah']);

        $this->actingAs($buyer)->get(route('account.profile'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('account/profile')->where('profile.name', 'Nita Shah'));

        auth()->logout();
        $this->get(route('account.profile'))->assertRedirect(route('login'));
    }

    public function test_staff_reach_the_same_page(): void
    {
        $this->actingAs($this->staff('data_entry'))->get(route('account.profile'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('profile.role', 'data_entry'));
    }

    public function test_name_email_and_phone_are_saved(): void
    {
        $buyer = User::factory()->create(['email' => 'old@example.com']);

        $this->actingAs($buyer)->put(route('account.profile.update'), [
            'name' => 'New Name', 'email' => 'new@example.com', 'phone' => '+919876500001',
        ])->assertSessionHasNoErrors();

        $buyer->refresh();
        $this->assertSame('New Name', $buyer->name);
        $this->assertSame('new@example.com', $buyer->email);
        $this->assertNull($buyer->email_verified_at); // a new address has to be confirmed again
    }

    public function test_an_email_already_in_use_is_refused(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $buyer = User::factory()->create();

        $this->actingAs($buyer)->put(route('account.profile.update'), ['name' => 'X', 'email' => 'taken@example.com'])
            ->assertSessionHasErrors('email');
    }

    public function test_the_password_changes_only_with_the_current_one(): void
    {
        $buyer = User::factory()->create(['password' => Hash::make('old-password')]);

        $this->actingAs($buyer)->put(route('account.profile.password'), [
            'current_password' => 'wrong-password', 'password' => 'brand-new-pass', 'password_confirmation' => 'brand-new-pass',
        ])->assertSessionHasErrors('current_password');

        $this->actingAs($buyer)->put(route('account.profile.password'), [
            'current_password' => 'old-password', 'password' => 'short', 'password_confirmation' => 'short',
        ])->assertSessionHasErrors('password');

        $this->actingAs($buyer)->put(route('account.profile.password'), [
            'current_password' => 'old-password', 'password' => 'brand-new-pass', 'password_confirmation' => 'brand-new-pass',
        ])->assertSessionHasNoErrors()->assertSessionHas('success');

        $this->assertTrue(Hash::check('brand-new-pass', $buyer->fresh()->password));
        $this->assertDatabaseHas('audit_logs', ['action' => 'password_changed', 'auditable_id' => $buyer->id]);
    }

    public function test_the_new_password_has_to_be_repeated_correctly(): void
    {
        $buyer = User::factory()->create(['password' => Hash::make('old-password')]);

        $this->actingAs($buyer)->put(route('account.profile.password'), [
            'current_password' => 'old-password', 'password' => 'brand-new-pass', 'password_confirmation' => 'something-else',
        ])->assertSessionHasErrors('password');

        $this->assertTrue(Hash::check('old-password', $buyer->fresh()->password));
    }
}
