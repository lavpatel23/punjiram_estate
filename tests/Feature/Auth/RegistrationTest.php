<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return [
            'name' => 'Asha Patel',
            'email' => 'Asha@Example.com',
            'phone' => '+91 98765 43210',
            'password' => 'a-strong-password-123',
            'password_confirmation' => 'a-strong-password-123',
            'terms' => true,
            ...$overrides,
        ];
    }

    public function test_buyers_can_register(): void
    {
        $this->post('/register', $this->payload())->assertRedirect(route('account.dashboard'));

        $user = User::firstOrFail();
        $this->assertAuthenticatedAs($user);
        $this->assertSame('asha@example.com', $user->email);
        $this->assertSame('+919876543210', $user->phone);
        $this->assertSame('buyer', $user->user_type);
        $this->assertNotNull($user->public_id);
    }

    public function test_terms_must_be_accepted(): void
    {
        $this->post('/register', $this->payload(['terms' => false]))->assertSessionHasErrors('terms');
        $this->assertGuest();
    }

    public function test_email_must_be_unique_case_insensitively(): void
    {
        User::factory()->create(['email' => 'asha@example.com']);

        $this->post('/register', $this->payload())->assertSessionHasErrors('email');
    }
}
