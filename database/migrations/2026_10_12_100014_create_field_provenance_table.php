<?php

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('field_provenance', function (Blueprint $table) {
            $table->id();
            $table->morphs('subject');
            $table->string('field_name', 80);
            $table->text('value_text')->nullable(); // value at time of recording
            $table->enum('source_kind', SourceKind::values());
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->text('source_url')->nullable();
            $table->enum('verification_status', VerificationStatus::values());
            $table->foreignId('verified_by')->nullable()->constrained('users');
            $table->timestampTz('verified_at')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_current')->nullable()->default(true); // TRUE or NULL (NULL = not current/primary/open); see unique index below
            $table->timestampsTz();

            $table->unique(['subject_type', 'subject_id', 'field_name', 'is_current'], 'field_provenance_current');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('field_provenance');
    }
};
