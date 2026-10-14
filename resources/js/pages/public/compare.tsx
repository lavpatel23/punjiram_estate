import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowUpRight, Check, Copy, GitCompareArrows, Plus, Save, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { PageHero } from '@/components/public/page-hero';
import { EmptyState } from '@/components/shared/empty-state';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';
import type { DeveloperStrip, ProjectCardData } from '@/types/public';

interface Choice {
    slug: string;
    name: string;
    hint: string | null;
}

interface Props {
    type: 'project' | 'developer';
    items: (ProjectCardData | (DeveloperStrip & { city: string | null }))[];
    rows: { label: string; source: string | null; values: (string | null)[] }[];
    savedId: string | null;
    shareUrl: string | null;
    choices: Choice[];
}

/** Side-by-side, factual only — no "winner" highlighting (requirements §2). */
export default function Compare({ type, items, rows, savedId, shareUrl, choices }: Props) {
    const { auth, compare } = usePage().props;
    const [copied, setCopied] = useState(false);
    const plural = type === 'project' ? 'projects' : 'developers';
    const title = `Compare ${plural}`;

    return (
        <PublicLayout>
            <Head title={title}>
                <meta name="robots" content="noindex" />
            </Head>

            <div className="mx-auto max-w-[1320px] px-6 pt-6">
                <Breadcrumbs items={[{ label: title, href: null }]} />
            </div>

            <PageHero
                className="md:pt-8"
                eyebrow={
                    <>
                        <GitCompareArrows className="size-4" aria-hidden /> {savedId ? 'Saved comparison' : 'Side by side'}
                    </>
                }
                title={title}
                description="Facts side by side, each with its source. We don't rank or score them."
                actions={
                    <>
                        {items.length >= 2 &&
                            (shareUrl ? (
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        void navigator.clipboard?.writeText(shareUrl);
                                        setCopied(true);
                                    }}
                                    aria-live="polite"
                                >
                                    {copied ? <Check /> : <Copy />} {copied ? 'Link copied' : 'Copy share link'}
                                </Button>
                            ) : (
                                <Button onClick={() => router.post(route('compare.save', plural))}>
                                    <Save /> {auth.user ? 'Save comparison' : 'Get share link'}
                                </Button>
                            ))}
                        <Button asChild variant="ghost">
                            <Link href={route('compare.show', type === 'project' ? 'developers' : 'projects')}>
                                Compare {type === 'project' ? 'developers' : 'projects'} instead
                            </Link>
                        </Button>
                    </>
                }
            />

            <div className="mx-auto max-w-[1320px] px-3 sm:px-6">
                {!savedId && <Picker type={type} items={items} choices={choices} max={compare.max} />}

                {items.length < 2 ? (
                    <div className="animate-rise [animation-delay:.3s]">
                        <EmptyState
                            icon={GitCompareArrows}
                            title={`Pick at least two ${plural}`}
                            description={`Pick them above, or use the Compare button on any ${type} page — up to ${compare.max} at a time.`}
                            action={
                                <Button asChild variant="secondary">
                                    <Link href={type === 'project' ? route('properties.index') : route('developers.index')}>Browse {plural}</Link>
                                </Button>
                            }
                        />
                    </div>
                ) : (
                    <div className="animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-float)] [animation-delay:.35s]">
                        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} table`}>
                            <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm">
                                <thead>
                                    <tr>
                                        <th
                                            className="sticky left-0 z-10 w-36 border-b border-r border-ink-900/[0.07] bg-surface px-4 py-5 align-bottom text-xs font-semibold uppercase tracking-wider text-ink-400 sm:w-56 sm:px-6"
                                            scope="col"
                                        >
                                            {savedId ? 'Saved comparison' : <span className="sr-only">Fact</span>}
                                        </th>
                                        {items.map((item, i) => (
                                            <th
                                                key={'slug' in item ? item.slug : ''}
                                                className="min-w-[180px] border-b border-ink-900/[0.07] px-4 py-5 align-top font-normal sm:px-6"
                                                scope="col"
                                            >
                                                <span className="block animate-rise" style={{ animationDelay: `${0.45 + i * 0.08}s` }}>
                                                    <Link
                                                        href={
                                                            type === 'project'
                                                                ? route('projects.show', item.slug)
                                                                : route('developers.show', item.slug)
                                                        }
                                                        className={cn(
                                                            'group inline-flex items-start gap-1.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-ink-900 transition-colors hover:text-brand-700',
                                                        )}
                                                    >
                                                        {item.name}
                                                        <ArrowUpRight
                                                            className="mt-1 size-4 shrink-0 text-brand-700 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                                            aria-hidden
                                                        />
                                                    </Link>
                                                    <span className="mt-2 block">
                                                        {'rera' in item && item.rera ? (
                                                            <VerificationBadge
                                                                status={item.rera.status}
                                                                source={{
                                                                    name: 'GujRERA portal',
                                                                    url: item.rera.sourceUrl,
                                                                    checkedAt: item.rera.checkedAt,
                                                                }}
                                                            />
                                                        ) : 'verificationStatus' in item ? (
                                                            <VerificationBadge status={item.verificationStatus} />
                                                        ) : null}
                                                    </span>
                                                </span>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((row, r) => (
                                        <tr key={row.label} className="group/row">
                                            <th
                                                scope="row"
                                                className={cn(
                                                    'sticky left-0 z-10 border-r border-ink-900/[0.07] px-4 py-4 align-top font-semibold text-ink-900 transition-colors group-hover/row:bg-canvas sm:px-6',
                                                    r % 2 ? 'bg-surface' : 'bg-[#faf7f0]',
                                                    r < rows.length - 1 && 'border-b',
                                                )}
                                            >
                                                {row.label}
                                                {row.source && (
                                                    <span className="mt-1 block text-xs font-normal text-ink-600">Source: {row.source}</span>
                                                )}
                                            </th>
                                            {row.values.map((v, i) => (
                                                <td
                                                    key={i}
                                                    className={cn(
                                                        'break-words border-ink-900/[0.07] px-4 py-4 align-top text-[15px] text-ink-900 transition-colors group-hover/row:bg-canvas sm:px-6',
                                                        r % 2 ? 'bg-surface' : 'bg-[#faf7f0]',
                                                        r < rows.length - 1 && 'border-b',
                                                        v === null && 'text-ink-400',
                                                    )}
                                                >
                                                    {v ?? '—'}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}

/**
 * Pick what to compare without leaving the page: the chosen items as chips, plus a search
 * over everything published. Matches come from the server (`choices`) on a partial reload.
 */
function Picker({ type, items, choices, max }: { type: 'project' | 'developer'; items: Props['items']; choices: Choice[]; max: number }) {
    const [q, setQ] = useState('');
    const first = useRef(true);
    const plural = type === 'project' ? 'projects' : 'developers';
    const full = items.length >= max;

    useEffect(() => {
        // The first list arrives with the page; only a typed search needs a round trip.
        if (first.current) {
            first.current = false;
            return;
        }
        const timer = setTimeout(() => router.reload({ only: ['choices'], data: { add_q: q || undefined } }), 300);
        return () => clearTimeout(timer);
    }, [q]);

    const toggle = (slug: string) => router.post(route('compare.toggle', [plural, slug]), {}, { preserveScroll: true, preserveState: true });

    return (
        <section
            className="mb-6 animate-rise rounded-[28px] border border-ink-900/[0.07] bg-surface p-4 shadow-[var(--shadow-card)] [animation-delay:.25s] sm:p-6"
            aria-label={`Choose ${plural} to compare`}
        >
            <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink-900">
                    {items.length} of {max} {plural} picked
                </p>
                {items.length > 0 && (
                    <button
                        type="button"
                        onClick={() => router.post(route('compare.clear', plural), {}, { preserveScroll: true })}
                        className="text-sm font-semibold text-ink-600 underline-offset-4 hover:text-ink-900 hover:underline"
                    >
                        Clear all
                    </button>
                )}
            </div>

            {items.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                    {items.map((item) => (
                        <li
                            key={item.slug}
                            className="flex items-center gap-0.5 rounded-full border border-ink-900/[0.07] bg-canvas py-1 pl-3.5 text-sm font-medium text-ink-900"
                        >
                            <span className="max-w-[14rem] truncate">{item.name}</span>
                            <button
                                type="button"
                                onClick={() => toggle(item.slug)}
                                aria-label={`Remove ${item.name}`}
                                className="grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:text-ink-900"
                            >
                                <span className="grid size-6 place-items-center rounded-full transition-colors hover:bg-ink-900/[0.06]">
                                    <X className="size-3.5" />
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {full ? (
                <p className="mt-3 text-sm text-ink-600">That's the maximum. Remove one to swap in another {type}.</p>
            ) : (
                <div className="mt-4">
                    <label className="relative block sm:max-w-md">
                        <span className="sr-only">Search {plural}</span>
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={type === 'project' ? 'Search by project, developer or locality' : 'Search developers'}
                            className="pl-10"
                        />
                    </label>

                    {choices.length === 0 ? (
                        <p className="mt-3 text-sm text-ink-400">{q.trim() === '' ? `Nothing left to add.` : `No ${plural} match “${q}”.`}</p>
                    ) : (
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {choices.map((c) => (
                                <li key={c.slug}>
                                    <button
                                        type="button"
                                        onClick={() => toggle(c.slug)}
                                        className="group flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-canvas py-1.5 pl-3 pr-4 text-left text-sm transition-colors hover:border-brand-500 hover:bg-brand-50"
                                    >
                                        <Plus className="size-4 shrink-0 text-brand-700" aria-hidden />
                                        <span className="min-w-0">
                                            <span className="block max-w-[16rem] truncate font-medium text-ink-900">{c.name}</span>
                                            {c.hint && <span className="block max-w-[16rem] truncate text-xs text-ink-600">{c.hint}</span>}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </section>
    );
}
