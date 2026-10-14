<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('document_access_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained('documents');
            $table->foreignId('user_id')->nullable()->constrained('users');
            $table->enum('action', ['preview', 'view', 'download', 'denied']);
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestampTz('created_at')->useCurrent();

            $table->index(['document_id', 'created_at'], 'document_access_logs_doc');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_access_logs');
    }
};
