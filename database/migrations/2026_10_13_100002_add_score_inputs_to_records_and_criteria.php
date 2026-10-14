<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Inputs the PUNJIRAM Score needs (SCORE.md §5.7):
 *   - a case's `status` says it is disposed, not who it went against;
 *   - not every public record is bad news, so a reviewer marks the adverse ones;
 *   - criteria carry their own normalizer settings, so a methodology is data, not code.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('legal_cases', function (Blueprint $table) {
            $table->enum('outcome', ['pending', 'against_developer', 'in_favour_of_developer', 'settled', 'unknown'])
                ->default('pending')->after('status');
        });

        Schema::table('public_records', function (Blueprint $table) {
            // Default neutral: a record never costs a developer points until a reviewer says it is adverse.
            $table->enum('impact', ['neutral', 'adverse'])->default('neutral')->after('record_type');
        });

        Schema::table('score_methodologies', function (Blueprint $table) {
            $table->jsonb('config')->nullable()->after('description'); // deduction cap, curve, exposure
        });

        Schema::table('score_criteria', function (Blueprint $table) {
            $table->enum('kind', ['base', 'penalty'])->default('base')->after('code');
            $table->jsonb('config')->nullable()->after('max_points'); // normalizer and its parameters
        });
    }

    public function down(): void
    {
        Schema::table('score_criteria', function (Blueprint $table) {
            $table->dropColumn(['kind', 'config']);
        });
        Schema::table('score_methodologies', fn (Blueprint $table) => $table->dropColumn('config'));
        Schema::table('public_records', fn (Blueprint $table) => $table->dropColumn('impact'));
        Schema::table('legal_cases', fn (Blueprint $table) => $table->dropColumn('outcome'));
    }
};
