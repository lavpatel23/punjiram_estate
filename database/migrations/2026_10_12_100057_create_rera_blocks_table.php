<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_blocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('block_name', 40); // 'A', 'B' (portal blockName)
            $table->decimal('progress_pct', 5, 2)->nullable(); // constructionBookingStatus.blocks[].progressPercent
            $table->decimal('common_amenities_pct', 5, 2)->nullable(); // commonAmenitiesProgress
            $table->date('progress_as_of')->nullable(); // portal lastUpdatedOn
            $table->string('bu_oc_number', 80)->nullable(); // BU / OC permission number (NULL = not granted on portal)
            $table->date('bu_oc_received_on')->nullable();
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'block_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_blocks');
    }
};
