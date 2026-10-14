import { cn } from '@/lib/utils';

/**
 * PUNJIRAM mark: a rounded forest-green tile with the "P" stroke, and the lower-case wordmark.
 * `compact` drops the wordmark on small screens, where the header also carries the city switcher.
 */
export function Logo({ className, inverted = false, compact = false }: { className?: string; inverted?: boolean; compact?: boolean }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight',
                inverted ? 'text-canvas' : 'text-brand-700',
                className,
            )}
        >
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" className="shrink-0">
                <rect width="30" height="30" rx="9" className={inverted ? 'fill-canvas' : 'fill-brand-700'} />
                <path
                    d="M9 21V9h7a4.5 4.5 0 0 1 0 9h-3.2"
                    fill="none"
                    className={inverted ? 'stroke-brand-700' : 'stroke-canvas'}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span className={cn(compact && 'hidden sm:inline')}>punjiram</span>
        </span>
    );
}
