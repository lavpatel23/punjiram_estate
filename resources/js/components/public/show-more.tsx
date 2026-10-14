import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Shows the first few of a long list and keeps the rest one click away, so a builder with twenty
 * registrations does not bury everything under it.
 */
export function ShowMore({
    items,
    initial = 3,
    noun = 'entries',
    as: As = 'div',
    className,
}: {
    items: ReactNode[];
    initial?: number;
    /** Plural noun for the button: "Show all 21 registrations". */
    noun?: string;
    /** Element the toggle is wrapped in — `li` when the list around it is a <ul>/<ol>. */
    as?: 'div' | 'li';
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const hidden = items.length - initial;

    return (
        <>
            {(open ? items : items.slice(0, initial)).map((item, i) => (
                <Fragmentish key={i}>{item}</Fragmentish>
            ))}
            {hidden > 0 && (
                <As className={cn('flex justify-center p-3', className)}>
                    <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/12 bg-surface px-5 text-sm font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700"
                    >
                        {open ? 'Show fewer' : `Show all ${items.length} ${noun}`}
                        <ChevronDown className={cn('size-4 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
                    </button>
                </As>
            )}
        </>
    );
}

/** Keeps each item's own key from the caller while giving the list a stable position key. */
function Fragmentish({ children }: { children: ReactNode }) {
    return <>{children}</>;
}
