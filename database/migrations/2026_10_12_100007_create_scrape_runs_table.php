<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scrape_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('data_source_id')->constrained('data_sources');
            $table->enum('run_type', ['full', 'incremental', 'single', 'backfill', 'manual']);
            $table->jsonb('scope')->nullable(); // {"district":"Ahmedabad"} | {"registration_number":"PR/GJ/..."}
            $table->enum('status', ['queued', 'running', 'succeeded', 'partial', 'failed', 'cancelled'])->default('queued');
            $table->foreignId('triggered_by')->nullable()->constrained('users'); // NULL = scheduler
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('finished_at')->nullable();
            $table->integer('items_found')->default(0);
            $table->integer('items_new')->default(0);
            $table->integer('items_changed')->default(0);
            $table->integer('items_failed')->default(0);
            $table->text('error_log')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scrape_runs');
    }
};
