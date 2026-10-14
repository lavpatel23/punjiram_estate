<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scores', function (Blueprint $table) {
            $table->id();
            $table->morphs('subject'); // developer | project
            $table->foreignId('methodology_id')->constrained('score_methodologies');
            $table->decimal('total_score', 6, 2);
            $table->decimal('data_coverage_pct', 5, 2)->nullable(); // how much input data was available
            $table->timestampTz('computed_at')->useCurrent();
            $table->boolean('is_current')->nullable()->default(true); // TRUE or NULL (NULL = not current/primary/open); see unique index below
            $table->boolean('is_published')->default(false);

            $table->unique(['subject_type', 'subject_id', 'methodology_id', 'is_current'], 'scores_current');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scores');
    }
};
