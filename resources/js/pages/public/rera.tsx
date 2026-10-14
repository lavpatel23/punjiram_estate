import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, CircleCheck, ExternalLink, SearchX, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { ArchitectureArt } from '@/components/public/architecture-art';
import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { VerificationBadge } from '@/components/shared/verification-badge';
import PublicLayout from '@/layouts/public-layout';
import { cn, formatDate, formatMonth } from '@/lib/utils';
import type { VerificationStatus } from '@/types';
import type { Source } from '@/types/public';

interface Result {
    number: string;
    projectName: string;
    promoter: string | null;
    status: string | null;
    registeredOn: string | null;
    originalCompletion: string | null;
    revisedCompletion: string | null;
    extensions: number;
    verification: VerificationStatus;
    source: Source;
    projectSlug: string | null;
}

const ease = 'ease-[var(--ease-out-soft)]';

export default function Rera({
    number,
    searched,
    result,
    suggestions,
    portalUrl,
}: {
    number: string;
    searched: boolean;
    result: Result | null;
    suggestions: { number: string; projectName: string }[];
    portalUrl: string;
}) {
    const [value, setValue] = useState(number);
    const search = (n: string) => router.get(route('rera.search'), { number: n }, { preserveScroll: true });

    return (
        <PublicLayout>
            <Head title="Check a RERA registration number">
                <meta
                    name="description"
                    content="Look up a Gujarat RERA project registration number and see its dates, extensions and verification status."
                />
                <meta name="robots" content={searched ? 'noindex' : 'index'} />
            </Head>

            <section className="mx-auto max-w-[1320px] px-6 pb-16 pt-6">
                <Breadcrumbs items={[{ label: 'RERA check', href: null }]} />

                <div className="relative mt-8 md:mt-12">
                    <p className="mb-6 inline-flex animate-rise items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]">
                        <ShieldCheck className="size-4" aria-hidden /> Gujarat RERA lookup
                    </p>
                    <h1 className="max-w-[980px] animate-rise font-display text-[48px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 [animation-delay:.12s] sm:text-[72px] lg:text-[96px]">
                        Check a <span className="text-brand-700">RERA</span> number.
                    </h1>
                    <p className="mt-6 max-w-[560px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.22s]">
                        Paste a Gujarat RERA project registration number to see what we hold on record.
                    </p>

                    <form
                        onSubmit={(e: FormEvent) => {
                            e.preventDefault();
                            search(value);
                        }}
                        className="glass mt-10 max-w-[920px] animate-rise rounded-[32px] p-2.5 shadow-[var(--shadow-float)] [animation-delay:.34s]"
                    >
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <label className="flex min-w-0 flex-1 flex-col gap-1 rounded-[24px] border border-ink-900/[0.07] bg-surface px-5 py-3.5 transition-colors focus-within:border-brand-500">
                                <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">RERA registration number</span>
                                <input
                                    value={value}
                                    onChange={(e) => setValue(e.target.value)}
                                    placeholder="PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00645/091117"
                                    aria-label="RERA registration number"
                                    autoComplete="off"
                                    spellCheck={false}
                                    className="min-w-0 bg-transparent py-1 font-mono text-[15px] text-ink-900 outline-none placeholder:text-ink-400 sm:text-[17px]"
                                />
                            </label>
                            <button
                                type="submit"
                                disabled={value.trim().length < 6}
                                className={cn(
                                    'group inline-flex min-h-16 items-center justify-center gap-2.5 rounded-[24px] bg-brand-700 px-8 text-[17px] font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900 hover:shadow-[0_14px_30px_-12px_rgb(18_38_25/0.55)] disabled:pointer-events-none disabled:opacity-40',
                                    ease,
                                )}
                            >
                                Check
                                <ArrowRight
                                    className={cn('size-[18px] transition-transform duration-300 group-hover:translate-x-1', ease)}
                                    aria-hidden
                                />
                            </button>
                        </div>
                    </form>
                </div>

                <div className="mt-12 max-w-[920px]" aria-live="polite">
                    {result && (
                        <article className="relative animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-float)] [animation-delay:.1s]">
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_220px]">
                                <div className="min-w-0 p-6 sm:p-8">
                                    <p className="flex items-center gap-2 text-[13px] font-semibold text-brand-700">
                                        <CircleCheck className="size-4" aria-hidden /> RERA{' '}
                                        {result.verification === 'verified' ? 'verified' : 'registration'}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900 md:text-[40px] md:leading-[1.05]">
                                                {result.projectName}
                                            </h2>
                                            {result.promoter && <p className="mt-1.5 text-sm text-ink-600">Promoter: {result.promoter}</p>}
                                        </div>
                                        <VerificationBadge status={result.verification} source={result.source} size="md" />
                                    </div>
                                    <p className="mt-5 break-all rounded-2xl bg-canvas px-4 py-3 font-mono text-sm leading-normal text-ink-900">
                                        {result.number}
                                    </p>
                                    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                                        <Fact label="Status" value={result.status ?? '—'} />
                                        <Fact label="Registered" value={formatDate(result.registeredOn)} />
                                        <Fact
                                            label="Original completion"
                                            value={result.originalCompletion ? formatMonth(result.originalCompletion) : 'Being confirmed'}
                                        />
                                        <Fact label="Revised completion" value={formatMonth(result.revisedCompletion)} />
                                        <Fact label="Extensions" value={String(result.extensions)} />
                                        <Fact label="Last checked" value={formatDate(result.source.checkedAt)} />
                                    </dl>
                                    <div className="mt-8 flex flex-wrap gap-2">
                                        {result.projectSlug && (
                                            <Link
                                                href={route('projects.show', result.projectSlug)}
                                                className={cn(
                                                    'group inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-700 px-6 font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900',
                                                    ease,
                                                )}
                                            >
                                                View project and developer
                                                <ArrowRight
                                                    className={cn('size-4 transition-transform duration-300 group-hover:translate-x-1', ease)}
                                                    aria-hidden
                                                />
                                            </Link>
                                        )}
                                        {result.source.url && (
                                            <a
                                                href={result.source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink-900/12 bg-surface px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900/25 hover:bg-canvas"
                                            >
                                                Official GujRERA page <ExternalLink className="size-4" aria-hidden />
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <div className="relative hidden overflow-hidden md:block">
                                    <div className="absolute inset-0 animate-settle">
                                        <ArchitectureArt variant="tower" />
                                    </div>
                                </div>
                            </div>
                        </article>
                    )}

                    {searched && !result && (
                        <div className="animate-rise rounded-[32px] border border-ink-900/[0.07] bg-surface p-6 sm:p-8 [animation-delay:.1s]">
                            <p className="flex items-center gap-3 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900">
                                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas text-ink-600">
                                    <SearchX className="size-5" aria-hidden />
                                </span>
                                Not found in our reviewed records
                            </p>
                            <p className="mt-4 max-w-[620px] leading-relaxed text-ink-600">
                                This doesn't mean the project isn't registered — we may not have reviewed it yet. Check the official portal to be
                                sure.
                            </p>
                            {suggestions.length > 0 && (
                                <div className="mt-6">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Did you mean:</p>
                                    <ul className="mt-2 divide-y divide-ink-900/[0.07] border-y border-ink-900/[0.07]">
                                        {suggestions.map((s) => (
                                            <li key={s.number}>
                                                <button
                                                    type="button"
                                                    onClick={() => search(s.number)}
                                                    className="group flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-brand-700"
                                                >
                                                    <span className="min-w-0">
                                                        <span className="block font-semibold text-ink-900 group-hover:text-brand-700">
                                                            {s.projectName}
                                                        </span>
                                                        <span className="block break-all font-mono text-xs text-ink-600">{s.number}</span>
                                                    </span>
                                                    <ArrowRight
                                                        className={cn(
                                                            'size-4 shrink-0 text-brand-700 transition-transform duration-300 group-hover:translate-x-1',
                                                            ease,
                                                        )}
                                                        aria-hidden
                                                    />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <a
                                href={portalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                            >
                                Search on GujRERA <ArrowUpRight className="size-4" aria-hidden />
                            </a>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0">
            <dt className="text-xs uppercase tracking-wider text-ink-400">{label}</dt>
            <dd className="mt-1 font-display text-lg font-semibold tracking-tight text-ink-900">{value}</dd>
        </div>
    );
}
