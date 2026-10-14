import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Opening block of a public page in the homepage language: an eyebrow chip, oversized display title,
 * a calm description and actions — entering one after another.
 */
export function PageHero({
    eyebrow,
    title,
    description,
    actions,
    aside,
    children,
    className,
}: {
    eyebrow?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    /** Right-hand column (image, stats card …); stacks under the text on phones. */
    aside?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <section className={cn('mx-auto max-w-[1320px] px-6 pb-10 pt-8 md:pt-12', className)}>
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 lg:max-w-[820px]">
                    {eyebrow && (
                        <p className="mb-6 inline-flex animate-rise items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]">
                            {eyebrow}
                        </p>
                    )}
                    <h1 className="animate-rise font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.04em] [overflow-wrap:anywhere] text-ink-900 [animation-delay:.12s] sm:text-[60px] lg:text-[76px]">
                        {title}
                    </h1>
                    {description && (
                        <div className="mt-6 max-w-[620px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.22s]">
                            {description}
                        </div>
                    )}
                    {actions && <div className="mt-8 flex animate-rise flex-wrap items-center gap-3 [animation-delay:.32s]">{actions}</div>}
                    {children}
                </div>
                {aside && <div className="min-w-0 animate-rise [animation-delay:.3s] lg:w-[420px] lg:shrink-0">{aside}</div>}
            </div>
        </section>
    );
}

/** Fades and slides content in as it scrolls into view (falls back to visible where unsupported). */
export function Reveal({ children, className, as: As = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' | 'section' }) {
    return <As className={cn('reveal-on-scroll', className)}>{children}</As>;
}
