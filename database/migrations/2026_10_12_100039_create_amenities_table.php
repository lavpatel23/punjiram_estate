<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('amenities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->enum('category', ['lifestyle', 'sports', 'kids', 'wellness', 'security', 'infrastructure', 'convenience', 'green', 'other']);
            $table->string('icon', 60)->nullable();
            $table->string('portal_label', 100)->nullable()->unique(); // GujRERA commonAmenities label, used to map scraped amenities
            $table->smallInteger('sort_order')->default(0);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('amenities');
    }
};
