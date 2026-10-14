<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Where a fact or file came from (source hierarchy in the requirements). */
enum SourceKind: string
{
    use HasValues;

    case ReraPortal = 'rera_portal';
    case GovernmentPortal = 'government_portal';
    case Mca = 'mca';
    case CourtRecord = 'court_record';
    case DeveloperDocument = 'developer_document';
    case FieldInspection = 'field_inspection';
    case UserEvidence = 'user_evidence';
    case LicensedProvider = 'licensed_provider';
    case PublicSource = 'public_source';
    case News = 'news';
    case AdminEntry = 'admin_entry';
}
