<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('score_criteria', function (Blueprint $table) {
            $table->id();
            $table->foreignId('methodology_id')->constrained('score_methodologies')->cascadeOnDelete();
            $table->string('code', 60); // 'rera_registered','on_time_delivery_ratio','docs_completeness'
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->decimal('weight', 5, 2);
            $table->decimal('max_points', 6, 2);
            $table->smallInteger('sort_order')->default(0);
            $table->unique(['methodology_id', 'code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('score_criteria');
    }
};
