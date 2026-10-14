<?php

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('developer_entity_relations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entity_id')->constrained('developer_entities');
            $table->foreignId('related_entity_id')->constrained('developer_entities');
            $table->enum('relation_type', ['parent', 'subsidiary', 'group_company', 'jv_partner', 'associate', 'successor', 'predecessor']);
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->enum('source_kind', SourceKind::values());
            $table->text('source_url')->nullable();
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->text('notes')->nullable();
            $table->timestampsTz();
            $table->unique(['entity_id', 'related_entity_id', 'relation_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('developer_entity_relations');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (entity_id <> related_entity_id)
};
