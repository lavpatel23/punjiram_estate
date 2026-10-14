<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_verification_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_id')->constrained('developers')->cascadeOnDelete();
            $table->foreignId('entity_id')->nullable()->constrained('developer_entities');
            $table->enum('check_type', ['developer_identity', 'rera_promoter_identity', 'project_registrations', 'entity_information', 'key_people', 'office_address', 'contact_details', 'documents']);
            $table->enum('status', ['pending', 'verified', 'partially_verified', 'failed', 'not_applicable', 'expired'])->default('pending');
            $table->foreignId('evidence_document_id')->nullable()->constrained('documents');
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('source_url')->nullable();
            $table->foreignId('checked_by')->nullable()->constrained('users');
            $table->timestampTz('checked_at')->nullable();
            $table->date('valid_until')->nullable(); // re-verify after this
            $table->text('notes')->nullable();
            $table->timestampsTz();
            $table->unique(['developer_id', 'entity_id', 'check_type'])->nullsNotDistinct();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_verification_checks');
    }
};
