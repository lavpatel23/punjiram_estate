import type { Config } from 'ziggy-js';

export type VerificationStatus =
    'verified' | 'source_available' | 'developer_provided' | 'under_review' | 'public_record' | 'disputed' | 'unverified' | 'rejected';

export interface AuthUser {
    id: string;
    name: string;
    email: string | null;
    type: 'buyer' | 'developer' | 'admin' | 'system';
    isStaff: boolean;
    roles: string[];
    permissions: string[];
}

export interface CityOption {
    name: string;
    slug: string;
}

export interface SharedProps {
    app: { name: string };
    /** The city being browsed, and the ones the header can switch to. */
    city: CityOption | null;
    cities: CityOption[];
    auth: { user: AuthUser | null };
    flash: { success: string | null; error: string | null };
    compare: { project: { slug: string; name: string }[]; developer: { slug: string; name: string }[]; max: number };
    saved: { project: string[]; developer: string[] } | null;
    consent: { text: string; version: string };
    ziggy: Config & { location: string };
    errors: Record<string, string>;
    [key: string]: unknown;
}

declare module '@inertiajs/core' {
    interface PageProps extends SharedProps {}
}
