<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Facts that tie legal entities (SPVs) to one builder even when the promoter names differ:
 * website domain, company email domain, phone, RERA "developer group" name, office, shared people.
 * Written on every import; read by BrandSuggester. Never shown publicly.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_entity_signals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_entity_id')->constrained('developer_entities')->cascadeOnDelete();
            $table->string('signal', 30); // App\Domain\Developers\BrandSignals::WEIGHTS keys
            $table->string('value', 200);
            $table->timestampsTz();
            $table->unique(['developer_entity_id', 'signal', 'value']);
            $table->index(['signal', 'value']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_entity_signals');
    }
};
