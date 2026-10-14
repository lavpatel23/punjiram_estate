<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('punjiram.seed_admin.email');

        if (User::where('email', $email)->exists()) {
            return;
        }

        $password = config('punjiram.seed_admin.password');
        $generated = blank($password);

        if ($generated) {
            $password = Str::password(20);
        }

        $user = User::create([
            'name' => 'PUNJIRAM Admin',
            'email' => $email,
            'password' => $password,
            'user_type' => 'admin',
            'status' => 'active',
        ]);
        $user->forceFill(['email_verified_at' => now()])->save();
        $user->assignRole('super_admin');

        if ($generated) {
            $this->command?->warn("Super admin {$email} created with a generated password (shown once): {$password}");
        }
    }
}
