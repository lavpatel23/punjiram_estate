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
        Schema::create('people', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->string('slug', 160)->unique();
            $table->string('full_name', 200);
            $table->string('normalized_name', 200);
            $table->text('photo_path')->nullable();
            $table->enum('photo_source_kind', SourceKind::values())->nullable(); // photos must come from developer / licensed source
            $table->string('bio_short', 500)->nullable(); // factual only
            $table->string('din', 8)->nullable()->unique(); // Director Identification Number (public on MCA)
            $table->text('linkedin_url')->nullable();
            $table->boolean('is_public_profile')->default(true);
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->rawIndex('normalized_name gin_trgm_ops', 'people_name_trgm')->algorithm('gin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('people');
    }
};
