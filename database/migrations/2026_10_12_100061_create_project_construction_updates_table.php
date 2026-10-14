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
        Schema::create('project_construction_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('tower_id')->nullable()->constrained('project_towers');
            $table->enum('milestone', ['site_preparation', 'excavation', 'foundation', 'structure', 'brickwork', 'plumbing_electrical', 'finishing', 'external_development', 'handover']);
            $table->enum('status', ['not_started', 'in_progress', 'completed', 'delayed']);
            $table->date('as_of_date');
            $table->decimal('progress_pct', 5, 2)->nullable();
            $table->text('description')->nullable();
            $table->enum('source_kind', SourceKind::values());
            $table->foreignId('rera_qpr_id')->nullable()->constrained('rera_quarterly_reports');
            $table->foreignId('document_id')->nullable()->constrained('documents'); // developer-uploaded engineer certificate only (never a GujRERA file)
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->timestampsTz();

            $table->index(['project_id', 'as_of_date'], 'construction_updates_project');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_construction_updates');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (progress_pct IS NULL OR rera_qpr_id IS NOT NULL OR document_id IS NOT NULL)
};
