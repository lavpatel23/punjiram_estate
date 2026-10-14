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
        Schema::create('project_land_parcels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('survey_no', 60)->nullable();
            $table->string('block_no', 60)->nullable();
            $table->string('plot_no', 60)->nullable();
            $table->string('tp_scheme_no', 60)->nullable();
            $table->string('final_plot_no', 60)->nullable();
            $table->string('village', 120)->nullable();
            $table->foreignId('taluka_id')->nullable()->constrained('talukas');
            $table->foreignId('district_id')->nullable()->constrained('districts');
            $table->decimal('area_sqm', 14, 2)->nullable();
            $table->enum('source_kind', SourceKind::values())->default('rera_portal');
            $table->enum('verification_status', VerificationStatus::values())->default('source_available');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_land_parcels');
    }
};
