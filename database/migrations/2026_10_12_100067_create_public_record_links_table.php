<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('public_record_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('public_record_id')->constrained('public_records')->cascadeOnDelete();
            $table->morphs('linkable'); // developer | developer_entity | project | person
            $table->enum('relevance', ['primary', 'mentioned'])->default('primary');
            $table->timestampsTz();
            $table->unique(['public_record_id', 'linkable_type', 'linkable_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('public_record_links');
    }
};
