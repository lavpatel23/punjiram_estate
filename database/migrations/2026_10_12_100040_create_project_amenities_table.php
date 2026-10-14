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
        Schema::create('project_amenities', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('amenity_id')->constrained('amenities');
            $table->enum('status', ['planned', 'under_construction', 'available'])->default('planned');
            $table->string('details', 255)->nullable();
            $table->enum('source_kind', SourceKind::values())->default('developer_document');
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->timestampsTz();
            $table->primary(['project_id', 'amenity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_amenities');
    }
};
