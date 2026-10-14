<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_annual_compliance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->char('fiscal_year', 7);
            $table->string('report_type', 30); // 'annual_audit_report','ca_certificate','engineer_certificate' …
            $table->date('due_date')->nullable();
            $table->date('filed_on')->nullable();
            $table->enum('status', ['filed', 'filed_late', 'not_filed', 'pending', 'exempt'])->default('pending');
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'fiscal_year', 'report_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_annual_compliance');
    }
};
