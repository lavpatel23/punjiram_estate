<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_inventory', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('tower_name', 80)->nullable();
            $table->string('unit_type', 80)->nullable();
            $table->decimal('carpet_area_sqm', 10, 2)->nullable();
            $table->integer('total_units')->nullable();
            $table->integer('booked_units')->nullable();
            $table->integer('available_units')->nullable();
            $table->date('as_of_date');
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_inventory');
    }
};
