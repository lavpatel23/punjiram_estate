<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('score_components', function (Blueprint $table) {
            $table->id();
            $table->foreignId('score_id')->constrained('scores')->cascadeOnDelete();
            $table->foreignId('criterion_id')->constrained('score_criteria');
            $table->text('raw_value')->nullable();
            $table->decimal('points', 6, 2);
            $table->text('explanation')->nullable();
            $table->jsonb('evidence')->nullable(); // ids of rera_registrations / documents used
            $table->unique(['score_id', 'criterion_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('score_components');
    }
};
