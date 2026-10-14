<?php

use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developers', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->string('slug', 160)->unique(); // /developers/abc-developers
            $table->string('brand_name', 200);
            $table->string('short_description', 300)->nullable();
            $table->text('about')->nullable();
            $table->smallInteger('founded_year')->nullable();
            $table->foreignId('hq_city_id')->nullable()->constrained('cities');
            $table->text('website')->nullable();
            $table->text('logo_path')->nullable();
            $table->text('cover_image_path')->nullable();
            $table->enum('market_tier', ['national', 'tier1_city', 'regional', 'local'])->nullable();
            $table->enum('onboarding_status', ['imported', 'invited', 'claimed', 'onboarding', 'active', 'suspended'])->default('imported'); // created from RERA scrape, developer not involved
            $table->timestampTz('claimed_at')->nullable();
            $table->foreignId('claimed_by')->nullable()->constrained('users');
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampTz('last_verified_at')->nullable();
            $table->enum('publish_state', PublishState::values())->default('draft');
            $table->timestampTz('published_at')->nullable();
            $table->foreignId('published_by')->nullable()->constrained('users');
            $table->boolean('is_featured')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->fullText(['brand_name', 'short_description'], 'developers_search')->language('simple');
            $table->rawIndex('brand_name gin_trgm_ops', 'developers_name_trgm')->algorithm('gin');
            $table->index(['publish_state'], 'developers_published');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developers');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   founded_year: CHECK (founded_year BETWEEN 1900 AND 2100)
};
