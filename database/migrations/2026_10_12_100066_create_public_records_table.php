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
        Schema::create('public_records', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->enum('record_type', ['news', 'public_notice', 'government_notification', 'regulatory_action', 'auction_notice', 'press_release', 'rera_notice', 'court_reference', 'other']);
            $table->string('title', 300);
            $table->text('summary'); // admin-written, neutral, no copied article text
            $table->string('source_name', 150);
            $table->text('source_url');
            $table->date('published_on')->nullable();
            $table->string('language', 5)->default('en'); // 'gu','hi','en'
            $table->text('archived_copy_path')->nullable(); // internal evidence copy
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->enum('verification_status', VerificationStatus::values())->default('public_record');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestampTz('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->unique(['source_url']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('public_records');
    }
};
