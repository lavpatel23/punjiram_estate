<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_authorities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('state_id')->unique()->constrained('states');
            $table->string('name', 200); // 'Gujarat Real Estate Regulatory Authority'
            $table->string('short_name', 30); // 'GujRERA'
            $table->text('portal_url');
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('registration_no_pattern')->nullable(); // regex for validation of input on /rera search
            $table->boolean('is_integrated')->default(false);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_authorities');
    }
};
