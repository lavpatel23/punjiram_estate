<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('localities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained('cities');
            $table->foreignId('taluka_id')->nullable()->constrained('talukas');
            $table->foreignId('parent_id')->nullable()->constrained('localities'); // micro-market grouping ('SG Highway belt' > 'Science City')
            $table->string('name', 120);
            $table->string('slug', 140);
            $table->enum('locality_type', ['micro_market', 'locality', 'village', 'tp_scheme', 'other'])->default('locality');
            $table->jsonb('aliases')->default('[]'); // 'Sola', 'Science City Road' → helps scraper matching
            $table->string('pincode', 6)->nullable();
            $table->decimal('latitude', 9, 6)->nullable();
            $table->decimal('longitude', 9, 6)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->unique(['city_id', 'slug']);

            $table->rawIndex('name gin_trgm_ops', 'localities_name_trgm')->algorithm('gin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('localities');
    }
};
