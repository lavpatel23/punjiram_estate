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
        Schema::create('addresses', function (Blueprint $table) {
            $table->id();
            $table->morphs('addressable');
            $table->enum('address_type', ['registered', 'corporate', 'site', 'sales_office', 'branch', 'correspondence']);
            $table->string('line1', 255);
            $table->string('line2', 255)->nullable();
            $table->string('landmark', 150)->nullable();
            $table->foreignId('locality_id')->nullable()->constrained('localities');
            $table->foreignId('city_id')->nullable()->constrained('cities');
            $table->foreignId('district_id')->nullable()->constrained('districts');
            $table->foreignId('state_id')->nullable()->constrained('states');
            $table->string('pincode', 6)->nullable();
            $table->decimal('latitude', 9, 6)->nullable();
            $table->decimal('longitude', 9, 6)->nullable();
            $table->enum('source_kind', SourceKind::values())->default('developer_document');
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('addresses');
    }
};
