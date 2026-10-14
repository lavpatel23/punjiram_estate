<?php

use App\Enums\SourceKind;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_professionals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('professional_id')->constrained('professionals');
            $table->enum('role', ['architect', 'structural_engineer', 'contractor', 'chartered_accountant', 'agent', 'other']);
            $table->enum('source_kind', SourceKind::values())->default('rera_portal');
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['project_id', 'professional_id', 'role']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_professionals');
    }
};
