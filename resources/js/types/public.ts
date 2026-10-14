import type { VerificationStatus } from '@/types';

export interface DeveloperStats {
    total: number;
    completed: number;
    ongoing: number;
    upcoming: number;
    extended: number;
    onTime: number;
    late: number;
    everExtended: number;
    currentlyDelayed: number;
    avgDelayDays: number | null;
    reraRegistrations: number;
    complaints: number;
    legalCases: number;
    firstYear: number | null;
    computedAt: string | null;
}

export interface DeveloperStrip {
    slug: string;
    name: string;
    verificationStatus: VerificationStatus;
    logo: string | null;
    stats: DeveloperStats | null;
}

export interface ProjectCardData {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    locality: string | null;
    city: string | null;
    type: string;
    status: string;
    bhk: number[];
    unitTypes: string[];
    priceMin: number | null;
    priceMax: number | null;
    priceOnRequest: boolean;
    carpetSqftMin: number | null;
    carpetSqftMax: number | null;
    possession: string | null;
    cover: string | null;
    latitude: number | null;
    longitude: number | null;
    rera: { number: string; status: VerificationStatus; checkedAt: string | null; sourceUrl: string; extensions: number } | null;
    developer: DeveloperStrip | null;
}

export interface Source {
    name: string;
    url: string | null;
    checkedAt: string | null;
}
