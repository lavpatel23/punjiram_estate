<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('tower_name', 80)->default('');
            $table->string('floor_no', 10)->nullable();
            $table->string('unit_no', 30);
            $table->string('unit_type', 80)->nullable();
            $table->decimal('carpet_area_sqm', 10, 2)->nullable();
            $table->decimal('balcony_area_sqm', 10, 2)->nullable();
            $table->string('parking_info', 120)->nullable();
            $table->enum('booking_status', ['available', 'booked', 'sold', 'blocked', 'unknown'])->default('unknown');
            $table->date('as_of_date');
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'tower_name', 'unit_no']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_units');
    }
};
