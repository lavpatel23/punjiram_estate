<?php

use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_awards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_id')->constrained('developers')->cascadeOnDelete();
            $table->foreignId('project_id')->nullable(); // FK added after projects
            $table->string('title', 255);
            $table->string('awarded_by', 200)->nullable();
            $table->smallInteger('award_year')->nullable();
            $table->text('source_url')->nullable();
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_awards');
    }
};
