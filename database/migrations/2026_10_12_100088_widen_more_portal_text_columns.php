<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * More long portal text found in the full GujRERA import: multi-paragraph project descriptions,
 * several BU numbers in one field, long authority names inside application numbers, mistyped 12-character IFSCs.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rera_registrations', function (Blueprint $table) {
            $table->text('configuration_text')->nullable()->change();
        });

        Schema::table('rera_applications', function (Blueprint $table) {
            $table->string('application_no', 150)->change();
        });

        Schema::table('rera_blocks', function (Blueprint $table) {
            $table->string('block_name', 100)->change();
            $table->string('bu_oc_number', 255)->nullable()->change();
        });

        Schema::table('rera_approvals_on_record', function (Blueprint $table) {
            $table->string('block_name', 100)->nullable()->change();
        });

        Schema::table('rera_financials', function (Blueprint $table) {
            $table->string('designated_ifsc', 20)->nullable()->change(); // kept as shown on the portal, typos included
        });
    }

    public function down(): void
    {
        Schema::table('rera_registrations', function (Blueprint $table) {
            $table->string('configuration_text', 255)->nullable()->change();
        });

        Schema::table('rera_applications', function (Blueprint $table) {
            $table->string('application_no', 100)->change();
        });

        Schema::table('rera_blocks', function (Blueprint $table) {
            $table->string('block_name', 40)->change();
            $table->string('bu_oc_number', 80)->nullable()->change();
        });

        Schema::table('rera_approvals_on_record', function (Blueprint $table) {
            $table->string('block_name', 40)->nullable()->change();
        });

        Schema::table('rera_financials', function (Blueprint $table) {
            $table->string('designated_ifsc', 11)->nullable()->change();
        });
    }
};
