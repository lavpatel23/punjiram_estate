<?php

namespace Tests;

use App\Models\User;
use Database\Seeders\DemoContentSeeder;
use Database\Seeders\ReferenceDataSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Storage;

abstract class TestCase extends BaseTestCase
{
    /** Reference data + roles, which most feature tests rely on. */
    protected function seedBasics(): void
    {
        $this->seed([ReferenceDataSeeder::class, RolesAndPermissionsSeeder::class]);
    }

    /** Reference data + the two demo projects published through the real admin services. */
    protected function seedPublishedDemo(): void
    {
        Storage::fake('public');
        $this->seedBasics();
        $this->staff('super_admin');
        $this->seed(DemoContentSeeder::class);
        auth()->logout();
    }

    protected function staff(string $role): User
    {
        return User::factory()->staff($role)->create();
    }
}
