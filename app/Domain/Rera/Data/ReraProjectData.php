<?php

namespace App\Domain\Rera\Data;

/**
 * State-neutral shape of one RERA project page. Dates are 'Y-m-d' strings, areas are in sq m.
 * Child lists are plain arrays; their keys are documented on each property.
 */
final class ReraProjectData
{
    /**
     * @param  array<string, mixed>  $registration  columns for rera_registrations (without ids)
     * @param  array<string, mixed>  $promoter  portal_ref, name, type, address, email, phone, status, registered_on, cin, llpin, incorporated_on, website, group_name, group_profile, address_parts{line1,district,state,pincode}
     * @param  list<array{name: string, role: string}>  $people  role: authorized_signatory | director | partner | designated_partner | proprietor | promoter
     * @param  list<array{type: string, name: string, registration_no: ?string}>  $professionals  type: architect | structural_engineer | contractor | agent
     * @param  list<array{application_no: string, type: string, applied_on: ?string, decision_date: ?string, status: string, extended_until: ?string}>  $applications
     * @param  list<array{complaint_no: string, filed_on: ?string}>  $complaints
     * @param  list<array{fiscal_year: string, quarter: int, period_start: string, period_end: string, progress_pct: ?float}>  $quarterlyReports
     * @param  list<array{fiscal_year: string, status: string, filed_on: ?string}>  $annualCompliance
     * @param  list<array{block_name: string, progress_pct: ?float, common_amenities_pct: ?float, progress_as_of: ?string, bu_oc_number: ?string, bu_oc_received_on: ?string}>  $blocks
     * @param  list<array{tower_name: ?string, unit_type: ?string, total_units: ?int, booked_units: ?int, available_units: ?int, as_of_date: string}>  $inventory
     * @param  list<array{tower_name: string, unit_no: string, unit_type: ?string, carpet_area_sqm: ?float, balcony_area_sqm: ?float, booking_status: string, agreement_date: ?string, encumbrance_status: ?string, as_of_date: string}>  $units
     * @param  array{estimated_project_cost: ?float, designated_bank_name: ?string, designated_ifsc: ?string, loan_pct_of_cost: ?float}|null  $financials
     * @param  list<array{approval_type: string, block_name: ?string, name_on_portal: string}>  $approvals
     * @param  list<array{application_type: string, submitted_on: ?string, has_architect_cert: bool, has_engineer_cert: bool, has_ca_cert: bool, has_form8: bool}>  $certificateSubmissions
     * @param  list<array{portal_project_ref: string, name: string, type: ?string, status: ?string, registration_no: ?string}>  $relatedProjects
     * @param  list<string>  $amenityLabels  portal labels of amenities marked available
     * @param  array{lat: float, lng: float}|null  $centroid
     * @param  array<string, mixed>  $project  hints for the draft project: name, project_type, website, taluka, district, pincode, address, locality_hint
     */
    public function __construct(
        public readonly string $registrationNumber,
        public readonly string $portalProjectRef,
        public readonly string $sourceUrl,
        public readonly array $registration,
        public readonly array $promoter,
        public readonly array $people = [],
        public readonly array $professionals = [],
        public readonly array $applications = [],
        public readonly array $complaints = [],
        public readonly array $quarterlyReports = [],
        public readonly array $annualCompliance = [],
        public readonly array $blocks = [],
        public readonly array $inventory = [],
        public readonly array $units = [],
        public readonly ?array $financials = null,
        public readonly array $approvals = [],
        public readonly array $certificateSubmissions = [],
        public readonly array $relatedProjects = [],
        public readonly array $amenityLabels = [],
        public readonly ?array $centroid = null,
        public readonly array $project = [],
    ) {}
}
