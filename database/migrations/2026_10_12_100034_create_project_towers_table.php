<?php

use App\Enums\ProjectStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_towers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('name', 80); // 'Tower A', 'Block B'
            $table->smallInteger('floors_above_ground')->nullable();
            $table->smallInteger('basements')->nullable();
            $table->integer('total_units')->nullable();
            $table->enum('status', ProjectStatus::values())->nullable();
            $table->date('expected_completion')->nullable();
            $table->smallInteger('sort_order')->default(0);
            $table->timestampsTz();
            $table->unique(['project_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_towers');
    }
};
