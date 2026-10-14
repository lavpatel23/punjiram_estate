<?php

use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_compliance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_entity_id')->constrained('developer_entities');
            $table->enum('compliance_type', ['gst_registration', 'gst_return_filing', 'mca_annual_filing', 'mca_status', 'rera_promoter_registration', 'pan', 'udyam', 'labour', 'environment', 'other']);
            $table->string('status', 40); // 'Active','Filed','Cancelled','Defaulted' as per source
            $table->string('reference_no', 100)->nullable();
            $table->string('period_label', 20)->nullable(); // 'FY2024-25'
            $table->timestampTz('checked_at');
            $table->date('valid_until')->nullable();
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('source_url')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->text('remarks')->nullable();
            $table->enum('verification_status', VerificationStatus::values())->default('source_available');
            $table->timestampsTz();

            $table->index(['developer_entity_id', 'compliance_type'], 'developer_compliance_entity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_compliance_records');
    }
};
