<?php

use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_complaints', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_authority_id')->constrained('rera_authorities');
            $table->string('complaint_no', 100);
            $table->foreignId('rera_registration_id')->nullable()->constrained('rera_registrations');
            $table->foreignId('project_id')->nullable()->constrained('projects');
            $table->foreignId('rera_promoter_id')->nullable()->constrained('rera_promoters');
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->date('filed_on')->nullable();
            $table->enum('complainant_type', ['allottee', 'association', 'promoter', 'agent', 'suo_motu', 'other'])->nullable();
            $table->enum('subject_category', ['delay_in_possession', 'refund', 'interest', 'quality', 'amenities', 'title', 'agreement_terms', 'registration', 'other'])->nullable();
            $table->text('summary')->nullable(); // neutral, factual, admin-written
            $table->string('status_raw', 80)->nullable();
            $table->enum('status', ['filed', 'under_review', 'hearing', 'order_issued', 'disposed', 'withdrawn', 'settled'])->default('filed');
            $table->date('disposed_on')->nullable();
            $table->text('source_url')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->enum('verification_status', VerificationStatus::values())->default('public_record');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->boolean('is_published')->default(false);
            $table->timestampsTz();
            $table->unique(['rera_authority_id', 'complaint_no']);

            $table->index(['developer_entity_id'], 'rera_complaints_entity');
            $table->index(['project_id'], 'rera_complaints_project');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_complaints');
    }
};
