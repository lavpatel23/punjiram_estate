<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Local only: one staff account per role (password: "password", the factory default)
 * plus a demo buyer, so role-based admin screens can be tried quickly.
 */
class DemoStaffSeeder extends Seeder
{
    public function run(): void
    {
        foreach (array_diff(User::STAFF_ROLES, ['super_admin']) as $role) {
            $email = str_replace('_', '.', $role).'@punjiram.test';

            if (! User::where('email', $email)->exists()) {
                User::factory()->staff($role)->create([
                    'name' => ucwords(str_replace('_', ' ', $role)),
                    'email' => $email,
                ]);
            }
        }

        if (! User::where('email', 'buyer@punjiram.test')->exists()) {
            User::factory()->create(['name' => 'Demo Buyer', 'email' => 'buyer@punjiram.test']);
        }
    }
}
