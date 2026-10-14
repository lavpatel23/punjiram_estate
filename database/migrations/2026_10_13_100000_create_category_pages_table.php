<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Admin-written copy for an SEO category URL (requirements §2 "Category pages").
 * A row overrides the heading / intro / meta that CategoryResolver generates;
 * the URL itself keeps being resolved by CategoryResolver, never by this table.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('category_pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained('cities')->cascadeOnDelete();
            $table->string('slug', 180)->default(''); // '' is the city page itself (/ahmedabad)
            $table->string('heading', 200)->nullable(); // H1
            $table->string('meta_title', 200)->nullable(); // <title>, falls back to the heading
            $table->string('meta_description', 300)->nullable();
            $table->text('intro')->nullable();
            $table->boolean('is_indexed')->default(true); // false adds <meta name="robots" content="noindex">
            $table->boolean('is_published')->default(false); // drafts keep the generated copy live
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['city_id', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('category_pages');
    }
};
