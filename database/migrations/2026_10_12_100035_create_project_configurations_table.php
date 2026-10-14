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
        Schema::create('project_configurations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('tower_id')->nullable()->constrained('project_towers');
            $table->enum('unit_type', ['apartment', 'penthouse', 'duplex', 'villa', 'row_house', 'bungalow', 'plot', 'office', 'shop', 'showroom', 'warehouse', 'other']);
            $table->decimal('bhk', 3, 1)->nullable(); // 2.5 BHK allowed; NULL for plots/commercial
            $table->string('label', 100); // '3 BHK Apartment'
            $table->decimal('carpet_sqft_min', 10, 2)->nullable();
            $table->decimal('carpet_sqft_max', 10, 2)->nullable();
            $table->decimal('builtup_sqft', 10, 2)->nullable();
            $table->decimal('super_builtup_sqft', 10, 2)->nullable();
            $table->integer('total_units')->nullable();
            $table->integer('available_units')->nullable();
            $table->decimal('price_min', 14, 2)->nullable();
            $table->decimal('price_max', 14, 2)->nullable();
            $table->decimal('price_per_sqft', 10, 2)->nullable();
            $table->boolean('price_on_request')->default(false);
            $table->foreignId('floor_plan_media_id')->nullable(); // FK to media (below)
            $table->enum('source_kind', SourceKind::values())->default('developer_document');
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->smallInteger('sort_order')->default(0);
            $table->timestampsTz();

            $table->index(['project_id'], 'project_configurations_project');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_configurations');
    }
};
