<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_lead_settings', function (Blueprint $table) {
            $table->foreignId('project_id')->primary()->constrained('projects')->cascadeOnDelete();
            $table->jsonb('notify_emails')->default('[]');
            $table->jsonb('notify_phones')->default('[]');
            $table->string('whatsapp_number', 20)->nullable();
            $table->enum('routing', ['developer', 'admin_first'])->default('developer');
            $table->boolean('site_visit_enabled')->default(true);
            $table->jsonb('site_visit_slots')->default('[]'); // [{"day":"sat","from":"10:00","to":"18:00"}]
            $table->boolean('auto_ack_enabled')->default(true);
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_lead_settings');
    }
};
