import { usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { sectionFor } from '@/components/admin/nav';

/** Page title with an icon tile (reference design), optional description and actions. */
export function PageHeader({
    title,
    description,
    actions,
    icon,
    media,
    children,
}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    /** Defaults to the icon of the admin section the page belongs to. */
    icon?: LucideIcon;
    /** Replaces the icon tile, e.g. a developer logo. */
    media?: ReactNode;
    children?: ReactNode;
}) {
    const { url } = usePage();
    const Icon = icon ?? sectionFor(url.split('?')[0])?.icon;

    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
                {media ??
                    (Icon && (
                        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500" aria-hidden>
                            <Icon className="size-6" />
                        </span>
                    ))}
                <div className="min-w-0">
                    <h2 className="truncate text-xl font-bold sm:text-2xl">{title}</h2>
                    {description && <div className="mt-1 text-sm text-ink-400">{description}</div>}
                    {children}
                </div>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}
