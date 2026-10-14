import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * A section that stays shut until it is wanted. Built on <details>, so it works without
 * JavaScript, is reachable from the keyboard and is searchable by the browser's find-in-page.
 */
export function Disclosure({
    summary,
    aside,
    children,
    defaultOpen = false,
    className,
    tone = 'surface',
}: {
    /** What the row says when closed. */
    summary: ReactNode;
    /** Right-hand side of the row — a score, a count. */
    aside?: ReactNode;
    children: ReactNode;
    defaultOpen?: boolean;
    className?: string;
    tone?: 'surface' | 'canvas';
}) {
    return (
        <details
            open={defaultOpen}
            className={cn(
                'group overflow-hidden rounded-[28px] border border-ink-900/[0.07]',
                tone === 'surface' ? 'bg-surface' : 'bg-canvas',
                className,
            )}
        >
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-4 transition-colors hover:bg-ink-900/[0.03] sm:px-6 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">{summary}</span>
                {aside}
                <ChevronDown className="size-5 shrink-0 text-ink-400 transition-transform duration-300 group-open:rotate-180" aria-hidden />
            </summary>
            <div className="border-t border-ink-900/[0.07] px-5 py-4 sm:px-6">{children}</div>
        </details>
    );
}
