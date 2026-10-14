<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Portal fields the first importer dropped: the promoter's declared group profile, loan share, unit agreement dates. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rera_promoters', function (Blueprint $table) {
            // As DECLARED by the promoter on GujRERA (group name, projects till date, years, area built). Not verified.
            $table->jsonb('group_profile')->nullable()->after('registered_on_portal');
        });

        Schema::table('rera_financials', function (Blueprint $table) {
            $table->decimal('loan_pct_of_cost', 5, 2)->nullable()->after('loan_amount'); // "percentageLoanAgainstEstimatedCost"
        });

        Schema::table('rera_units', function (Blueprint $table) {
            $table->date('agreement_date')->nullable()->after('booking_status'); // date of agreement for sale, when booked
            $table->string('encumbrance_status', 60)->nullable()->after('agreement_date');
        });
    }

    public function down(): void
    {
        Schema::table('rera_promoters', fn (Blueprint $table) => $table->dropColumn('group_profile'));
        Schema::table('rera_financials', fn (Blueprint $table) => $table->dropColumn('loan_pct_of_cost'));
        Schema::table('rera_units', fn (Blueprint $table) => $table->dropColumn(['agreement_date', 'encumbrance_status']));
    }
};
