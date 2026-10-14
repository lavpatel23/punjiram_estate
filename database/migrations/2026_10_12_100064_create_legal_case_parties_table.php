<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('legal_case_parties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('legal_case_id')->constrained('legal_cases')->cascadeOnDelete();
            $table->enum('party_role', ['petitioner', 'respondent', 'complainant', 'opposite_party', 'appellant', 'applicant', 'other']);
            $table->string('party_name_display', 255); // individuals shown as category if not public figures
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->foreignId('person_id')->nullable()->constrained('people');
            $table->foreignId('project_id')->nullable()->constrained('projects');
            $table->timestampsTz();

            $table->index(['developer_entity_id'], 'legal_case_parties_entity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('legal_case_parties');
    }
};
