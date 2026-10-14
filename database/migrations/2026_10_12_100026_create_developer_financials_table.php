<?php

use App\Enums\AccessLevel;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_financials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_entity_id')->constrained('developer_entities');
            $table->char('fiscal_year', 7); // '2024-25'
            $table->decimal('revenue', 18, 2)->nullable();
            $table->decimal('net_profit', 18, 2)->nullable();
            $table->decimal('net_worth', 18, 2)->nullable();
            $table->decimal('total_debt', 18, 2)->nullable();
            $table->char('currency', 3)->default('INR');
            $table->enum('source_kind', SourceKind::values());
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->text('lawful_basis'); // consent / public filing / licensed provider
            $table->enum('access_level', AccessLevel::values())->default('restricted');
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampsTz();
            $table->unique(['developer_entity_id', 'fiscal_year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_financials');
    }
};
