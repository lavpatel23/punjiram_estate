<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('application_no', 100);
            $table->enum('application_type', ['registration', 'extension', 'alteration', 'modification', 'correction', 'transfer', 'deregistration', 'other']);
            $table->date('applied_on')->nullable();
            $table->string('status_raw', 80)->nullable();
            $table->enum('status', ['pending', 'under_scrutiny', 'approved', 'rejected', 'withdrawn'])->default('pending');
            $table->date('decision_date')->nullable();
            $table->date('extended_until')->nullable(); // for extension approvals
            $table->text('decision_summary')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'application_type', 'application_no']); // GujRERA reuses the number for Registration and Extension
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_applications');
    }
};
