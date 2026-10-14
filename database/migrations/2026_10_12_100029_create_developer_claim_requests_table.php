<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_claim_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('developer_id')->nullable()->constrained('developers'); // NULL = brand-new developer signup
            $table->foreignId('submitted_by')->constrained('users');
            $table->string('legal_name', 255);
            $table->string('cin_or_llpin', 21)->nullable();
            $table->string('rera_promoter_ref', 100)->nullable();
            $table->string('contact_name', 150)->nullable();
            $table->string('contact_designation', 120)->nullable();
            $table->string('contact_phone', 20)->nullable();
            $table->string('contact_email')->nullable();
            $table->foreignId('authorisation_document_id')->nullable()->constrained('documents'); // board resolution / POA
            $table->enum('status', ['submitted', 'under_review', 'more_info_required', 'approved', 'rejected'])->default('submitted');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestampTz('reviewed_at')->nullable();
            $table->text('decision_reason')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_claim_requests');
    }
};
