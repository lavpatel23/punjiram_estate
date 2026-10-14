<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->unique()->constrained('leads')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects');
            $table->date('requested_date');
            $table->enum('requested_slot', ['morning', 'afternoon', 'evening']);
            $table->timestampTz('confirmed_for')->nullable();
            $table->smallInteger('visitors_count')->default(1);
            $table->boolean('pickup_required')->default(false);
            $table->enum('status', ['requested', 'confirmed', 'rescheduled', 'completed', 'cancelled', 'no_show'])->default('requested');
            $table->string('cancel_reason', 255)->nullable();
            $table->foreignId('confirmed_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_visits');
    }
};
