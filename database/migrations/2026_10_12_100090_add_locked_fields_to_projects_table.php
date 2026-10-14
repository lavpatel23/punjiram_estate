<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            // Fields an admin corrected by hand; RERA imports leave them alone (ReraProjectSync). ["total_units", …]
            $table->jsonb('locked_fields')->default('[]')->after('data_origin');
        });
    }

    public function down(): void
    {
        Schema::table('projects', fn (Blueprint $table) => $table->dropColumn('locked_fields'));
    }
};
