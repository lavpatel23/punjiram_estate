<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->enum('lead_type', ['enquiry', 'site_visit', 'callback', 'brochure_request']);
            $table->foreignId('project_id')->constrained('projects');
            $table->foreignId('developer_id')->constrained('developers');
            $table->foreignId('user_id')->nullable()->constrained('users');
            $table->string('name', 150);
            $table->string('phone', 15);
            $table->string('email')->nullable();
            $table->string('buyer_city', 100)->nullable();
            $table->string('configuration_interest', 100)->nullable(); // '3 BHK'
            $table->decimal('budget_min', 14, 2)->nullable();
            $table->decimal('budget_max', 14, 2)->nullable();
            $table->text('message')->nullable();
            $table->enum('preferred_contact', ['phone', 'whatsapp', 'email'])->nullable();
            $table->string('source_page', 40)->nullable(); // 'project_detail','developer_profile','compare'
            $table->string('utm_source', 100)->nullable();
            $table->string('utm_medium', 100)->nullable();
            $table->string('utm_campaign', 100)->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->boolean('consent_given'); // DPDP Act: explicit consent to share with developer
            $table->string('consent_text_version', 20);
            $table->timestampTz('consent_at');
            $table->enum('status', ['new', 'contacted', 'site_visit_scheduled', 'site_visit_done', 'negotiation', 'closed_won', 'closed_lost', 'invalid', 'spam'])->default('new');
            $table->foreignId('assigned_to')->nullable()->constrained('users');
            $table->foreignId('duplicate_of_lead_id')->nullable()->constrained('leads');
            $table->timestampTz('delivered_at')->nullable();
            $table->timestampTz('first_response_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['developer_id', 'status', 'created_at'], 'leads_developer');
            $table->index(['project_id', 'created_at'], 'leads_project');
            $table->index(['phone', 'project_id'], 'leads_phone');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (consent_given)
};
