import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { BADGES } from '@/components/shared/verification-badge';
import { VerificationBadge } from '@/components/shared/verification-badge';
import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';
import type { VerificationStatus } from '@/types';

const TITLES: Record<string, string> = {
    about: 'About PUNJIRAM',
    'how-we-verify': 'How we verify',
    methodology: 'Track record methodology',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
};

const EYEBROWS: Record<string, string> = {
    about: 'About us',
    'how-we-verify': 'Verification',
    methodology: 'Methodology',
    privacy: 'Legal',
    terms: 'Legal',
};

/** Editorial long-form rhythm: a lead paragraph, then calm body copy at a readable measure. */
const prose = cn(
    'max-w-[68ch] space-y-6 text-[17px] leading-[1.75] text-ink-600 md:text-lg',
    '[&>p:first-child]:font-display [&>p:first-child]:text-[22px] [&>p:first-child]:leading-[1.45] [&>p:first-child]:tracking-[-0.015em] [&>p:first-child]:text-ink-900 md:[&>p:first-child]:text-[26px]',
    '[&_strong]:font-semibold [&_strong]:text-ink-900',
);

const ease = 'ease-[var(--ease-out-soft)]';

const BADGE_MEANING: Partial<Record<VerificationStatus, string>> = {
    verified: 'Checked by our team against an official or trusted source.',
    source_available: 'Comes from a named source (usually the RERA portal) that we link to, not yet independently checked.',
    developer_provided: 'Supplied by the developer — useful, but not independently verified.',
    under_review: 'Our team is reviewing it now.',
    public_record: 'From a public source such as a RERA order, court record or news report.',
    disputed: 'The developer has responded to this record; their response is shown alongside it.',
};

export default function StaticPage({ page }: { page: string }) {
    const title = TITLES[page] ?? 'PUNJIRAM';

    return (
        <PublicLayout>
            <Head title={title} />
            <article className="mx-auto max-w-[1320px] px-6 pb-16 pt-6">
                <Breadcrumbs items={[{ label: title, href: null }]} />
                <header className="mt-10 max-w-[900px] md:mt-16">
                    <p className="mb-6 inline-flex animate-rise items-center rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]">
                        {EYEBROWS[page] ?? 'PUNJIRAM'}
                    </p>
                    <h1 className="animate-rise font-display text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] text-ink-900 [animation-delay:.12s] sm:text-[64px] lg:text-[84px]">
                        {title}
                    </h1>
                </header>
                <div className="mt-12 grid grid-cols-1 gap-12 border-t border-ink-900/[0.08] pt-12 md:mt-16 md:pt-16 lg:grid-cols-[1fr_260px] lg:gap-20">
                    <div className={cn(prose, 'animate-rise [animation-delay:.24s]')}>
                        {page === 'about' && (
                            <>
                                <p>
                                    PUNJIRAM is a developer-first property discovery and verification platform for the primary market, starting in
                                    Ahmedabad.
                                </p>
                                <p>
                                    Most portals start from the property and treat the builder as a name on a card. We do the opposite: every project
                                    links to its developer, every developer links to all their past, ongoing and upcoming projects, and every
                                    important fact shows where it came from.
                                </p>
                                <p>We list only RERA-registered new projects. No resale, rental or broker listings.</p>
                            </>
                        )}
                        {page === 'how-we-verify' && (
                            <>
                                <p>
                                    Project and developer data is imported from the official Gujarat RERA portal. Nothing goes live until a PUNJIRAM
                                    reviewer has checked it — and the person who imported data cannot approve it themselves.
                                </p>
                                <p>Every fact carries a badge. Tap or click a badge to see its source and when it was last checked.</p>
                                <ul className="divide-y divide-ink-900/[0.08] overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface">
                                    {(Object.keys(BADGE_MEANING) as VerificationStatus[]).map((s) => (
                                        <li
                                            key={s}
                                            className="reveal-on-scroll flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6"
                                        >
                                            <span className="w-48 shrink-0">
                                                <VerificationBadge status={s} />
                                            </span>
                                            <span className="text-[15px] leading-relaxed">{BADGE_MEANING[s]}</span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-sm text-ink-600">
                                    {Object.keys(BADGES).length} statuses in total; "Not verified" is used when a claim could not be confirmed.
                                </p>
                                <p>
                                    We never host documents downloaded from the RERA portal. We link to the official page instead, so you always see
                                    the original.
                                </p>
                            </>
                        )}
                        {page === 'methodology' && (
                            <>
                                <p>
                                    A developer's track record is calculated from the RERA registrations of their published projects, across every
                                    legal company the brand uses.
                                </p>
                                <ul className="space-y-0 border-y border-ink-900/[0.08] [&>li]:relative [&>li]:border-t [&>li]:border-ink-900/[0.08] [&>li]:py-4 [&>li]:pl-7 [&>li:first-child]:border-0 [&>li]:before:absolute [&>li]:before:left-1 [&>li]:before:top-[1.6em] [&>li]:before:size-2 [&>li]:before:rounded-full [&>li]:before:bg-brand-700/40">
                                    <li>
                                        <strong>On time</strong> — completed (building-use / occupancy certificate for every block) on or before the{' '}
                                        <strong>original</strong> RERA completion date.
                                    </li>
                                    <li>
                                        <strong>Completed after original date</strong> — completed, but later than the original date (extensions do
                                        not reset this).
                                    </li>
                                    <li>
                                        <strong>Currently past original date</strong> — still under construction after the original date.
                                    </li>
                                    <li>Projects registered before RERA (2017) count in totals but not in on-time figures.</li>
                                </ul>
                                <h2 className="pt-4 font-display text-2xl font-semibold tracking-tight text-ink-900">The PUNJIRAM Score</h2>
                                <p>
                                    The PUNJIRAM Developer Score is a plain reading of a developer's public record. It starts at 100 points:{' '}
                                    <strong>45 for the delivery record</strong>, <strong>30 for keeping RERA registrations in order</strong> and{' '}
                                    <strong>25 for transparency</strong>.
                                </p>
                                <ul className="space-y-0 border-y border-ink-900/[0.08] [&>li]:relative [&>li]:border-t [&>li]:border-ink-900/[0.08] [&>li]:py-4 [&>li]:pl-7 [&>li:first-child]:border-0 [&>li]:before:absolute [&>li]:before:left-1 [&>li]:before:top-[1.6em] [&>li]:before:size-2 [&>li]:before:rounded-full [&>li]:before:bg-brand-700/40">
                                    <li>
                                        <strong>Delivery record (45)</strong> — finishing on or before the original RERA date (20), how far past it
                                        completed projects ran (10), extensions taken (8), ongoing projects still on track (7).
                                    </li>
                                    <li>
                                        <strong>Regulatory compliance (30)</strong> — quarterly reports filed (12), annual filings (8), registrations
                                        in good standing (10).
                                    </li>
                                    <li>
                                        <strong>Transparency (25)</strong> — company identity on record (8), our own verification checks (7), how
                                        fully their projects are described (6), documents published for buyers (4).
                                    </li>
                                </ul>
                                <p>
                                    A check we have no data for is <strong>left out of the sum rather than counted as zero</strong>, and the share of
                                    checks we could run is published next to the score. A score only appears once a developer has at least two RERA
                                    registrations and we can run most of our checks.
                                </p>
                                <p>
                                    Published court cases, RERA complaints and orders, and public records our team has reviewed and marked adverse
                                    then reduce the score by <strong>up to 25 points</strong>. A case that is still running counts for a fraction of
                                    one that was decided; cases dismissed, withdrawn or decided in the developer's favour count for nothing; every
                                    record fades as it ages; and a developer with more projects is not penalised for simply having more of them. Each
                                    deduction is listed on the profile with its date.
                                </p>
                                <p>
                                    The score is <strong>not</strong> a rating of build quality, value for money or investment potential, and it is
                                    never a recommendation. It is computed from public sources, recomputed when those sources change, and every
                                    developer can respond to any record it is based on.
                                </p>
                                <p>A PUNJIRAM Project Score will follow, with its method published here first.</p>
                            </>
                        )}
                        {page === 'privacy' && (
                            <>
                                <p>We collect only what we need: your account details, the projects you save and the enquiries you send.</p>
                                <p>
                                    When you send an enquiry, we share your name and contact details with that developer only after you give consent
                                    on the form.
                                </p>
                                <p>We do not publish personal contact details of individuals from RERA records — only names and roles.</p>
                                <p className="text-sm text-ink-600">Full policy text to be finalised with legal review before launch.</p>
                            </>
                        )}
                        {page === 'terms' && (
                            <>
                                <p>
                                    PUNJIRAM presents information from public sources and developers, with the source shown. Always confirm details
                                    with the official RERA record and the developer before you decide.
                                </p>
                                <p>Prices are indicative and may exclude taxes and charges.</p>
                                <p className="text-sm text-ink-600">Full terms to be finalised with legal review before launch.</p>
                            </>
                        )}
                    </div>
                    <aside className="lg:pt-2" aria-label="More from PUNJIRAM">
                        <nav className="lg:sticky lg:top-[110px]">
                            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">More from PUNJIRAM</p>
                            <ul className="mt-3 border-t border-ink-900/[0.08]">
                                {Object.entries(TITLES).map(([slug, label]) => (
                                    <li key={slug} className="border-b border-ink-900/[0.08]">
                                        <Link
                                            href={route('pages.show', slug)}
                                            aria-current={slug === page ? 'page' : undefined}
                                            className={cn(
                                                'group flex min-h-12 items-center justify-between gap-3 py-3 text-[15px] transition-colors duration-300',
                                                slug === page ? 'font-semibold text-brand-700' : 'text-ink-600 hover:text-brand-700',
                                            )}
                                        >
                                            {label}
                                            <ArrowRight
                                                className={cn('size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1', ease)}
                                                aria-hidden
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </aside>
                </div>
            </article>
        </PublicLayout>
    );
}
