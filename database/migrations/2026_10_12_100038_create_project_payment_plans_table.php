<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_payment_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('name', 120);
            $table->enum('plan_type', ['construction_linked', 'time_linked', 'down_payment', 'subvention', 'flexi', 'other']);
            $table->jsonb('milestones')->default('[]'); // [{"stage":"Booking","pct":10}, …]
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_payment_plans');
    }
};
