<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_financials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->date('as_of_date');
            $table->decimal('estimated_project_cost', 18, 2)->nullable();
            $table->decimal('land_cost', 18, 2)->nullable();
            $table->decimal('construction_cost', 18, 2)->nullable();
            $table->decimal('other_cost', 18, 2)->nullable();
            $table->decimal('amount_collected', 18, 2)->nullable();
            $table->decimal('amount_spent', 18, 2)->nullable();
            $table->decimal('loan_amount', 18, 2)->nullable();
            $table->string('lender_name', 200)->nullable();
            $table->string('designated_bank_name', 150)->nullable();
            $table->string('designated_bank_branch', 150)->nullable();
            $table->string('designated_ifsc', 11)->nullable();
            $table->string('designated_account_masked', 20)->nullable(); // display only 'XXXXXX1234'
            $table->text('designated_account_encrypted')->nullable(); // full value, internal only
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_financials');
    }
};
