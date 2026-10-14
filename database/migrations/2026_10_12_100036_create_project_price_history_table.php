<?php

use App\Enums\SourceKind;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_price_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('configuration_id')->nullable()->constrained('project_configurations');
            $table->date('effective_date');
            $table->decimal('price_min', 14, 2)->nullable();
            $table->decimal('price_max', 14, 2)->nullable();
            $table->decimal('price_per_sqft', 10, 2)->nullable();
            $table->enum('source_kind', SourceKind::values());
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->text('notes')->nullable();
            $table->timestampTz('created_at')->useCurrent();

            $table->index(['project_id', 'effective_date'], 'project_price_history_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_price_history');
    }
};
