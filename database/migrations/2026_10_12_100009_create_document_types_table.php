<?php

use App\Enums\AccessLevel;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('document_types', function (Blueprint $table) {
            $table->id();
            $table->string('code', 60)->unique();
            $table->string('name', 150);
            $table->enum('applies_to', ['developer', 'project', 'person', 'any']);
            $table->enum('category', ['entity', 'authorisation', 'rera', 'title', 'approval', 'plan', 'construction', 'commercial', 'financial', 'legal', 'marketing', 'other']);
            $table->enum('default_access_level', AccessLevel::values())->default('public');
            $table->boolean('required_for_onboarding')->default(false);
            $table->boolean('has_expiry')->default(false);
            $table->smallInteger('sort_order')->default(0);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_types');
    }
};
