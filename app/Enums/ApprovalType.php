<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/**
 * Approvals / NOCs the RERA portal lists as on record (rera_approvals_on_record.approval_type).
 * Stored as a string so new portal NOC types only need a new case here, not a schema change.
 */
enum ApprovalType: string
{
    use HasValues;

    case CommencementCertificate = 'commencement_certificate';
    case ApprovedBuildingPlan = 'approved_building_plan';
    case ApprovedLayoutPlan = 'approved_layout_plan';
    case AreaDevelopmentPlan = 'area_development_plan';
    case NaOrder = 'na_order';
    case FireOpinion = 'fire_opinion';
    case FireNoc = 'fire_noc';
    case AirportNoc = 'airport_noc';
    case EnvironmentClearance = 'environment_clearance';
    case ForestNoc = 'forest_noc';
    case RailwayNoc = 'railway_noc';
    case AsiNoc = 'asi_noc';
    case GasLineNoc = 'gas_line_noc';
    case HighTensionLineNoc = 'high_tension_line_noc';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::CommencementCertificate => 'Commencement certificate (CC)',
            self::ApprovedBuildingPlan => 'Approved building / plotting plan',
            self::ApprovedLayoutPlan => 'Approved layout plan',
            self::AreaDevelopmentPlan => 'Area development plan',
            self::NaOrder => 'Non-agricultural (NA) order',
            self::FireOpinion => 'Fire opinion',
            self::FireNoc => 'Fire NOC',
            self::AirportNoc => 'Airport NOC',
            self::EnvironmentClearance => 'Environmental clearance',
            self::ForestNoc => 'Forest NOC',
            self::RailwayNoc => 'Railway NOC',
            self::AsiNoc => 'ASI (archaeology) NOC',
            self::GasLineNoc => 'Gas line NOC',
            self::HighTensionLineNoc => 'High-tension line NOC',
            self::Other => 'Other approval',
        };
    }
}
