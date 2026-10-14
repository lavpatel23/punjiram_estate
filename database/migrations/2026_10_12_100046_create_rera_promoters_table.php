<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_promoters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_authority_id')->constrained('rera_authorities');
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->string('portal_promoter_ref', 100);
            $table->string('name_on_portal', 255);
            $table->string('promoter_type_on_portal', 80)->nullable();
            $table->text('address_on_portal')->nullable();
            $table->string('email_on_portal', 200)->nullable();
            $table->string('phone_on_portal', 50)->nullable();
            $table->string('status_on_portal', 40)->nullable(); // 'REGISTERED' …
            $table->date('registered_on_portal')->nullable(); // portal registeredOn (promoter registration, not project)
            $table->enum('match_status', ['unmatched', 'auto_matched', 'confirmed', 'rejected'])->default('unmatched');
            $table->decimal('match_confidence', 4, 3)->nullable();
            $table->foreignId('matched_by')->nullable()->constrained('users');
            $table->timestampTz('matched_at')->nullable();
            $table->foreignId('latest_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampTz('first_seen_at')->nullable();
            $table->timestampTz('last_seen_at')->nullable();
            $table->timestampsTz();
            $table->unique(['rera_authority_id', 'portal_promoter_ref']);

            $table->index(['developer_entity_id'], 'rera_promoters_entity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_promoters');
    }
};
