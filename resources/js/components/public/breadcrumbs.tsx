import { Link } from '@inertiajs/react';

export interface Crumb {
    label: string;
    href: string | null;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
    return (
        <nav aria-label="Breadcrumb" className="animate-rise text-sm text-ink-400">
            <ol className="flex flex-wrap items-center gap-2">
                <li>
                    <Link href={route('home')} className="transition-colors hover:text-brand-700">
                        Home
                    </Link>
                </li>
                {items.map((c) => (
                    <li key={c.label} className="flex items-center gap-2">
                        <span aria-hidden>/</span>
                        {c.href ? (
                            <Link href={c.href} className="transition-colors hover:text-brand-700">
                                {c.label}
                            </Link>
                        ) : (
                            <span aria-current="page" className="text-ink-900">
                                {c.label}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
