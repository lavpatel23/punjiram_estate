<?php

use App\Enums\ReviewState;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('legal_cases', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('court_id')->constrained('courts');
            $table->string('case_number', 120);
            $table->string('cnr_number', 20)->nullable()->unique(); // eCourts CNR
            $table->string('case_type', 80)->nullable(); // 'Consumer Complaint','Company Petition (IB)'…
            $table->string('title', 300)->nullable(); // 'X vs ABC Infra LLP' as listed
            $table->date('filed_on')->nullable();
            $table->enum('status', ['pending', 'disposed', 'dismissed', 'withdrawn', 'transferred', 'unknown'])->default('pending');
            $table->date('disposed_on')->nullable();
            $table->date('next_hearing_on')->nullable();
            $table->text('nature_summary')->nullable(); // neutral one-paragraph description
            $table->enum('source_kind', SourceKind::values())->default('court_record');
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('source_url')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->enum('verification_status', VerificationStatus::values())->default('public_record');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestampTz('reviewed_at')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestampsTz();
            $table->unique(['court_id', 'case_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('legal_cases');
    }
};
