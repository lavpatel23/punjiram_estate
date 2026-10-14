<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('duplicate_candidates', function (Blueprint $table) {
            $table->id();
            $table->enum('entity_type', ['project', 'developer', 'developer_entity', 'person']);
            $table->foreignId('record_a_id');
            $table->foreignId('record_b_id');
            $table->decimal('similarity', 4, 3);
            $table->jsonb('match_reasons')->nullable(); // {"name_trgm":0.91,"same_rera":true,"distance_m":40}
            $table->enum('status', ['pending', 'merged', 'not_duplicate'])->default('pending');
            $table->foreignId('resolved_by')->nullable()->constrained('users');
            $table->timestampTz('resolved_at')->nullable();
            $table->timestampTz('created_at')->useCurrent();
            $table->unique(['entity_type', 'record_a_id', 'record_b_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('duplicate_candidates');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (record_a_id < record_b_id)
};
