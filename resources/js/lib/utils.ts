import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

export function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

/** Date and time, for logs: 14 Oct 2026, 10:42. */
export function formatDateTime(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

/** ₹ in Indian units: 1.2 Cr, 85 L. */
export function formatPrice(value: number | null | undefined): string {
    if (value === null || value === undefined) return 'Price on request';
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2).replace(/\.?0+$/, '')} Cr`;
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(2).replace(/\.?0+$/, '')} L`;
    return `₹${value.toLocaleString('en-IN')}`;
}

/** "2018-10-30" → "Oct 2018" (possession / completion dates are shown to the month). */
export function formatMonth(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' }).format(new Date(value));
}

/** [2, 3, 3.5] → "2, 3, 3.5 BHK" */
export function bhkLabel(bhk: number[]): string | null {
    return bhk.length ? `${bhk.join(', ')} BHK` : null;
}

export function priceRange(min: number | null, max: number | null, onRequest: boolean): string {
    if (onRequest || min === null) return 'Price on request';
    return max && max !== min ? `${formatPrice(min)} – ${formatPrice(max)}` : formatPrice(min);
}

export function statusLabel(status: string): string {
    return (
        {
            completed: 'Ready to move',
            ongoing: 'Under construction',
            extended: 'Under construction (extended)',
            upcoming: 'Upcoming',
            lapsed: 'Lapsed',
            revoked: 'Revoked',
            on_hold: 'On hold',
        }[status] ?? status
    );
}

/** 1 sq m = 10.7639 sq ft */
export function sqmToSqft(sqm: number): number {
    return Math.round(sqm * 10.7639);
}
