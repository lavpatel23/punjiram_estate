import { Head, Link } from '@inertiajs/react';
import { ArrowRight, GitCompareArrows } from 'lucide-react';

import { EmptyState } from '@/components/shared/empty-state';
import AccountLayout from '@/layouts/account-layout';
import { formatDate } from '@/lib/utils';

export default function Comparisons({ comparisons }: { comparisons: { id: string; type: string; names: string[]; createdAt: string | null }[] }) {
    return (
        <AccountLayout title="Saved comparisons">
            <Head title="Saved comparisons" />
            {comparisons.length === 0 ? (
                <EmptyState
                    icon={GitCompareArrows}
                    title="No saved comparisons"
                    description="Compare two to four projects or developers, then choose Save comparison."
                />
            ) : (
                <ul className="overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface">
                    {comparisons.map((c) => (
                        <li key={c.id} className="reveal-on-scroll border-b border-ink-900/[0.07] last:border-0">
                            <Link
                                href={route('compare.saved', c.id)}
                                className="group flex items-center gap-4 px-5 py-5 transition-colors duration-300 hover:bg-canvas sm:px-7"
                            >
                                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-700/[0.07] text-brand-700">
                                    <GitCompareArrows className="size-[18px]" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-display text-lg font-semibold tracking-tight text-ink-900 group-hover:text-brand-700">
                                        {c.names.join(' vs ')}
                                    </span>
                                    <span className="mt-0.5 block text-sm text-ink-600">
                                        {c.type === 'project' ? 'Projects' : 'Developers'} · {formatDate(c.createdAt)}
                                    </span>
                                </span>
                                <ArrowRight
                                    className="size-4 shrink-0 text-brand-700 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1"
                                    aria-hidden
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </AccountLayout>
    );
}
