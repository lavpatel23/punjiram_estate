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
        Schema::create('project_price_components', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->enum('component', ['base_price', 'plc', 'floor_rise', 'parking', 'club_membership', 'maintenance_deposit', 'advance_maintenance', 'development_charges', 'legal_charges', 'gst', 'stamp_duty', 'registration', 'other']);
            $table->enum('calc_type', ['fixed', 'per_sqft', 'percentage']);
            $table->decimal('amount', 14, 2);
            $table->boolean('is_included_in_price')->default(false);
            $table->string('notes', 255)->nullable();
            $table->enum('source_kind', SourceKind::values())->default('developer_document');
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_price_components');
    }
};
