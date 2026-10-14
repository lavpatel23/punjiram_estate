<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_related_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete(); // page where it was listed
            $table->string('portal_project_ref', 100); // portal projectId
            $table->string('project_name_on_portal', 255);
            $table->string('project_type_on_portal', 80)->nullable();
            $table->string('status_on_portal', 80)->nullable(); // 'New', 'Ongoing' …
            $table->string('registration_no', 120)->nullable(); // NULL until registered on portal
            $table->foreignId('linked_project_id')->nullable()->constrained('projects'); // set when admin creates/links the project
            $table->text('source_url')->nullable();
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'portal_project_ref']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_related_projects');
    }
};
