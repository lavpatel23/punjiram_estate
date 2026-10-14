<?php

use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->string('slug', 180)->unique(); // /projects/abc-heights
            $table->string('name', 200);
            $table->string('normalized_name', 200);
            $table->string('tagline', 255)->nullable();
            $table->text('description')->nullable();
            $table->foreignId('developer_id')->nullable()->constrained('developers'); // brand (required before publish)
            $table->foreignId('promoter_entity_id')->nullable()->constrained('developer_entities'); // legal promoter on RERA
            $table->enum('project_type', ['residential', 'commercial', 'mixed_use', 'plotted', 'villa', 'township', 'industrial', 'other']);
            $table->enum('status', ProjectStatus::values())->default('upcoming');
            $table->foreignId('city_id')->constrained('cities'); // Location
            $table->foreignId('locality_id')->nullable()->constrained('localities');
            $table->string('address_line', 255)->nullable();
            $table->string('pincode', 6)->nullable();
            $table->decimal('latitude', 9, 6)->nullable();
            $table->decimal('longitude', 9, 6)->nullable();
            $table->decimal('land_area_sqm', 14, 2)->nullable(); // Size
            $table->smallInteger('total_towers')->nullable();
            $table->smallInteger('max_floors')->nullable();
            $table->integer('total_units')->nullable();
            $table->decimal('open_space_pct', 5, 2)->nullable();
            $table->date('launch_date')->nullable(); // Dates (developer-marketed; authoritative dates live in rera_registrations)
            $table->date('marketed_possession_date')->nullable();
            $table->jsonb('bhk_options')->default('[]'); // Denormalized search fields (maintained from project_configurations)
            $table->jsonb('unit_types')->default('[]'); // ["apartment","penthouse"]
            $table->decimal('price_min', 14, 2)->nullable();
            $table->decimal('price_max', 14, 2)->nullable();
            $table->decimal('price_per_sqft_min', 10, 2)->nullable();
            $table->decimal('price_per_sqft_max', 10, 2)->nullable();
            $table->boolean('price_on_request')->default(false);
            $table->timestampTz('price_updated_at')->nullable();
            $table->decimal('carpet_sqft_min', 10, 2)->nullable();
            $table->decimal('carpet_sqft_max', 10, 2)->nullable();
            $table->enum('data_origin', ['rera_import', 'developer_submitted', 'admin_created'])->default('rera_import'); // Workflow
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampTz('last_verified_at')->nullable();
            $table->enum('publish_state', PublishState::values())->default('draft');
            $table->timestampTz('published_at')->nullable();
            $table->foreignId('published_by')->nullable()->constrained('users');
            $table->boolean('is_featured')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['city_id', 'locality_id', 'status'], 'projects_listing');
            $table->index(['developer_id'], 'projects_developer');
            $table->index(['promoter_entity_id'], 'projects_promoter');
            $table->index(['price_min'], 'projects_price');
            $table->index(['bhk_options'], 'projects_bhk')->algorithm('gin');
            $table->fullText(['name', 'tagline', 'address_line'], 'projects_search')->language('simple');
            $table->rawIndex('normalized_name gin_trgm_ops', 'projects_name_trgm')->algorithm('gin');
        });

        Schema::table('developer_awards', function (Blueprint $table) {
            $table->foreign('project_id')->references('id')->on('projects');
        });
    }

    public function down(): void
    {
        Schema::table('developer_awards', function (Blueprint $table) {
            $table->dropForeign(['project_id']);
        });

        Schema::dropIfExists('projects');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (publish_state <> 'published' OR developer_id IS NOT NULL)
};
