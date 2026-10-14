<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lead_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users');
            $table->enum('activity_type', ['status_change', 'note', 'call', 'email', 'whatsapp', 'reassign', 'delivery']);
            $table->string('from_status', 25)->nullable();
            $table->string('to_status', 25)->nullable();
            $table->text('note')->nullable();
            $table->timestampTz('created_at')->useCurrent();

            $table->index(['lead_id', 'created_at'], 'lead_activities_lead');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_activities');
    }
};
