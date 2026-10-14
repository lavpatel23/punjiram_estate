<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('state_id')->constrained('states');
            $table->foreignId('district_id')->nullable()->constrained('districts');
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->smallInteger('tier')->nullable();
            $table->decimal('latitude', 9, 6)->nullable();
            $table->decimal('longitude', 9, 6)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cities');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   tier: CHECK (tier IN (1,2,3))
};
