<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * A court-case party could only be a legal entity, a person or a project, so a case against a
 * brand whose promoter entity is not in our data could never reach the developer profile —
 * public_record_links has pointed at `developer` since day one. This adds the same link here,
 * keeps a party pointing at exactly one subject, and indexes the lookups the public pages run.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('legal_case_parties', function (Blueprint $table) {
            $table->foreignId('developer_id')->nullable()->after('party_name_display')->constrained('developers');

            $table->index(['developer_id'], 'legal_case_parties_developer');
            $table->index(['project_id'], 'legal_case_parties_project');
            $table->index(['person_id'], 'legal_case_parties_person');
        });

        // A party is the brand, the entity, the person or the project — never two of them.
        DB::statement('alter table legal_case_parties add constraint legal_case_parties_one_subject
            check (num_nonnulls(developer_id, developer_entity_id, person_id, project_id) <= 1)');

        Schema::table('legal_cases', function (Blueprint $table) {
            $table->index(['is_published'], 'legal_cases_published');
        });
    }

    public function down(): void
    {
        DB::statement('alter table legal_case_parties drop constraint if exists legal_case_parties_one_subject');

        Schema::table('legal_cases', fn (Blueprint $table) => $table->dropIndex('legal_cases_published'));

        Schema::table('legal_case_parties', function (Blueprint $table) {
            $table->dropIndex('legal_case_parties_person');
            $table->dropIndex('legal_case_parties_project');
            $table->dropIndex('legal_case_parties_developer');
            $table->dropConstrainedForeignId('developer_id');
        });
    }
};
