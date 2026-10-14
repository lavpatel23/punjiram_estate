import type { VerificationStatus } from '@/types';

export interface DeveloperImage {
    id: number;
    url: string;
    caption: string | null;
    width: number | null;
    height: number | null;
    sourceKind: string;
}

export interface DeveloperPerson {
    id: number;
    name: string;
    role: string;
    roleLabel: string;
    designation: string | null;
    entityId: number | null;
    entity: string | null;
    isHighlighted: boolean;
    displayOrder: number;
    appointedOn: string | null;
    bio: string | null;
    din: string | null;
    linkedin: string | null;
    photo: string | null;
    fromRera: boolean;
    verificationStatus: VerificationStatus;
}

export interface Contact {
    id?: number;
    contact_type: string;
    label: string | null;
    phone: string | null;
    email: string | null;
    whatsapp: string | null;
    is_public: boolean;
}

export interface Membership {
    id?: number;
    organisation: string;
    membership_no: string | null;
    valid_from: string | null;
    valid_to: string | null;
    verification_status: string;
}

export interface Award {
    id?: number;
    title: string;
    awarded_by: string | null;
    award_year: number | null;
    project_id: number | null;
    source_url: string | null;
    verification_status: string;
}

export interface DeveloperOptions {
    roles: string[];
    contactTypes: string[];
    imageSources: string[];
}

export const humanize = (v: string) => v.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
