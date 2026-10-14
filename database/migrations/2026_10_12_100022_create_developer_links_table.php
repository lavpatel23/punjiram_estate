<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_id')->constrained('developers')->cascadeOnDelete();
            $table->enum('link_type', ['website', 'linkedin', 'facebook', 'instagram', 'youtube', 'x', 'other']);
            $table->text('url');
            $table->timestampsTz();
            $table->unique(['developer_id', 'link_type', 'url']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_links');
    }
};
