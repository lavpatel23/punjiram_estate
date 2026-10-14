<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_quarterly_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->char('fiscal_year', 7); // '2025-26'
            $table->smallInteger('quarter');
            $table->date('period_start')->nullable();
            $table->date('period_end')->nullable();
            $table->date('due_date')->nullable();
            $table->date('filed_on')->nullable();
            $table->enum('filing_status', ['filed', 'filed_late', 'not_filed', 'pending'])->default('pending');
            $table->decimal('construction_progress_pct', 5, 2)->nullable(); // as declared in QPR
            $table->decimal('financial_progress_pct', 5, 2)->nullable();
            $table->integer('units_booked_cumulative')->nullable();
            $table->decimal('amount_received_cumulative', 18, 2)->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'fiscal_year', 'quarter']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_quarterly_reports');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   quarter: CHECK (quarter BETWEEN 1 AND 4)
};
