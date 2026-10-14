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
        Schema::create('project_parties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->foreignId('person_id')->nullable()->constrained('people');
            $table->enum('party_role', ['promoter', 'co_promoter', 'land_owner', 'jda_partner', 'jv_partner', 'marketing_partner']);
            $table->decimal('share_pct', 5, 2)->nullable();
            $table->enum('source_kind', SourceKind::values());
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_parties');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (developer_entity_id IS NOT NULL OR person_id IS NOT NULL)
};
