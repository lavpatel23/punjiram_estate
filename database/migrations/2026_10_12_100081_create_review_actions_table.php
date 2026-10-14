<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('review_actions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('review_queue_id')->constrained('review_queue')->cascadeOnDelete();
            $table->foreignId('actor_user_id')->constrained('users');
            $table->enum('action', ['assign', 'comment', 'request_info', 'approve', 'reject', 'escalate', 'reopen']);
            $table->text('comment')->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('review_actions');
    }
};
