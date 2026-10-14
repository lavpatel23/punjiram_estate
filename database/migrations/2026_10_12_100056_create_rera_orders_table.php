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
        Schema::create('rera_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_authority_id')->constrained('rera_authorities');
            $table->string('order_no', 100)->nullable();
            $table->foreignId('rera_complaint_id')->nullable()->constrained('rera_complaints');
            $table->foreignId('rera_registration_id')->nullable()->constrained('rera_registrations');
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->date('order_date');
            $table->enum('order_type', ['interim', 'final', 'penalty', 'refund', 'interest', 'extension', 'revocation', 'suo_motu', 'appellate', 'other']);
            $table->string('issued_by', 150)->nullable(); // Authority / Adjudicating Officer / Appellate Tribunal
            $table->enum('outcome', ['in_favour_complainant', 'in_favour_respondent', 'partly_allowed', 'dismissed', 'settled', 'directions_issued', 'other'])->nullable();
            $table->decimal('penalty_amount', 16, 2)->nullable();
            $table->text('summary')->nullable(); // neutral, factual
            $table->enum('compliance_status', ['unknown', 'complied', 'partly_complied', 'not_complied', 'under_execution', 'appealed', 'stayed'])->default('unknown');
            $table->string('appeal_reference', 120)->nullable();
            $table->text('source_url')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->enum('verification_status', VerificationStatus::values())->default('public_record');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->boolean('is_published')->default(false);
            $table->timestampsTz();

            $table->index(['developer_entity_id'], 'rera_orders_entity');
            $table->index(['rera_registration_id'], 'rera_orders_reg');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_orders');
    }
};
