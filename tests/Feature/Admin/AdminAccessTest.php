<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
    }

    public function test_guests_are_sent_to_login(): void
    {
        $this->get('/admin')->assertRedirect(route('login'));
    }

    public function test_buyers_are_forbidden(): void
    {
        $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
    }

    /** @return array<string, array{string}> */
    public static function staffRoles(): array
    {
        return array_combine(User::STAFF_ROLES, array_map(fn ($r) => [$r], User::STAFF_ROLES));
    }

    #[DataProvider('staffRoles')]
    public function test_every_staff_role_can_open_the_dashboard(string $role): void
    {
        $this->actingAs($this->staff($role))
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/dashboard')
                ->where('auth.user.isStaff', true)
                ->has('kpis')
                ->has('myQueue'));
    }

    public function test_permissions_are_shared_for_the_sidebar(): void
    {
        $this->actingAs($this->staff('lead_manager'))
            ->get('/admin')
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.roles', ['lead_manager'])
                ->where('auth.user.permissions', fn ($perms) => collect($perms)->sort()->values()->all() === ['admin.access', 'leads.manage']));
    }
}
