<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Free text from the RERA portal is longer than first assumed (full GujRERA import):
 * unit numbers like "Block D - 3rd Floor - Office No.1", engineers listing several registrations.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rera_units', function (Blueprint $table) {
            $table->string('unit_no', 100)->change();
        });

        Schema::table('professionals', function (Blueprint $table) {
            $table->string('registration_no', 255)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('rera_units', function (Blueprint $table) {
            $table->string('unit_no', 30)->change();
        });

        Schema::table('professionals', function (Blueprint $table) {
            $table->string('registration_no', 80)->nullable()->change();
        });
    }
};
