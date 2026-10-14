import { router, usePage } from '@inertiajs/react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/**
 * PUNJIRAM lists more than one city, so the header carries the choice. Switching remembers it for
 * every listing; on a filtered list we land on the new city's projects, because a locality filter
 * belongs to the city it came from.
 */
export function CitySwitcher({ className }: { className?: string }) {
    const { cities, city } = usePage().props;
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
        const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', esc);
        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', esc);
        };
    }, [open]);

    if (!city || cities.length < 2) return null;

    const choose = (slug: string) => {
        setOpen(false);
        if (slug !== city.slug) router.post(route('city.switch', slug), {}, { preserveScroll: true });
    };

    return (
        <div ref={box} className={cn('relative', className)}>
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/[0.07] bg-surface/70 px-3.5 text-[15px] font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700"
            >
                <MapPin className="size-4 text-brand-700" aria-hidden />
                <span className="max-w-[9rem] truncate">{city.name}</span>
                <ChevronDown className={cn('size-4 text-ink-400 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
            </button>

            {open && (
                <ul
                    role="listbox"
                    aria-label="Choose a city"
                    className="absolute right-0 z-50 mt-2 w-56 animate-rise overflow-hidden rounded-[20px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-float)] [animation-duration:.3s]"
                >
                    {cities.map((c) => (
                        <li key={c.slug}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={c.slug === city.slug}
                                onClick={() => choose(c.slug)}
                                className={cn(
                                    'flex min-h-11 w-full items-center justify-between gap-2 rounded-[14px] px-3 text-left text-[15px] transition-colors',
                                    c.slug === city.slug
                                        ? 'bg-brand-50 font-semibold text-brand-700'
                                        : 'text-ink-600 hover:bg-canvas hover:text-ink-900',
                                )}
                            >
                                {c.name}
                                {c.slug === city.slug && <Check className="size-4" aria-hidden />}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
