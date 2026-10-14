<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('developer_entities', function (Blueprint $table) {
            // HMAC of the PAN: the encrypted column can't be searched, this can. Same PAN = same legal entity.
            $table->string('pan_hash', 64)->nullable()->after('pan_masked');
            $table->index(['pan_hash'], 'developer_entities_pan_hash');
        });
    }

    public function down(): void
    {
        Schema::table('developer_entities', function (Blueprint $table) {
            $table->dropIndex('developer_entities_pan_hash');
            $table->dropColumn('pan_hash');
        });
    }
};
