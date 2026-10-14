<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('review_queue', function (Blueprint $table) {
            $table->id();
            $table->enum('queue', ['developer_claim', 'developer_profile', 'entity_match', 'rera_import', 'rera_change', 'project_content', 'project_submission', 'document', 'public_record', 'legal_case', 'record_response', 'duplicate']);
            $table->morphs('reviewable');
            $table->smallInteger('priority')->default(3);
            $table->enum('status', ['open', 'in_progress', 'needs_info', 'approved', 'rejected', 'closed'])->default('open');
            $table->boolean('is_open')->nullable()->default(true); // TRUE while open/in_progress/needs_info, NULL once closed — see unique index below
            $table->foreignId('assigned_to')->nullable()->constrained('users');
            $table->timestampTz('due_at')->nullable();
            $table->timestampTz('closed_at')->nullable();
            $table->foreignId('closed_by')->nullable()->constrained('users');
            $table->text('decision_reason')->nullable(); // mandatory on reject (enforce in app)
            $table->jsonb('meta')->nullable();
            $table->timestampsTz();

            $table->index(['queue', 'priority', 'created_at'], 'review_queue_open');
            $table->unique(['queue', 'reviewable_type', 'reviewable_id', 'is_open'], 'review_queue_one_open');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('review_queue');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   priority: CHECK (priority BETWEEN 1 AND 5)
};
