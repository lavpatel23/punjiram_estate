import type { SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

/** Native select styled like the inputs — accessible and works on every phone. */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <select
            className={cn(
                'h-11 w-full rounded-[var(--radius-field)] border border-ink-900/12 bg-surface px-4 text-[15px] text-ink-900 transition-colors duration-300 hover:border-ink-900/25 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100/60 aria-[invalid=true]:border-red-500',
                className,
            )}
            {...props}
        >
            {children}
        </select>
    );
}
