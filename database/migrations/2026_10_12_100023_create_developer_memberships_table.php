<?php

use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_memberships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_id')->constrained('developers')->cascadeOnDelete();
            $table->foreignId('entity_id')->nullable()->constrained('developer_entities');
            $table->string('organisation', 150);
            $table->string('membership_no', 80)->nullable();
            $table->date('valid_from')->nullable();
            $table->date('valid_to')->nullable();
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->enum('verification_status', VerificationStatus::values())->default('developer_provided');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_memberships');
    }
};
