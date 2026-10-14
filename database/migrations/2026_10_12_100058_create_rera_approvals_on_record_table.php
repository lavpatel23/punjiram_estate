<?php

use App\Enums\VerificationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rera_approvals_on_record', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rera_registration_id')->constrained('rera_registrations')->cascadeOnDelete();
            $table->string('block_name', 40)->nullable(); // NULL = project level
            $table->string('approval_type', 40); // App\Enums\ApprovalType — a string so new portal NOC types need no schema change
            $table->string('name_on_portal', 200)->nullable(); // label as shown on portal, e.g. 'AIRPORT'
            $table->string('reference_no', 100)->nullable();
            $table->date('issued_on')->nullable();
            $table->text('source_url')->nullable(); // portal page, not the file
            $table->foreignId('source_snapshot_id')->nullable()->constrained('source_snapshots');
            $table->enum('verification_status', VerificationStatus::values())->default('source_available');
            $table->timestampsTz();
            $table->unique(['rera_registration_id', 'block_name', 'approval_type'])->nullsNotDistinct();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rera_approvals_on_record');
    }
};
