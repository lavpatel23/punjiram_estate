<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Fuzzy matching (scraper ↔ entity names, search) uses trigram indexes.
        Schema::ensureExtensionExists('pg_trgm');

        Schema::create('states', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->char('code', 2)->unique(); // 'GJ'
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('states');
    }
};
