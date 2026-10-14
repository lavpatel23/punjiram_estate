<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('professionals', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('normalized_name', 200);
            $table->enum('professional_type', ['architect', 'structural_engineer', 'civil_engineer', 'mep_engineer', 'contractor', 'chartered_accountant', 'legal_advisor', 'project_manager', 'other']);
            $table->string('firm_name', 200)->nullable();
            $table->string('registration_no', 80)->nullable(); // COA no., ICAI no. …
            $table->foreignId('city_id')->nullable()->constrained('cities');
            $table->timestampsTz();

            $table->rawIndex('normalized_name gin_trgm_ops', 'professionals_name_trgm')->algorithm('gin');
            $table->unique(['professional_type', 'registration_no'], 'professionals_type_regno');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('professionals');
    }
};
