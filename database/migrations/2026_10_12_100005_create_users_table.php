<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->string('name', 150);
            $table->string('email')->nullable()->unique();
            $table->string('phone', 15)->nullable()->unique(); // E.164 (+9198xxxxxxxx)
            $table->string('password', 255)->nullable();
            $table->enum('user_type', ['buyer', 'developer', 'admin', 'system'])->default('buyer');
            $table->enum('status', ['active', 'suspended', 'deleted'])->default('active');
            $table->timestampTz('email_verified_at')->nullable();
            $table->timestampTz('phone_verified_at')->nullable();
            $table->timestampTz('last_login_at')->nullable();
            $table->string('remember_token', 100)->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (email IS NOT NULL OR phone IS NOT NULL)
};
