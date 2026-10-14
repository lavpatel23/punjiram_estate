<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Landing table for the GujRERA scraper's SQL dumps (`INSERT INTO gujrera_projects … ON CONFLICT (project_id)`).
 * Raw, unsanitized portal data: never read by the website. `rera:import-staging` moves each row
 * through the normal importer (sanitize → review queue) and records what it imported.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gujrera_projects', function (Blueprint $table) {
            // Columns written by the scraper (keep names identical so its dumps load as-is).
            $table->id();
            $table->bigInteger('project_id')->unique(); // GujRERA projRegId: the dedupe key
            $table->text('project_name')->nullable();
            $table->text('registration_no')->nullable();
            $table->text('acknowledgement_no')->nullable();
            $table->text('district')->nullable();
            $table->text('taluka')->nullable();
            $table->text('project_type')->nullable();
            $table->text('project_status')->nullable();
            $table->text('promoter_name')->nullable();
            $table->bigInteger('promoter_id')->nullable();
            $table->text('promoter_type')->nullable();
            $table->integer('total_units')->nullable();
            $table->integer('available_units')->nullable();
            $table->text('source_url')->nullable();
            $table->jsonb('scrapped_data');
            $table->timestampTz('created_at')->useCurrent();
            $table->timestampTz('updated_at')->useCurrent();
            $table->timestampTz('scraped_at')->useCurrent();

            // Ours: what the importer last did with the row. A changed scrapped_data hash means "import again".
            $table->string('imported_hash', 32)->nullable(); // md5(scrapped_data::text) at import time
            $table->timestampTz('imported_at')->nullable();
            $table->text('import_error')->nullable();

            $table->index(['district']);
            $table->index(['promoter_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gujrera_projects');
    }
};
