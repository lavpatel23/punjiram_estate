<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('legal_case_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('legal_case_id')->constrained('legal_cases')->cascadeOnDelete();
            $table->date('event_date');
            $table->enum('event_type', ['filing', 'hearing', 'adjournment', 'interim_order', 'order', 'judgment']);
            $table->text('summary')->nullable();
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('legal_case_events');
    }
};
