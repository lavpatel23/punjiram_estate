<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('record_responses', function (Blueprint $table) {
            $table->id();
            $table->morphs('respondable'); // public_record | rera_complaint | rera_order | legal_case
            $table->foreignId('developer_id')->constrained('developers');
            $table->foreignId('submitted_by')->constrained('users');
            $table->text('response_text');
            $table->foreignId('document_id')->nullable()->constrained('documents');
            $table->enum('status', ['submitted', 'approved', 'rejected'])->default('submitted');
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestampTz('reviewed_at')->nullable();
            $table->timestampTz('published_at')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('record_responses');
    }
};
