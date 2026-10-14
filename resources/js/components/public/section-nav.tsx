import { useEffect, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Sticky glass pill of in-page links; the section in view is highlighted as you scroll. */
export function SectionNav({ sections, className }: { sections: { id: string; label: string }[]; className?: string }) {
    const [active, setActive] = useState(sections[0]?.id);

    useEffect(() => {
        const visible = new Map<string, number>();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => (e.isIntersecting ? visible.set(e.target.id, e.boundingClientRect.top) : visible.delete(e.target.id)));
                const first = sections.find((s) => visible.has(s.id));
                if (first) setActive(first.id);
            },
            { rootMargin: '-120px 0px -55% 0px' },
        );
        sections.forEach((s) => {
            const el = document.getElementById(s.id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [sections]);

    return (
        <nav aria-label="On this page" className={cn('sticky top-[84px] z-30 py-2', className)}>
            <ul className="glass flex gap-1 overflow-x-auto rounded-full p-1.5 text-sm shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [scrollbar-width:none]">
                {sections.map((s) => (
                    <li key={s.id} className="shrink-0">
                        <a
                            href={`#${s.id}`}
                            aria-current={active === s.id ? 'true' : undefined}
                            className={cn(
                                'block rounded-full px-4 py-2 transition-colors duration-300',
                                active === s.id ? 'bg-brand-700 font-semibold text-canvas' : 'text-ink-600 hover:text-brand-700',
                            )}
                        >
                            {s.label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/** A page section: display title (with optional eyebrow), entering as it scrolls into view. */
export function Section({
    id,
    title,
    eyebrow,
    children,
    aside,
    className,
}: {
    id: string;
    title: string;
    eyebrow?: string;
    children: ReactNode;
    aside?: ReactNode;
    className?: string;
}) {
    return (
        <section id={id} className={cn('scroll-mt-40 border-t border-ink-900/[0.08] py-14 first:border-0 md:py-16', className)}>
            <div className="reveal-on-scroll mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                    {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[.12em] text-brand-700">{eyebrow}</p>}
                    <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900 md:text-[40px] md:leading-[1.05]">{title}</h2>
                </div>
                {aside}
            </div>
            <div className="reveal-on-scroll">{children}</div>
        </section>
    );
}
