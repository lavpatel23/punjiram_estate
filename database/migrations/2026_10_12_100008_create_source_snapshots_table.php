<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('source_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('data_source_id')->constrained('data_sources');
            $table->foreignId('scrape_run_id')->nullable()->constrained('scrape_runs');
            $table->string('entity_hint', 40)->nullable(); // 'rera_project','rera_promoter','court_case','news_article'
            $table->string('external_ref', 200)->nullable(); // portal's internal id / registration no
            $table->text('source_url');
            $table->smallInteger('http_status')->nullable();
            $table->char('content_hash', 64); // sha256 of normalized payload → skip unchanged
            $table->jsonb('payload')->nullable(); // fields exactly as extracted
            $table->string('raw_file_disk', 30)->nullable();
            $table->text('raw_file_path')->nullable(); // archived HTML/PDF = evidence if portal changes
            $table->string('parser_version', 20)->nullable();
            $table->timestampTz('fetched_at')->useCurrent();
            $table->timestampTz('created_at')->useCurrent();

            $table->unique(['data_source_id', 'external_ref', 'content_hash'], 'source_snapshots_dedupe');
            $table->index(['data_source_id', 'external_ref', 'fetched_at'], 'source_snapshots_lookup');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('source_snapshots');
    }
};
