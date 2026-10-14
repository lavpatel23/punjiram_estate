<?php

namespace Database\Seeders;

use App\Models\ScoreCriterion;
use App\Models\ScoreMethodology;
use Illuminate\Database\Seeder;

/**
 * PUNJIRAM Developer Score v1 — see SCORE.md. Weights and normalizer settings live here (in the
 * database), never in the calculator, so changing one means publishing a new methodology version.
 */
class ScoreMethodologySeeder extends Seeder
{
    public const VERSION = 'v1';

    /** code => [name, points, normalizer config, description] */
    public const BASE_CRITERIA = [
        // A. Delivery record — 45
        'on_time_delivery' => ['Delivered on time', 20, ['shape' => 'ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Delivery record'],
            'Completed projects finished on or before their original RERA completion date.'],
        'delay_magnitude' => ['Size of the delay', 10, ['shape' => 'decay', 'half_life' => 180, 'block' => 'Delivery record'],
            'Average days between the original RERA completion date and actual completion.'],
        'extension_history' => ['Extensions taken', 8, ['shape' => 'inverse_ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Delivery record'],
            'Share of registrations where the developer applied for an extension.'],
        'current_delivery_health' => ['Ongoing projects on track', 7, ['shape' => 'inverse_ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Delivery record'],
            'Ongoing projects already past their original completion date.'],

        // B. Regulatory compliance — 30
        'qpr_compliance' => ['Quarterly reports filed', 12, ['shape' => 'ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Regulatory compliance'],
            'Quarterly progress reports filed against those required by GujRERA.'],
        'annual_compliance' => ['Annual filings', 8, ['shape' => 'ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Regulatory compliance'],
            'Annual audit and certificate filings against those required.'],
        'registration_standing' => ['Registrations in good standing', 10, ['shape' => 'inverse_ratio', 'k' => 2, 'prior' => 0.5, 'block' => 'Regulatory compliance'],
            'Registrations that have lapsed or been revoked.'],

        // C. Transparency — 25
        'identity_disclosure' => ['Identity on record', 8, ['shape' => 'checklist', 'block' => 'Transparency'],
            'Company identifiers, registered address, website, a named person with a DIN, and contact details.'],
        'verification_checks' => ['Verification checks passed', 7, ['shape' => 'ratio', 'k' => 0, 'prior' => 0.5, 'block' => 'Transparency'],
            'The eight checks our team runs on a developer before publishing.'],
        'project_information' => ['Project information given', 6, ['shape' => 'checklist', 'block' => 'Transparency'],
            'How completely their published projects describe price, sizes, images, location and amenities.'],
        'public_documents' => ['Public documents', 4, ['shape' => 'linear', 'cap' => 5, 'block' => 'Transparency'],
            'Documents the developer has let us publish.'],
    ];

    /** code => [name, cap in points, severity table, description] */
    public const PENALTY_CRITERIA = [
        'court_record_impact' => ['Court cases', 15.0, [
            'insolvency_against' => 10.0,
            'decided_against' => 5.0,
            'pending' => 1.5,
            'other' => 0.0,
        ], 'Published court cases naming the developer, its companies or its projects. A case still running counts for a fraction of a decided one; dismissed and withdrawn cases count for nothing.'],

        'rera_action_impact' => ['RERA complaints and orders', 15.0, [
            'order_penalty' => 6.0,
            'order_direction' => 3.0,
            'complaint_pending' => 1.0,
            'complaint_disposed' => 0.3,
        ], 'Complaints and orders on the GujRERA portal, weighted by what the authority actually decided.'],

        'adverse_news_impact' => ['Adverse public records', 8.0, [
            'regulatory' => 2.0,
            'news' => 1.0,
        ], 'Public records our team has reviewed, summarised and marked as adverse — regulatory actions weigh more than reports.'],
    ];

    public const METHODOLOGY_CONFIG = [
        'deduction' => [
            'max_points' => 25.0,   // D_max
            'half' => 5.0,          // raw points at which half of D_max is reached
            'recency_half_life_years' => 3.0,
            'exposure' => 'sqrt',   // divide raw by the square root of published projects
            'mentioned_multiplier' => 0.5,
        ],
        'gates' => [
            'min_coverage_pct' => 60.0,
            'min_registrations' => 2,
        ],
    ];

    public const DESCRIPTION = <<<'TEXT'
    The PUNJIRAM Developer Score is a plain reading of a developer's public record: what they have
    delivered, how they have kept their RERA registrations, and how much of their business is open to
    checking. It starts from 100 points split across delivery (45), regulatory compliance (30) and
    transparency (25). Checks we have no data for are left out of the calculation rather than counted
    as zero, and the share of checks we could run is published next to the score.

    Published court cases, RERA complaints and orders, and public records our team has marked adverse
    then reduce the score by up to 25 points. A case that is still running counts for a fraction of
    one that was decided; cases dismissed, withdrawn or decided in the developer's favour count for
    nothing; and every record fades as it ages. Each deduction is listed with its date and source.

    The score is not a rating of build quality, value for money or investment potential, and it is
    never a recommendation. It is computed from public sources, recomputed when those sources change,
    and every developer can respond to any record it is based on.
    TEXT;

    public function run(): void
    {
        $methodology = ScoreMethodology::updateOrCreate(
            ['subject' => 'developer', 'version' => self::VERSION],
            [
                'name' => 'PUNJIRAM Developer Score '.self::VERSION,
                'description' => self::DESCRIPTION,
                'config' => self::METHODOLOGY_CONFIG,
                'is_active' => true,
                'published_at' => now(),
            ],
        );

        $sort = 0;

        foreach (self::BASE_CRITERIA as $code => [$name, $points, $config, $description]) {
            ScoreCriterion::updateOrCreate(
                ['methodology_id' => $methodology->id, 'code' => $code],
                [
                    'kind' => 'base',
                    'name' => $name,
                    'description' => $description,
                    'weight' => $points,
                    'max_points' => $points,
                    'config' => $config,
                    'sort_order' => $sort++,
                ],
            );
        }

        foreach (self::PENALTY_CRITERIA as $code => [$name, $cap, $severity, $description]) {
            ScoreCriterion::updateOrCreate(
                ['methodology_id' => $methodology->id, 'code' => $code],
                [
                    'kind' => 'penalty',
                    'name' => $name,
                    'description' => $description,
                    'weight' => 0,
                    'max_points' => -$cap,
                    'config' => ['cap' => $cap, 'severity' => $severity],
                    'sort_order' => $sort++,
                ],
            );
        }
    }
}
