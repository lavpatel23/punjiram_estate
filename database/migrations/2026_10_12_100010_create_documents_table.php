<?php

use App\Enums\AccessLevel;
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
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->morphs('documentable');
            $table->foreignId('document_type_id')->constrained('document_types');
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->string('disk', 30)->default('s3_private');
            $table->text('path')->nullable(); // NULL when only linked to portal
            $table->text('external_url')->nullable(); // non-RERA external link only (RERA file links are banned, see CHECK)
            $table->string('original_filename', 255)->nullable();
            $table->string('mime_type', 100)->nullable();
            $table->bigInteger('size_bytes')->nullable();
            $table->char('sha256', 64)->nullable();
            $table->integer('page_count')->nullable();
            $table->integer('version_no')->default(1);
            $table->foreignId('previous_version_id')->nullable()->constrained('documents');
            $table->enum('access_level', AccessLevel::values())->default('public');
            $table->enum('source_kind', SourceKind::valuesExcept(SourceKind::ReraPortal));
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('source_url')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->string('issued_by', 200)->nullable(); // 'AUDA', 'AMC Fire Dept', 'GujRERA'
            $table->string('reference_no', 100)->nullable();
            $table->date('issued_on')->nullable();
            $table->date('valid_from')->nullable();
            $table->date('expires_at')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users');
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestampTz('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['expires_at'], 'documents_expiry');
            $table->index(['review_state'], 'documents_review');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (path IS NOT NULL OR external_url IS NOT NULL)
    //   CHECK (source_kind <> 'rera_portal')
};
