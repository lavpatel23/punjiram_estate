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
        Schema::create('person_roles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('person_id')->constrained('people');
            $table->foreignId('developer_id')->nullable()->constrained('developers');
            $table->foreignId('developer_entity_id')->nullable()->constrained('developer_entities');
            $table->enum('role', ['founder', 'chairman', 'managing_director', 'director', 'whole_time_director', 'partner', 'designated_partner', 'proprietor', 'promoter', 'authorized_signatory', 'ceo', 'cfo', 'key_managerial', 'other']);
            $table->string('designation', 120)->nullable(); // free text as shown publicly
            $table->date('appointed_on')->nullable();
            $table->date('ceased_on')->nullable();
            $table->boolean('is_highlighted')->default(false); // show in profile hero
            $table->smallInteger('display_order')->default(0);
            $table->enum('source_kind', SourceKind::values());
            $table->foreignId('data_source_id')->nullable()->constrained('data_sources');
            $table->text('source_url')->nullable();
            $table->enum('verification_status', VerificationStatus::values())->default('under_review');
            $table->timestampsTz();
            $table->unique(['person_id', 'developer_id', 'developer_entity_id', 'role'])->nullsNotDistinct(); // same person imported twice (e.g. promoter + associate)

            $table->index(['person_id'], 'person_roles_person');
            $table->index(['developer_entity_id'], 'person_roles_entity');
            $table->index(['developer_id'], 'person_roles_brand');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('person_roles');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (developer_id IS NOT NULL OR developer_entity_id IS NOT NULL)
};
