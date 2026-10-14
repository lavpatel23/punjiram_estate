import { Link } from '@inertiajs/react';

import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) {
        return page.total > 0 ? <p className="mt-3 text-sm text-ink-400">{page.total} result(s)</p> : null;
    }

    return (
        <nav className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Pagination">
            <p className="text-ink-400">
                {page.from}–{page.to} of {page.total}
            </p>
            <div className="flex flex-wrap gap-1">
                {page.links.map((link, i) => {
                    const label = link.label.replace('&laquo;', '‹').replace('&raquo;', '›');
                    return link.url ? (
                        <Link
                            key={i}
                            href={link.url}
                            preserveScroll
                            className={cn(
                                'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-4 transition-colors duration-300',
                                link.active
                                    ? 'border-brand-700 bg-brand-700 font-semibold text-canvas'
                                    : 'border-ink-900/12 bg-surface hover:border-brand-500 hover:text-brand-700',
                            )}
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    ) : (
                        <span
                            key={i}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ink-900/[0.07] px-4 text-ink-400"
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    );
                })}
            </div>
        </nav>
    );
}
