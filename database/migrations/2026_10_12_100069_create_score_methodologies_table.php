<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('score_methodologies', function (Blueprint $table) {
            $table->id();
            $table->enum('subject', ['developer', 'project']);
            $table->string('version', 20);
            $table->string('name', 150);
            $table->text('description'); // public methodology text
            $table->boolean('is_active')->default(false);
            $table->timestampTz('published_at')->nullable();
            $table->timestampsTz();
            $table->unique(['subject', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('score_methodologies');
    }
};
