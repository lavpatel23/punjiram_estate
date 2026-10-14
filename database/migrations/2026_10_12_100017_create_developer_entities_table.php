<?php

use App\Enums\EntityKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_entities', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('developer_id')->nullable()->constrained('developers'); // NULL until admin maps promoter → brand
            $table->string('legal_name', 255);
            $table->string('normalized_name', 255); // lower, no 'pvt ltd/llp/&' → matching
            $table->enum('entity_kind', EntityKind::values());
            $table->date('date_of_incorporation')->nullable();
            $table->foreignId('registration_state_id')->nullable()->constrained('states');
            $table->string('cin', 21)->nullable(); // Public corporate identifiers
            $table->string('llpin', 8)->nullable();
            $table->string('fcrn', 20)->nullable();
            $table->string('fllpin', 20)->nullable();
            $table->string('gstin', 15)->nullable();
            $table->text('pan_encrypted')->nullable(); // PAN: store encrypted (Laravel 'encrypted' cast) + masked copy for display
            $table->string('pan_masked', 10)->nullable(); // 'AAI****0G'
            $table->string('mca_status', 40)->nullable(); // Status from registries
            $table->timestampTz('mca_last_checked_at')->nullable();
            $table->string('gst_status', 40)->nullable();
            $table->timestampTz('gst_last_checked_at')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 20)->nullable();
            $table->text('website')->nullable();
            $table->boolean('is_primary_entity')->default(false); // flagship entity of the brand
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampTz('verified_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->unique(['cin'], 'developer_entities_cin');
            $table->unique(['llpin'], 'developer_entities_llpin');
            $table->index(['gstin'], 'developer_entities_gstin');
            $table->index(['developer_id'], 'developer_entities_brand');
            $table->rawIndex('normalized_name gin_trgm_ops', 'developer_entities_name_trgm')->algorithm('gin');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_entities');
    }
};
