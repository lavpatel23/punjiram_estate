<?php

namespace App\Domain\Rera\Adapters;

use App\Domain\Rera\Contracts\ReraAdapter;
use App\Domain\Rera\Data\ReraProjectData;
use App\Support\Names;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use InvalidArgumentException;

/**
 * Reads the GujRERA scraper output (one JSON file per project, e.g. Shivalik_Residences.json).
 * Expects the payload to be sanitized already (file references reduced to {name, available}).
 *
 * Assumptions to confirm with the data owner (see CHECKLIST "Open decisions"):
 *  - areas (projectLandArea, carpetAreaOfUnits …) are in square metres;
 *  - portal "Engineer" is the structural engineer;
 *  - "approvedDate" on the profile is the RERA registration approval date;
 *  - "projectStatus" (New / Ongoing) is the category the project was registered under, not its
 *    construction status — the normalized status is derived from BU/OC, dates and extensions instead.
 */
class GujaratReraAdapter implements ReraAdapter
{
    public function sourceCode(): string
    {
        return 'gujrera';
    }

    public function parserVersion(): string
    {
        return 'gujrera-1.3';
    }

    public function parse(array $payload): ReraProjectData
    {
        $summary = $payload['Project Summary'] ?? [];
        $profile = $payload['Project Profile'] ?? [];
        $promoter = $payload['Promoters'] ?? [];
        $progress = $payload['Progress & RERA Actions'] ?? [];

        $registrationNumber = trim((string) ($payload['registrationNo'] ?? $summary['gujreraRegNo'] ?? ''));

        if ($registrationNumber === '') {
            throw new InvalidArgumentException('GujRERA payload has no registration number.');
        }

        $statusEvents = collect($summary['status'] ?? []);
        $registrationEvent = $statusEvents->firstWhere('type', 'Registration');
        $registrationSubmission = collect($profile['certificateDetails'] ?? [])->firstWhere('applicationType', 'Project Registration');
        $address = $profile['projectAddress'] ?? $summary['projectAddress'] ?? null;
        $boundary = $this->boundary($profile['location']['boundary'] ?? []);
        $statusOnPortal = $profile['projectStatus'] ?? null;
        $blocks = $this->blocks($summary, $progress);
        $extensions = $statusEvents->where('type', 'Extension');
        $startDate = $this->date($summary['projectStartDate'] ?? $profile['projectStartDate'] ?? null);
        $completionDate = $this->date($summary['projectEndDate'] ?? $profile['projectEndDate'] ?? null);
        $buDates = collect($blocks)->pluck('bu_oc_received_on');
        $allBlocksHaveBu = $buDates->isNotEmpty() && $buDates->every(fn ($d) => $d !== null);

        return new ReraProjectData(
            registrationNumber: $registrationNumber,
            portalProjectRef: (string) ($payload['projectId'] ?? ''),
            sourceUrl: (string) ($payload['sourceUrl'] ?? $profile['scanForProjectDetails'] ?? 'https://gujrera.gujarat.gov.in/'),
            registration: [
                'project_name_on_portal' => $summary['projectName'] ?? $payload['projectName'] ?? $registrationNumber,
                'project_type_on_portal' => $summary['projectType'] ?? $profile['type'] ?? null,
                'status_on_portal' => $statusOnPortal,
                'normalized_status' => $this->derivedStatus($allBlocksHaveBu, $startDate, $extensions->isNotEmpty()),
                'registration_date' => $this->date($registrationEvent['date'] ?? null) ?? $this->date($profile['approvedDate'] ?? null),
                'proposed_start_date' => $startDate,
                // Current end date shown on the portal (already the extended one if extensions were granted).
                'completion_date' => $completionDate,
                'actual_completion_date' => $allBlocksHaveBu ? $buDates->max() : null,
                'extension_count' => $extensions->count(),
                'acknowledgement_no' => $payload['acknowledgementNo'] ?? null,
                'land_area_sqm' => $this->number($summary['projectLandArea'] ?? $profile['projectLandArea'] ?? null),
                'built_up_area_sqm' => $this->number($summary['totalCoveredArea'] ?? $profile['totalCoveredArea'] ?? null),
                'open_area_sqm' => $this->number($summary['totalOpenArea'] ?? $profile['totalOpenArea'] ?? null),
                'carpet_area_sqm_min' => $this->number($summary['carpetAreaOfUnits']['min'] ?? null),
                'carpet_area_sqm_max' => $this->number($summary['carpetAreaOfUnits']['max'] ?? null),
                'configuration_text' => $summary['aboutProperty'] ?? $profile['aboutProperty'] ?? null,
                // The portal shows 0 when units are not published — store "unknown", not zero.
                'total_units' => $this->positiveInt($profile['totalUnits'] ?? null),
                'total_buildings' => $this->positiveInt($profile['totalTowersBlocks'] ?? null),
                'plan_passing_authority' => $summary['planPassingAuthority'] ?? $profile['planPassingAuthority'] ?? null,
                'is_redevelopment' => $this->yesNo($summary['redevelopmentProject'] ?? null),
                'is_affordable_housing' => $this->yesNo($summary['affordableHousing'] ?? null),
                'boundary_geojson' => $boundary ?: null,
                'qpr_required_count' => $summary['compliance']['totalQuarterlyComplianceRequired'] ?? null,
                'qpr_complied_count' => $summary['compliance']['totalQuarterlyComplianceComplied'] ?? null,
                'qpr_defaulted_count' => $summary['compliance']['totalQuarterlyComplianceDefaulted'] ?? null,
                'annual_required_count' => $summary['compliance']['totalAnnualComplianceRequired'] ?? null,
                'annual_complied_count' => $summary['compliance']['totalAnnualComplianceComplied'] ?? null,
                'annual_defaulted_count' => $summary['compliance']['totalAnnualComplianceDefaulted'] ?? null,
                'pe_compliance_verified' => $progress['peCompliance']['verified'] ?? null,
                'address_on_portal' => $address,
                'pincode' => $this->pincode($address),
            ],
            promoter: $this->promoter($promoter, $summary['promoterDetails'] ?? []),
            people: $this->people($promoter),
            professionals: $this->professionals($promoter['projectProfessionals'] ?? []),
            // Registration / extension / alteration events listed on the portal have been granted.
            // Other event types (Annual Compliance, Challan, BCR, LEGAL_PCWF …) stay in the snapshot only.
            applications: $statusEvents
                ->filter(fn ($e) => $this->applicationType($e['type'] ?? '') !== null && filled($e['applicationNumber'] ?? null))
                ->map(fn ($e) => [
                    'application_no' => $this->text($e['applicationNumber'], 150),
                    'type' => $this->applicationType($e['type']),
                    'applied_on' => $e['type'] === 'Registration' ? $this->date($registrationSubmission['applicationSubmissionDate'] ?? null) : null,
                    'decision_date' => $this->date($e['date'] ?? null),
                    'status' => 'approved',
                    'extended_until' => $e['type'] === 'Extension' && $e === $extensions->last() ? $completionDate : null,
                ])->values()->all(),
            complaints: $statusEvents
                ->where('type', 'Complaint')
                ->map(fn ($e) => ['complaint_no' => (string) $e['applicationNumber'], 'filed_on' => $this->date($e['date'] ?? null)])
                ->values()->all(),
            quarterlyReports: $this->quarterlyReports($progress['projectProgress'] ?? []),
            annualCompliance: collect($profile['annualCompliance'] ?? [])->map(fn ($a) => [
                'fiscal_year' => (string) $a['financialYear'],
                'status' => match (Str::upper((string) ($a['status'] ?? ''))) {
                    'EXEMPT' => 'exempt',
                    'COMPLIED', 'FILED', 'SUBMITTED' => 'filed',
                    'DEFAULTED', 'NOT FILED' => 'not_filed',
                    default => 'pending',
                },
                'filed_on' => $this->date($a['applicationSubmissionDate'] ?? null),
            ])->values()->all(),
            blocks: $blocks,
            inventory: $this->inventory($summary['typeDetails'] ?? []),
            units: $this->units($progress),
            financials: $this->financials($summary),
            approvals: $this->approvals($profile),
            certificateSubmissions: collect($profile['certificateDetails'] ?? [])->map(fn ($c) => [
                'application_type' => (string) $c['applicationType'],
                'submitted_on' => $this->date($c['applicationSubmissionDate'] ?? null),
                'has_architect_cert' => (bool) ($c['architectCertificate']['available'] ?? false),
                'has_engineer_cert' => (bool) ($c['engineerCertificate']['available'] ?? false),
                'has_ca_cert' => (bool) ($c['caCertificate']['available'] ?? false),
                'has_form8' => (bool) ($c['formEight']['available'] ?? false),
            ])->values()->all(),
            relatedProjects: collect($profile['moreProjectsBySameDeveloper'] ?? [])->map(fn ($r) => [
                'portal_project_ref' => (string) $r['projectId'],
                'name' => (string) $r['projectName'],
                'type' => $r['projectType'] ?? null,
                'status' => $r['projectStatus'] ?? null,
                'registration_no' => $r['regNo'] ?? null,
            ])->values()->all(),
            amenityLabels: $this->amenityLabels($profile, $summary),
            centroid: $this->centroid($boundary),
            project: [
                'name' => Names::title($summary['projectName'] ?? $payload['projectName'] ?? $registrationNumber, keepCase: true),
                'project_type' => $this->projectType($summary['projectType'] ?? $profile['type'] ?? null),
                'website' => $this->url($profile['website'] ?? null),
                'taluka' => $summary['taluka'] ?? null,
                'district' => $summary['district'] ?? null,
                'state' => $summary['state'] ?? null,
                'address' => $address,
                // The summary's short address names the area ("… Shela Village"); the profile one adds the taluka.
                'locality_hint' => $summary['projectAddress'] ?? null,
            ],
        );
    }

    /** @return array<string, mixed> */
    private function promoter(array $p, array $summaryPromoter): array
    {
        // "AAM 9173" and "AAM-9173" are the same LLPIN.
        $registrationNo = strtoupper(preg_replace('/\s+/', '', (string) ($p['companyRegistrationNumber'] ?? '')));
        $addressParts = array_filter([
            $p['address'] ?? null,
            $p['taluka'] ?? null,
            $p['district'] ?? null,
            $p['state'] ?? null,
            $p['pinCode'] ?? null,
        ]);

        return [
            'portal_ref' => (string) ($p['promoterId'] ?? ''),
            'name' => (string) ($p['promoterName'] ?? $summaryPromoter['promoterName'] ?? ''),
            'type' => $p['promoterType'] ?? $summaryPromoter['promoterType'] ?? null,
            'address' => $addressParts ? implode(', ', $addressParts) : ($summaryPromoter['officeAddress'] ?? null),
            'email' => $p['email'] ?? null,
            'phone' => $p['mobile'] ?? $p['landline'] ?? null,
            'status' => $p['status'] ?? null,
            'registered_on' => $this->date($p['registeredOn'] ?? null),
            'cin' => preg_match('/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/', $registrationNo) ? $registrationNo : null,
            'llpin' => preg_match('/^([A-Z]{3})-?(\d{4})$/', $registrationNo, $m) ? "{$m[1]}-{$m[2]}" : null,
            'incorporated_on' => $this->date($p['dateOfIncorporation'] ?? null),
            'website' => $this->url($p['group']['websiteUrl'] ?? null),
            // "Developer group" the promoter declared on RERA — links SPVs of one builder (see BrandSignals).
            'group_name' => filled($p['group']['developerGroupName'] ?? null) ? trim($p['group']['developerGroupName']) : null,
            'group_profile' => $this->groupProfile($p['group'] ?? []),
            'address_parts' => [
                'line1' => $p['address'] ?? null,
                'district' => $p['district'] ?? null,
                'state' => $p['state'] ?? null,
                'pincode' => $p['pinCode'] ?? null,
            ],
        ];
    }

    /** @return list<array{name: string, role: string}> */
    private function people(array $p): array
    {
        $memberRole = match (Str::upper((string) ($p['promoterType'] ?? ''))) {
            'COMPANY' => 'director',
            'LLP', 'LIMITED LIABILITY PARTNERSHIP', 'LIMITED LIABILITY PARTNERSHIP FIRM' => 'designated_partner',
            'PARTNERSHIP', 'PARTNERSHIP FIRM' => 'partner',
            'PROPRIETORSHIP', 'INDIVIDUAL' => 'proprietor',
            default => 'promoter',
        };

        $people = [];

        foreach ($p['associates'] ?? [] as $person) {
            $people[] = ['name' => Names::title($person['name']), 'role' => $memberRole];
        }

        foreach ($p['authorizedSignatories'] ?? [] as $person) {
            $people[] = ['name' => Names::title($person['name']), 'role' => 'authorized_signatory'];
        }

        return array_values(array_filter($people, fn ($x) => $x['name'] !== ''));
    }

    /** @return list<array{type: string, name: string, registration_no: ?string}> */
    private function professionals(array $groups): array
    {
        $types = ['architects' => 'architect', 'engineers' => 'structural_engineer', 'contractors' => 'contractor', 'agents' => 'agent'];
        $out = [];

        foreach ($types as $key => $type) {
            foreach ($groups[$key] ?? [] as $pro) {
                if (blank($pro['name'] ?? null)) {
                    continue;
                }

                $out[] = ['type' => $type, 'name' => trim($pro['name']), 'registration_no' => filled($pro['regNo'] ?? null) ? $this->text($pro['regNo'], 255) : null];
            }
        }

        return $out;
    }

    /** "April 2018" → FY 2018-19 Q1 (Indian financial year starts in April). */
    private function quarterlyReports(array $entries): array
    {
        $reports = [];

        foreach ($entries as $entry) {
            try {
                $month = CarbonImmutable::createFromFormat('!F Y', trim((string) $entry['quarter']));
            } catch (\Throwable) {
                continue;
            }

            $fyStart = $month->month >= 4 ? $month->year : $month->year - 1;
            $quarter = intdiv(($month->month - 4 + 12) % 12, 3) + 1;
            $periodStart = CarbonImmutable::create($fyStart, 4, 1)->addMonths(($quarter - 1) * 3);

            $reports[$fyStart.'-'.$quarter] = [
                'fiscal_year' => sprintf('%d-%02d', $fyStart, ($fyStart + 1) % 100),
                'quarter' => $quarter,
                'period_start' => $periodStart->toDateString(),
                'period_end' => $periodStart->addMonths(3)->subDay()->toDateString(),
                'progress_pct' => $this->number($entry['progressPercent'] ?? null),
            ];
        }

        return array_values($reports);
    }

    private function blocks(array $summary, array $progress): array
    {
        $amenities = collect($summary['constructionBookingStatus'] ?? [])->keyBy('blockName');
        $permissions = collect($progress['peCompliance']['buildingUsePermissionDetails'] ?? [])->keyBy('blockName');
        $asOf = $this->date($progress['constructionBookingStatus']['lastUpdatedOn'] ?? null);
        $commonAmenities = $this->number($progress['constructionBookingStatus']['commonAmenitiesPercent'] ?? null);

        $names = collect($progress['constructionBookingStatus']['blocks'] ?? [])->pluck('blockName')
            ->merge($amenities->keys())->merge($permissions->keys())->filter()->unique()->values();

        return $names->map(function ($name) use ($progress, $amenities, $permissions, $asOf, $commonAmenities) {
            $block = collect($progress['constructionBookingStatus']['blocks'] ?? [])->firstWhere('blockName', $name);

            return [
                'block_name' => $this->text($name, 100),
                'progress_pct' => $this->number($block['progressPercent'] ?? $amenities[$name]['blockProgress'] ?? null),
                'common_amenities_pct' => $this->number($amenities[$name]['commonAmenitiesProgress'] ?? $commonAmenities),
                'progress_as_of' => $asOf,
                'bu_oc_number' => filled($permissions[$name]['number'] ?? null) ? $this->text($permissions[$name]['number'], 255) : null,
                'bu_oc_received_on' => $this->date($permissions[$name]['receivedOn'] ?? null),
            ];
        })->all();
    }

    /** Approvals the portal lists as uploaded — we record that they exist, never the file. */
    private function approvals(array $profile): array
    {
        $byName = [
            'commencement certificate' => ['commencement_certificate'],
            'approved building plan/plotting plan' => ['approved_building_plan'],
            'approved building/plotting plan' => ['approved_building_plan'],
            'approved layout plan' => ['approved_layout_plan'],
            'area development plan' => ['area_development_plan'],
            'non agriculture (na) order and fire opinion from authority' => ['na_order', 'fire_opinion'],
            'airport' => ['airport_noc'],
            'environment' => ['environment_clearance'],
            'airport and environment' => ['airport_noc', 'environment_clearance'],
            'environment & airport' => ['airport_noc', 'environment_clearance'],
            'airport noc' => ['airport_noc'],
            'environment noc' => ['environment_clearance'],
            'noc-fire' => ['fire_noc'],
            'fire noc' => ['fire_noc'],
            'forest noc' => ['forest_noc'],
            'railway noc' => ['railway_noc'],
            'asi noc' => ['asi_noc'],
            'gas line noc' => ['gas_line_noc'],
            'high tension line noc' => ['high_tension_line_noc'],
        ];

        $documents = array_merge(
            $profile['projectDocuments'] ?? [],
            $profile['otherImportantDocuments']['Technical Documents'] ?? [],
            $profile['otherImportantDocuments']['NOC Documents'] ?? [],
        );

        $approvals = [];

        foreach ($documents as $doc) {
            if (! ($doc['available'] ?? false)) {
                continue;
            }

            $label = trim((string) ($doc['name'] ?? ''));

            foreach ($byName[Str::lower($label)] ?? [] as $type) {
                $block = filled($doc['blockName'] ?? null) ? $this->text($doc['blockName'], 100) : null;
                $approvals[$type.'|'.$block] = ['approval_type' => $type, 'block_name' => $block, 'name_on_portal' => $label];
            }
        }

        return array_values($approvals);
    }

    /** @return list<string> */
    private function amenityLabels(array $profile, array $summary): array
    {
        $fromProfile = collect($profile['commonAmenities'] ?? [])->where('available', true)->pluck('name');

        return ($fromProfile->isNotEmpty() ? $fromProfile : collect($summary['commonAmenities'] ?? []))
            ->map(fn ($l) => trim((string) $l))->filter()->unique()->values()->all();
    }

    /** @return list<array{lat: float, lng: float}> */
    private function boundary(array $points): array
    {
        return collect($points)
            ->filter(fn ($p) => is_numeric($p['lat'] ?? null) && is_numeric($p['lng'] ?? null))
            ->map(fn ($p) => ['lat' => (float) $p['lat'], 'lng' => (float) $p['lng']])
            ->values()->all();
    }

    /** @param list<array{lat: float, lng: float}> $points */
    private function centroid(array $points): ?array
    {
        if ($points === []) {
            return null;
        }

        return [
            'lat' => round(array_sum(array_column($points, 'lat')) / count($points), 6),
            'lng' => round(array_sum(array_column($points, 'lng')) / count($points), 6),
        ];
    }

    private function projectType(?string $portal): string
    {
        $type = Str::lower((string) $portal);

        return match (true) {
            str_contains($type, 'mixed') => 'mixed_use',
            str_contains($type, 'plot') => 'plotted',
            str_contains($type, 'villa') || str_contains($type, 'bungalow') => 'villa',
            str_contains($type, 'township') => 'township',
            str_contains($type, 'industrial') => 'industrial',
            str_contains($type, 'commercial') => 'commercial',
            str_contains($type, 'residential') => 'residential',
            default => 'other',
        };
    }

    private function applicationType(string $portal): ?string
    {
        return match (Str::lower($portal)) {
            'registration' => 'registration',
            'extension' => 'extension',
            'alteration' => 'alteration',
            'modification' => 'modification',
            'correction' => 'correction',
            'transfer' => 'transfer',
            'deregistration' => 'deregistration',
            default => null,
        };
    }

    /**
     * Construction status from evidence, not from the portal's registration category:
     * every block has BU/OC → completed; start date in the future → upcoming;
     * an extension was granted → extended; otherwise ongoing.
     */
    private function derivedStatus(bool $allBlocksHaveBu, ?string $startDate, bool $extended): string
    {
        return match (true) {
            $allBlocksHaveBu => 'completed',
            $startDate !== null && $startDate > now()->toDateString() => 'upcoming',
            $extended => 'extended',
            default => 'ongoing',
        };
    }

    /** typeDetails rows → inventory per block and unit type. */
    private function inventory(array $typeDetails): array
    {
        $asOf = $this->date($typeDetails['asOn'] ?? null);

        if (! $asOf) {
            return [];
        }

        return collect($typeDetails['rows'] ?? [])->map(fn ($r) => [
            'tower_name' => $r['block'] ?? null,
            'unit_type' => $r['unitType'] ?? null,
            'total_units' => $this->positiveInt($r['totalUnits'] ?? null),
            'booked_units' => is_numeric($r['bookedUnits'] ?? null) ? (int) $r['bookedUnits'] : null,
            'available_units' => is_numeric($r['unbookedUnits'] ?? null) ? (int) $r['unbookedUnits'] : null,
            'as_of_date' => $asOf,
        ])->values()->all();
    }

    /** Unit-level booking status where the promoter published it. */
    private function units(array $progress): array
    {
        $asOf = $this->date($progress['unitWiseBookingStatus']['submittedOn'] ?? null);

        if (! $asOf) {
            return [];
        }

        return collect($progress['blockBookingDetails'] ?? [])
            ->filter(fn ($u) => filled($u['unitNumber'] ?? null))
            ->map(fn ($u) => [
                'tower_name' => $this->text($u['blockName'] ?? '', 80),
                'unit_no' => $this->text($u['unitNumber'], 100),
                'unit_type' => filled($u['usage'] ?? null) ? $this->text($u['usage'], 80) : null,
                'carpet_area_sqm' => $this->number($u['carpetAreaSqMt'] ?? null),
                'balcony_area_sqm' => $this->number($u['exclusiveBalconyVerandaOpenTerraceSqMt'] ?? null),
                'booking_status' => match (Str::upper((string) ($u['status'] ?? ''))) {
                    'BOOKED', 'SOLD' => 'booked',
                    'UNBOOKED', 'AVAILABLE', 'UNSOLD' => 'available',
                    'BLOCKED' => 'blocked',
                    default => 'unknown',
                },
                'agreement_date' => $this->date($u['dateOfAgreement'] ?? null),
                'encumbrance_status' => filled($u['encumbranceStatus'] ?? null) ? $this->text($u['encumbranceStatus'], 60) : null,
                'as_of_date' => $asOf,
            ])
            ->unique(fn ($u) => $u['tower_name'].'|'.$u['unit_no'])
            ->values()->all();
    }

    /** "[www.shivalikgroup.com](https://www.shivalikgroup.com)" (markdown link from the scraper) → the URL. */
    private function url(mixed $value): ?string
    {
        $value = trim((string) $value);

        if (preg_match('/^\[[^\]]*\]\(([^)\s]+)\)$/', $value, $m)) {
            $value = $m[1];
        }

        return $value !== '' && ! in_array(Str::lower($value), ['na', 'n/a', 'nil', 'none', '-', 'null'], true) ? mb_substr($value, 0, 255) : null;
    }

    /**
     * What the promoter DECLARED about its group on GujRERA (unverified): scalars only — the group
     * certificate is a file and was reduced to {name, available} by the sanitizer.
     *
     * @return array<string, scalar>|null
     */
    private function groupProfile(array $group): ?array
    {
        $profile = collect($group)
            ->filter(fn ($v) => is_scalar($v) && trim((string) $v) !== '')
            ->map(fn ($v) => is_string($v) ? trim($v) : $v)
            ->all();

        if (isset($profile['websiteUrl'])) {
            $profile['websiteUrl'] = $this->url($profile['websiteUrl']);
        }

        return array_filter($profile, fn ($v) => $v !== null) ?: null;
    }

    /** Portal free text: whitespace collapsed (it contains line breaks) and cut to the column length. */
    private function text(mixed $value, int $max): string
    {
        return mb_substr(trim(preg_replace('/\s+/', ' ', (string) $value)), 0, $max);
    }

    /** Estimated cost and the designated (escrow) bank — the account number arrives separately, encrypted. */
    private function financials(array $summary): ?array
    {
        $bank = $summary['collectionBankDetails'] ?? null;
        $cost = $this->number($summary['promoterDetails']['projectEstimatedCost'] ?? null);

        if (! $bank && ! $cost) {
            return null;
        }

        return [
            'estimated_project_cost' => $cost,
            'designated_bank_name' => isset($bank['bankName']) ? trim($bank['bankName']) : null,
            'designated_ifsc' => filled($bank['ifscCode'] ?? null) ? Str::upper($this->text($bank['ifscCode'], 20)) : null,
            'loan_pct_of_cost' => ($pct = $this->number($summary['promoterDetails']['percentageLoanAgainstEstimatedCost'] ?? null)) !== null && $pct >= 0 && $pct <= 100 ? $pct : null,
        ];
    }

    /** Accepts 'd-m-Y' (profile) and 'Y-m-d' (status lists). */
    private function date(mixed $value): ?string
    {
        if (! is_string($value) || trim($value) === '') {
            return null;
        }

        foreach (['!d-m-Y', '!Y-m-d'] as $format) {
            try {
                $date = CarbonImmutable::createFromFormat($format, trim($value));
            } catch (\Throwable) {
                continue;
            }

            // Reject overflowed dates such as 31-02-2020.
            if ($date && $date->format(ltrim($format, '!')) === trim($value)) {
                return $date->toDateString();
            }
        }

        return null;
    }

    private function number(mixed $value): ?float
    {
        return is_numeric($value) ? (float) $value : null;
    }

    private function positiveInt(mixed $value): ?int
    {
        return is_numeric($value) && (int) $value > 0 ? (int) $value : null;
    }

    private function yesNo(mixed $value): ?bool
    {
        return match (Str::upper(trim((string) $value))) {
            'YES', 'Y', 'TRUE' => true,
            'NO', 'N', 'NIL', 'FALSE' => false,
            default => null,
        };
    }

    private function pincode(?string $address): ?string
    {
        return $address && preg_match('/\b(\d{6})\b/', $address, $m) ? $m[1] : null;
    }
}
