<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->enum('court_type', ['supreme_court', 'high_court', 'district_court', 'civil_court', 'nclt', 'nclat', 'consumer_national', 'consumer_state', 'consumer_district', 'rera_appellate_tribunal', 'other']);
            $table->foreignId('state_id')->nullable()->constrained('states');
            $table->foreignId('city_id')->nullable()->constrained('cities');
            $table->timestampsTz();
            $table->unique(['name', 'court_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courts');
    }
};
