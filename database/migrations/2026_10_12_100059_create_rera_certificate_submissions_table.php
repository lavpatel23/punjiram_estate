<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_certificate_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('application_type', 40); // portal 'Project Registration', 'Q-1', 'Q-E' (meaning to confirm)
            $table->date('submitted_on')->nullable();
            $table->boolean('has_architect_cert')->default(false);
            $table->boolean('has_engineer_cert')->default(false);
            $table->boolean('has_ca_cert')->default(false);
            $table->boolean('has_form8')->default(false);
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'application_type', 'submitted_on'])->nullsNotDistinct();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_certificate_submissions');
    }
};
