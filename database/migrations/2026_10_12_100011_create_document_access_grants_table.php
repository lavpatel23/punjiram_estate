<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('document_access_grants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained('documents')->cascadeOnDelete();
            $table->foreignId('grantee_user_id')->nullable()->constrained('users');
            $table->string('grantee_role', 60)->nullable(); // spatie role name
            $table->foreignId('granted_by')->constrained('users');
            $table->text('reason')->nullable();
            $table->timestampTz('expires_at')->nullable();
            $table->timestampTz('revoked_at')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_access_grants');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (grantee_user_id IS NOT NULL OR grantee_role IS NOT NULL)
};
