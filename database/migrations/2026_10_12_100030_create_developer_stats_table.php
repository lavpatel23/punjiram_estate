<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_stats', function (Blueprint $table) {
            $table->foreignId('developer_id')->primary()->constrained('developers')->cascadeOnDelete();
            $table->integer('total_projects')->default(0);
            $table->integer('completed')->default(0);
            $table->integer('ongoing')->default(0);
            $table->integer('upcoming')->default(0);
            $table->integer('extended')->default(0);
            $table->integer('lapsed_or_revoked')->default(0);
            $table->integer('completed_on_time')->default(0);
            $table->integer('completed_after_original_date')->default(0);
            $table->integer('projects_ever_extended')->default(0);
            $table->integer('currently_delayed')->default(0);
            $table->decimal('avg_delay_days_completed', 8, 1)->nullable();
            $table->integer('total_units')->default(0);
            $table->integer('units_delivered')->default(0);
            $table->integer('rera_registrations')->default(0);
            $table->integer('rera_complaints_total')->default(0);
            $table->integer('rera_complaints_pending')->default(0);
            $table->integer('rera_orders_total')->default(0);
            $table->integer('legal_cases_total')->default(0);
            $table->integer('public_records_total')->default(0);
            $table->integer('public_documents_total')->default(0);
            $table->integer('cities_present')->default(0);
            $table->smallInteger('first_project_year')->nullable();
            $table->timestampTz('computed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_stats');
    }
};
