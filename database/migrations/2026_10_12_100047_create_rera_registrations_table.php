<?php

use App\Enums\ProjectStatus;
use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->nullable()->constrained('projects'); // one project may have several (phases)
            $table->boolean('is_primary')->nullable()->default(true); // TRUE or NULL (NULL = not current/primary/open); see unique index below
            $table->foreignId('rera_authority_id')->constrained('rera_authorities');
            $table->foreignId('rera_promoter_id')->nullable()->constrained('rera_promoters');
            $table->string('registration_number', 120); // 'PR/GJ/AHMEDABAD/...'
            $table->string('portal_project_ref', 100)->nullable();
            $table->string('project_name_on_portal', 255);
            $table->string('project_type_on_portal', 80)->nullable();
            $table->string('status_on_portal', 80)->nullable(); // raw
            $table->enum('normalized_status', ProjectStatus::values())->nullable();
            $table->date('registration_date')->nullable();
            $table->date('valid_until')->nullable();
            $table->date('proposed_start_date')->nullable();
            $table->date('original_completion_date')->nullable(); // first declared — never overwritten
            $table->date('revised_completion_date')->nullable(); // latest after extensions
            $table->date('actual_completion_date')->nullable(); // completion / OC date when available
            $table->smallInteger('extension_count')->default(0);
            $table->string('acknowledgement_no', 120)->nullable(); // portal acknowledgementNo
            $table->decimal('land_area_sqm', 14, 2)->nullable(); // portal projectLandArea (unit assumed sq m — confirm)
            $table->decimal('built_up_area_sqm', 14, 2)->nullable(); // portal totalCoveredArea
            $table->decimal('open_area_sqm', 14, 2)->nullable(); // portal totalOpenArea
            $table->decimal('carpet_area_sqm_min', 10, 2)->nullable(); // portal carpetAreaOfUnits.min (unit assumed sq m — confirm)
            $table->decimal('carpet_area_sqm_max', 10, 2)->nullable(); // portal carpetAreaOfUnits.max
            $table->string('configuration_text', 255)->nullable(); // portal aboutProperty e.g. '4 and 5 BHK'; admin maps to project_configurations
            $table->integer('total_units')->nullable(); // NULL when portal shows 0 (= not published, not zero units)
            $table->smallInteger('total_buildings')->nullable(); // portal totalTowersBlocks
            $table->string('plan_passing_authority', 200)->nullable();
            $table->date('plan_approved_on')->nullable(); // portal approvedDate
            $table->boolean('is_redevelopment')->nullable(); // portal redevelopmentProject
            $table->boolean('is_affordable_housing')->nullable(); // portal affordableHousing
            $table->jsonb('boundary_geojson')->nullable(); // [{"lat":..,"lng":..}, …] polygon from portal location.boundary
            $table->smallInteger('qpr_required_count')->nullable(); // portal compliance summary (quarterly)
            $table->smallInteger('qpr_complied_count')->nullable();
            $table->smallInteger('qpr_defaulted_count')->nullable();
            $table->smallInteger('annual_required_count')->nullable(); // portal compliance summary (annual)
            $table->smallInteger('annual_complied_count')->nullable();
            $table->smallInteger('annual_defaulted_count')->nullable();
            $table->boolean('pe_compliance_verified')->nullable(); // portal peCompliance.verified
            $table->text('address_on_portal')->nullable();
            $table->foreignId('district_id')->nullable()->constrained('districts');
            $table->foreignId('taluka_id')->nullable()->constrained('talukas');
            $table->string('pincode', 6)->nullable();
            $table->text('source_url'); // official portal project page; the ONLY portal link we keep
            $table->foreignId('latest_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampTz('first_fetched_at')->nullable();
            $table->timestampTz('last_fetched_at')->nullable();
            $table->timestampTz('last_changed_at')->nullable();
            $table->enum('fetch_status', ['ok', 'not_found', 'error', 'stale'])->default('ok');
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->enum('review_state', ReviewState::values())->default('pending_review');
            $table->foreignId('verified_by')->nullable()->constrained('users');
            $table->timestampTz('last_verified_at')->nullable();
            $table->timestampsTz();
            $table->unique(['rera_authority_id', 'registration_number']);

            $table->unique(['project_id', 'is_primary'], 'rera_registrations_one_primary');
            $table->index(['rera_promoter_id'], 'rera_registrations_promoter');
            $table->rawIndex('registration_number gin_trgm_ops', 'rera_registrations_number_trgm')->algorithm('gin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_registrations');
    }
};
