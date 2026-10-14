<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_field_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('field_name', 80);
            $table->text('old_value')->nullable();
            $table->text('new_value')->nullable();
            $table->foreignId('from_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->foreignId('to_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->boolean('is_significant')->default(false); // dates, status, promoter, units
            $table->timestampTz('detected_at')->useCurrent();
            $table->foreignId('acknowledged_by')->nullable()->constrained('users');
            $table->timestampTz('acknowledged_at')->nullable();

            $table->index(['rera_registration_id', 'detected_at'], 'rera_field_changes_reg');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_field_changes');
    }
};
