import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, CircleCheck, CircleDashed, CircleX, ExternalLink, Globe, Mail, Phone } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { Disclosure } from '@/components/public/disclosure';
import { Cover } from '@/components/public/cover';
import { EnquiryDialog } from '@/components/public/enquiry-dialog';
import { CompareButton, SaveButton } from '@/components/public/item-actions';
import { JsonLd } from '@/components/public/json-ld';
import { ProjectCard } from '@/components/public/project-card';
import { ScoreSeal } from '@/components/public/score-seal';
import { Section, SectionNav } from '@/components/public/section-nav';
import { ShowMore } from '@/components/public/show-more';
import { VerificationBadge } from '@/components/shared/verification-badge';
import PublicLayout from '@/layouts/public-layout';
import { cn, formatDate, formatMonth } from '@/lib/utils';
import type { VerificationStatus } from '@/types';
import type { DeveloperStats, DeveloperStrip, ProjectCardData } from '@/types/public';

type Response = { text: string; at: string | null }[] | null;

export interface PunjiramScore {
    total: number;
    exact: number;
    coverage: number;
    computedAt: string | null;
    methodology: { name: string; version: string; description: string };
    blocks: {
        label: string;
        earned: number;
        max: number;
        items: {
            name: string;
            description: string | null;
            raw: string | null;
            points: number;
            max: number;
            applicable: boolean;
            explanation: string | null;
        }[];
    }[];
    deductions: {
        total: number;
        max: number;
        groups: {
            name: string;
            description: string | null;
            points: number;
            cap: number;
            items: { label: string; date: string | null; points: number }[];
        }[];
    };
}

interface Props {
    score: PunjiramScore | null;
    developer: DeveloperStrip & {
        about: string | null;
        shortDescription: string | null;
        city: string | null;
        foundedYear: number | null;
        website: string | null;
        lastVerifiedAt: string | null;
        legalNames: string[];
        cover: string | null;
        gallery: { url: string; caption: string | null }[];
    };
    verification: { label: string; status: string; checkedAt: string | null; sourceUrl: string | null }[];
    entities: {
        legalName: string;
        kind: string;
        cin: string | null;
        llpin: string | null;
        gstin: string | null;
        incorporatedOn: string | null;
        status: string | null;
        verification: VerificationStatus;
    }[];
    groupCompanies: { from: string | null; to: string | null; relation: string; verification: VerificationStatus }[];
    people: {
        key: string;
        name: string;
        photo: string | null;
        roles: string[];
        designation: string | null;
        bio: string | null;
        linkedin: string | null;
        entities: string[];
        highlighted: boolean;
        verification: VerificationStatus;
        source: string;
    }[];
    projects: (ProjectCardData & {
        registeredOn: string | null;
        originalCompletion: string | null;
        revisedCompletion: string | null;
        actualCompletion: string | null;
    })[];
    complaints: {
        number: string;
        project: string | null;
        filedOn: string | null;
        status: string;
        category: string | null;
        summary: string | null;
        sourceUrl: string | null;
        responses: Response;
    }[];
    orders: {
        number: string | null;
        date: string | null;
        type: string;
        summary: string | null;
        compliance: string;
        sourceUrl: string | null;
        responses: Response;
    }[];
    cases: {
        court: string | null;
        number: string;
        status: string;
        filedOn: string | null;
        disposedOn: string | null;
        summary: string | null;
        sourceUrl: string | null;
        responses: Response;
    }[];
    records: { title: string; type: string; summary: string; source: string; url: string; date: string | null; responses: Response }[];
    memberships: { organisation: string; number: string | null; validTo: string | null; verification: VerificationStatus }[];
    awards: { title: string; by: string | null; year: number | null; verification: VerificationStatus }[];
    documents: { title: string; type: string | null; issuedOn: string | null; verification: VerificationStatus }[];
    contacts: { type: string; label: string | null; phone: string | null; email: string | null }[];
}

type PortfolioTab = 'all' | 'completed' | 'ongoing' | 'upcoming' | 'extended';
const TABS: PortfolioTab[] = ['all', 'completed', 'ongoing', 'upcoming', 'extended'];

const SECTIONS = [
    { id: 'punjiram-score', label: 'PUNJIRAM Score' },
    { id: 'track-record', label: 'Track record' },
    { id: 'verification', label: 'Verification' },
    { id: 'company', label: 'Company' },
    { id: 'people', label: 'Key people' },
    { id: 'projects', label: 'Projects' },
    { id: 'rera-history', label: 'RERA history' },
    { id: 'complaints', label: 'Complaints & orders' },
    { id: 'cases', label: 'Court cases' },
    { id: 'records', label: 'Public records' },
    { id: 'more', label: 'More' },
];

const ease = 'ease-[var(--ease-out-soft)]';
const label = (v: string) => v.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w.charAt(0))
        .join('')
        .toUpperCase();

const inTab = (p: Props['projects'][number], tab: PortfolioTab) =>
    tab === 'all'
        ? true
        : tab === 'ongoing'
          ? ['ongoing', 'extended'].includes(p.status)
          : tab === 'extended'
            ? (p.rera?.extensions ?? 0) > 0
            : p.status === tab;

export default function DeveloperPage(props: Props) {
    const { developer, projects, score } = props;
    const stats = developer.stats;
    const [tab, setTab] = useState<PortfolioTab>('all');

    const portfolio = projects.filter((p) => inTab(p, tab));
    const timeline = Object.entries(
        projects.reduce<Record<string, typeof projects>>((acc, p) => {
            const year = p.registeredOn?.slice(0, 4) ?? 'Before RERA';
            (acc[year] ??= []).push(p);
            return acc;
        }, {}),
    ).sort(([a], [b]) => b.localeCompare(a));

    const counts = [
        { label: 'Total projects', value: stats?.total ?? 0, hint: 'published on PUNJIRAM' },
        { label: 'Completed', value: stats?.completed ?? 0 },
        { label: 'Ongoing', value: (stats?.ongoing ?? 0) + (stats?.extended ?? 0) },
        { label: 'Upcoming', value: stats?.upcoming ?? 0 },
    ];

    return (
        <PublicLayout>
            <Head title={`${developer.name} — track record, RERA projects and records`}>
                <meta
                    name="description"
                    content={`${developer.name}${developer.city ? `, ${developer.city}` : ''}: ${stats?.total ?? 0} RERA projects, ${stats?.completed ?? 0} completed, ${stats?.onTime ?? 0} on time. Legal entities, key people, complaints and public records — source-linked.`}
                />
                <link rel="canonical" href={route('developers.show', developer.slug)} />
            </Head>
            <JsonLd
                data={{
                    '@type': 'Organization',
                    name: developer.name,
                    legalName: developer.legalNames[0],
                    url: developer.website ?? route('developers.show', developer.slug),
                    ...(developer.foundedYear ? { foundingDate: String(developer.foundedYear) } : {}),
                }}
            />

            <div className="mx-auto max-w-[1320px] px-6 pt-6 md:pt-8">
                <Breadcrumbs
                    items={[
                        { label: 'Developers', href: route('developers.index') },
                        { label: developer.name, href: null },
                    ]}
                />

                {/* ───────────── Cover ───────────── */}
                {developer.cover && (
                    <div className="group relative mt-6 aspect-[4/3] animate-rise overflow-hidden rounded-[28px] bg-brand-50 shadow-[var(--shadow-float)] [animation-delay:.05s] sm:aspect-[21/9] md:rounded-[40px]">
                        <div className="parallax absolute inset-x-0 -inset-y-10">
                            <div className="size-full animate-settle">
                                <div className={cn('size-full transition-transform duration-[1400ms] group-hover:scale-[1.045]', ease)}>
                                    <Cover src={developer.cover} alt="" variant="courtyard" priority />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ───────────── Identity ───────────── */}
                <header className={cn('flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between', !developer.cover && 'mt-10')}>
                    <div className="min-w-0 lg:max-w-[820px]">
                        <span
                            className={cn(
                                'relative z-10 grid size-24 animate-rise place-items-center overflow-hidden rounded-[26px] border border-ink-900/[0.07] bg-surface font-display text-4xl font-semibold text-brand-700 shadow-[var(--shadow-float)] [animation-delay:.18s] sm:size-28',
                                developer.cover && '-mt-12 ml-5 sm:-mt-14 sm:ml-10',
                            )}
                        >
                            {developer.logo ? (
                                <img src={developer.logo} alt={`${developer.name} logo`} className="size-full object-contain p-2" />
                            ) : (
                                developer.name.charAt(0)
                            )}
                        </span>

                        <h1 className="mt-7 animate-rise break-words font-display text-[44px] font-semibold leading-[0.96] tracking-[-0.045em] text-ink-900 [animation-delay:.24s] sm:text-[64px] lg:text-[84px]">
                            {developer.name}
                        </h1>
                        <div className="mt-5 flex animate-rise flex-wrap items-center gap-x-4 gap-y-2 [animation-delay:.3s]">
                            <VerificationBadge
                                status={developer.verificationStatus}
                                size="md"
                                source={{ name: 'PUNJIRAM verification checks', checkedAt: developer.lastVerifiedAt }}
                            />
                            {developer.legalNames.length > 0 && (
                                <p className="text-sm text-ink-400">Legal entities: {developer.legalNames.join(' · ')}</p>
                            )}
                        </div>
                        {developer.shortDescription && (
                            <p className="mt-6 max-w-[640px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.36s] md:text-[19px]">
                                {developer.shortDescription}
                            </p>
                        )}

                        {(developer.city || developer.foundedYear || developer.website) && (
                            <dl className="mt-8 flex animate-rise flex-wrap gap-x-10 gap-y-5 [animation-delay:.42s]">
                                {developer.city && (
                                    <div>
                                        <dt className="text-sm text-ink-400">Based in</dt>
                                        <dd className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-ink-900">{developer.city}</dd>
                                    </div>
                                )}
                                {developer.foundedYear && (
                                    <div>
                                        <dt className="text-sm text-ink-400">Founded</dt>
                                        <dd className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-ink-900">
                                            {developer.foundedYear}
                                        </dd>
                                    </div>
                                )}
                                {developer.website && (
                                    <div>
                                        <dt className="text-sm text-ink-400">Online</dt>
                                        <dd>
                                            <a
                                                href={developer.website}
                                                target="_blank"
                                                rel="noopener noreferrer nofollow"
                                                className="group inline-flex min-h-11 items-center gap-1.5 font-display text-2xl font-semibold tracking-tight text-brand-700 hover:underline"
                                            >
                                                <Globe className="size-5" aria-hidden /> Website
                                                <ArrowUpRight
                                                    className={cn(
                                                        'size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                                                        ease,
                                                    )}
                                                    aria-hidden
                                                />
                                            </a>
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        )}

                        <div className="mt-8 flex animate-rise flex-wrap items-center gap-2 [animation-delay:.5s]">
                            {projects.length > 0 && (
                                <EnquiryDialog
                                    projects={projects.map((p) => ({ slug: p.slug, name: p.name }))}
                                    sourcePage="developer_profile"
                                    trigger="Enquire about a project"
                                    size="lg"
                                />
                            )}
                            <CompareButton kind="developer" slug={developer.slug} />
                            <SaveButton kind="developer" slug={developer.slug} />
                        </div>
                    </div>

                    {/* PUNJIRAM Score + portfolio at a glance */}
                    <div className="min-w-0 animate-rise space-y-3 [animation-delay:.4s] lg:w-[400px] lg:shrink-0">
                        <ScoreHeadline score={score} />
                        <dl className="grid grid-cols-2 overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface">
                            {counts.map((c, i) => (
                                <div
                                    key={c.label}
                                    className={cn(
                                        'flex flex-col p-5 sm:p-6',
                                        i % 2 === 0 && 'border-r border-ink-900/[0.07]',
                                        i < 2 && 'border-b border-ink-900/[0.07]',
                                    )}
                                >
                                    <dt className="order-2 mt-1 text-sm text-ink-600">{c.label}</dt>
                                    <dd className="order-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-ink-900">
                                        {c.value}
                                    </dd>
                                    {c.hint && <dd className="order-3 text-xs text-ink-400">{c.hint}</dd>}
                                </div>
                            ))}
                        </dl>
                    </div>
                </header>

                <div className="mt-14">
                    <SectionNav sections={SECTIONS} />
                </div>

                {/* ───────────── PUNJIRAM Score ───────────── */}
                <Section id="punjiram-score" title="PUNJIRAM Score" eyebrow="Our reading of the record">
                    <ScoreBreakdown score={score} name={developer.name} />
                </Section>

                {/* ───────────── Track record ───────────── */}
                <Section id="track-record" title="Delivery track record" eyebrow="On the record">
                    {stats ? <TrackRecordBand stats={stats} /> : <Quiet>Track record is being calculated.</Quiet>}
                </Section>

                {/* ───────────── Verification ───────────── */}
                <Section id="verification" title="Verification & registration" eyebrow="Checked by PUNJIRAM">
                    {props.verification.length === 0 ? (
                        <Quiet>No verification checks published yet.</Quiet>
                    ) : (
                        <ul className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface sm:grid-cols-2">
                            {props.verification.map((c) => (
                                <li
                                    key={c.label}
                                    className="-mb-px flex items-start gap-4 border-b border-ink-900/[0.07] p-5 sm:p-6 sm:[&:nth-child(odd)]:border-r"
                                >
                                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas">
                                        <CheckIcon status={c.status} />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-medium text-ink-900">{c.label}</p>
                                        <p className="mt-0.5 text-sm text-ink-400">
                                            {label(c.status)}
                                            {c.checkedAt && ` · checked ${formatDate(c.checkedAt)}`}
                                        </p>
                                        {c.sourceUrl && <SourceLink href={c.sourceUrl} />}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Section>

                {/* ───────────── Company ───────────── */}
                <Section id="company" title="Company overview" eyebrow="Company">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                        {developer.about && (
                            <div className="lg:col-span-5">
                                <p className="whitespace-pre-line text-lg leading-relaxed text-ink-600 first-line:font-medium first-line:text-ink-900">
                                    {developer.about}
                                </p>
                            </div>
                        )}
                        <div className={cn('min-w-0', developer.about ? 'lg:col-span-7' : 'lg:col-span-12')}>
                            <h3 className="mb-1 text-sm font-semibold uppercase tracking-[.1em] text-ink-400">Legal entities</h3>
                            {props.entities.length === 0 ? (
                                <p className="border-t border-ink-900/10 py-5 text-ink-600">No legal entities published yet.</p>
                            ) : (
                                <ul>
                                    <ShowMore
                                        as="li"
                                        initial={3}
                                        noun="companies"
                                        items={props.entities.map((e) => (
                                            <li
                                                key={e.legalName}
                                                className="reveal-on-scroll grid grid-cols-1 gap-x-6 gap-y-3 border-t border-ink-900/10 py-5 sm:grid-cols-[1fr_auto]"
                                            >
                                                <div className="min-w-0">
                                                    <p className="break-words font-display text-xl font-semibold tracking-tight text-ink-900">
                                                        {e.legalName}
                                                    </p>
                                                    <p className="mt-1 text-sm text-ink-600">
                                                        {e.kind}
                                                        {e.incorporatedOn && ` · incorporated ${formatDate(e.incorporatedOn)}`}
                                                        {e.status && ` · ${label(e.status)}`}
                                                    </p>
                                                    <dl className="mt-2 text-sm">
                                                        <dt className="sr-only">CIN / LLPIN / GSTIN</dt>
                                                        <dd className="break-all font-mono text-xs text-ink-600">
                                                            {[e.cin, e.llpin, e.gstin].filter(Boolean).join(' · ') || '—'}
                                                        </dd>
                                                    </dl>
                                                </div>
                                                <div className="sm:pt-1">
                                                    <VerificationBadge status={e.verification} />
                                                </div>
                                            </li>
                                        ))}
                                    />
                                </ul>
                            )}

                            {props.groupCompanies.length > 0 && (
                                <div className="mt-10">
                                    <h3 className="mb-1 text-sm font-semibold uppercase tracking-[.1em] text-ink-400">Group companies</h3>
                                    <ul>
                                        {props.groupCompanies.map((g) => (
                                            <li
                                                key={`${g.from}-${g.to}-${g.relation}`}
                                                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-ink-900/10 py-4"
                                            >
                                                <span className="font-medium text-ink-900">{g.to}</span>
                                                <span className="text-sm text-ink-400">
                                                    {g.relation} of {g.from}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    {developer.gallery.length > 0 && <Gallery items={developer.gallery} name={developer.name} />}
                </Section>

                {/* ───────────── People ───────────── */}
                <Section id="people" title="Key people" eyebrow="Who runs it">
                    {props.people.length === 0 ? (
                        <Quiet>No key people listed yet.</Quiet>
                    ) : (
                        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {props.people.map((p) => (
                                <li
                                    key={p.key}
                                    className={cn(
                                        'reveal-on-scroll group flex flex-col overflow-hidden rounded-[28px] border bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
                                        ease,
                                        p.highlighted ? 'border-brand-500/40' : 'border-ink-900/[0.07]',
                                    )}
                                >
                                    <div className="relative aspect-[5/4] overflow-hidden bg-brand-50">
                                        {p.photo ? (
                                            <img
                                                src={p.photo}
                                                alt=""
                                                loading="lazy"
                                                className={cn(
                                                    'size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.045]',
                                                    ease,
                                                )}
                                            />
                                        ) : (
                                            <span
                                                className="grid size-full place-items-center font-display text-[72px] font-semibold tracking-[-0.04em] text-brand-700"
                                                aria-hidden
                                            >
                                                {initials(p.name)}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col p-6">
                                        <p className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink-900">{p.name}</p>
                                        <p className="mt-1 text-sm font-medium capitalize text-brand-700">{p.designation ?? p.roles.join(', ')}</p>
                                        {p.bio && <p className="mt-3 text-sm leading-relaxed text-ink-600">{p.bio}</p>}
                                        {p.entities.length > 0 && <p className="mt-3 text-sm text-ink-400">{p.entities.join(' · ')}</p>}
                                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                                            <p className="text-xs text-ink-400">Source: {p.source}</p>
                                            {p.linkedin && (
                                                <a
                                                    href={p.linkedin}
                                                    target="_blank"
                                                    rel="noopener noreferrer nofollow"
                                                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-700/[0.07]"
                                                >
                                                    LinkedIn <ArrowUpRight className="size-4" aria-hidden />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Section>

                {/* ───────────── Projects ───────────── */}
                <Section
                    id="projects"
                    title="Project portfolio"
                    eyebrow="Portfolio"
                    aside={<span className="text-sm text-ink-400">Every project links to its own page</span>}
                >
                    <div
                        role="tablist"
                        aria-label="Filter projects"
                        className="mb-8 flex max-w-full gap-1 overflow-x-auto rounded-full bg-ink-900/[0.05] p-1 [scrollbar-width:none] sm:inline-flex"
                    >
                        {TABS.map((t) => (
                            <button
                                key={t}
                                type="button"
                                role="tab"
                                aria-selected={tab === t}
                                onClick={() => setTab(t)}
                                className={cn(
                                    'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm capitalize transition-all duration-300',
                                    ease,
                                    tab === t
                                        ? 'bg-surface font-semibold text-ink-900 shadow-[0_6px_16px_-10px_rgb(31_31_27/0.45)]'
                                        : 'text-ink-600 hover:text-ink-900',
                                )}
                            >
                                {t}
                                <span className={cn('text-xs tabular-nums', tab === t ? 'text-brand-700' : 'text-ink-400')}>
                                    {projects.filter((p) => inTab(p, t)).length}
                                </span>
                            </button>
                        ))}
                    </div>
                    {portfolio.length === 0 ? (
                        <Quiet>No projects in this group.</Quiet>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {portfolio.map((p) => (
                                <div key={p.id} className="reveal-on-scroll min-w-0">
                                    <ProjectCard project={p} className="h-full" />
                                </div>
                            ))}
                        </div>
                    )}
                    {timeline.length > 0 && (
                        <div className="mt-16">
                            <h3 className="font-display text-2xl font-semibold tracking-tight text-ink-900">Timeline</h3>
                            <ol className="mt-5">
                                {timeline.map(([year, items]) => (
                                    <li
                                        key={year}
                                        className="reveal-on-scroll grid grid-cols-1 gap-x-8 gap-y-2 border-t border-ink-900/10 py-5 sm:grid-cols-[180px_1fr]"
                                    >
                                        <p className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900">{year}</p>
                                        <ul>
                                            {items.map((p) => (
                                                <li key={p.id} className="flex flex-wrap items-center gap-x-2">
                                                    <Link
                                                        href={route('projects.show', p.slug)}
                                                        className="inline-flex min-h-11 items-center font-medium text-brand-700 hover:underline"
                                                    >
                                                        {p.name}
                                                    </Link>
                                                    <span className="text-sm text-ink-400">· {p.status.replace(/_/g, ' ')}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}
                </Section>

                {/* ───────────── RERA history ───────────── */}
                <Section id="rera-history" title="RERA history" eyebrow="GujRERA filings">
                    {projects.length === 0 ? (
                        <Quiet>No RERA registrations published yet.</Quiet>
                    ) : (
                        <ul className="overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface">
                            <ShowMore
                                as="li"
                                initial={5}
                                noun="registrations"
                                items={projects.map((p) => (
                                    <li
                                        key={p.id}
                                        className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-ink-900/[0.07] p-5 last:border-0 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]"
                                    >
                                        <div className="min-w-0">
                                            <Link
                                                href={route('projects.show', p.slug)}
                                                className="font-display text-xl font-semibold tracking-tight text-brand-700 hover:underline"
                                            >
                                                {p.name}
                                            </Link>
                                            <p className="mt-1 break-all font-mono text-xs text-ink-600">{p.rera?.number}</p>
                                        </div>
                                        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
                                            <DateCell term="Registered" value={formatDate(p.registeredOn)} />
                                            <DateCell
                                                term="Original completion"
                                                value={p.originalCompletion ? formatMonth(p.originalCompletion) : 'Being confirmed'}
                                            />
                                            <DateCell term="Revised" value={formatMonth(p.revisedCompletion)} />
                                            <DateCell term="Completed" value={formatMonth(p.actualCompletion)} />
                                        </dl>
                                    </li>
                                ))}
                            />
                        </ul>
                    )}
                    <p className="mt-4 text-sm text-ink-400">Source: GujRERA. Dates link to each project's RERA card.</p>
                </Section>

                {/* ───────────── Complaints & orders ───────────── */}
                <Section id="complaints" title="RERA complaints & orders" eyebrow="Regulator">
                    {props.complaints.length + props.orders.length === 0 ? (
                        <Quiet>No published RERA complaints or orders.</Quiet>
                    ) : (
                        <Timeline>
                            <ShowMore
                                as="li"
                                noun="complaints and orders"
                                items={[
                                    ...props.complaints.map((c) => (
                                        <Record
                                            key={c.number}
                                            meta={`Complaint · ${c.project ?? ''} · filed ${formatDate(c.filedOn)} · ${label(c.status)}`}
                                            title={c.number}
                                            summary={c.summary}
                                            url={c.sourceUrl}
                                            responses={c.responses}
                                        />
                                    )),
                                    ...props.orders.map((o) => (
                                        <Record
                                            key={o.number ?? o.date}
                                            meta={`Order · ${label(o.type)} · ${formatDate(o.date)} · compliance: ${label(o.compliance)}`}
                                            title={o.number ?? 'RERA order'}
                                            summary={o.summary}
                                            url={o.sourceUrl}
                                            responses={o.responses}
                                        />
                                    )),
                                ]}
                            />
                        </Timeline>
                    )}
                </Section>

                {/* ───────────── Court cases ───────────── */}
                <Section id="cases" title="Court cases" eyebrow="Courts">
                    {props.cases.length === 0 ? (
                        <Quiet>No published court cases.</Quiet>
                    ) : (
                        <Timeline>
                            <ShowMore
                                as="li"
                                noun="cases"
                                items={props.cases.map((c) => (
                                    <Record
                                        key={c.number}
                                        meta={`${c.court ?? 'Court'} · filed ${formatDate(c.filedOn)} · ${label(c.status)}${c.disposedOn ? ` · disposed ${formatDate(c.disposedOn)}` : ''}`}
                                        title={c.number}
                                        summary={c.summary}
                                        url={c.sourceUrl}
                                        responses={c.responses}
                                    />
                                ))}
                            />
                        </Timeline>
                    )}
                </Section>

                {/* ───────────── Public records ───────────── */}
                <Section id="records" title="Public records & news" eyebrow="Public sources">
                    {props.records.length === 0 ? (
                        <Quiet>No published public records.</Quiet>
                    ) : (
                        <Timeline>
                            <ShowMore
                                as="li"
                                noun="records"
                                items={props.records.map((r) => (
                                    <Record
                                        key={r.url}
                                        meta={`${r.source} · ${formatDate(r.date)}`}
                                        title={r.title}
                                        summary={r.summary}
                                        url={r.url}
                                        responses={r.responses}
                                    />
                                ))}
                            />
                        </Timeline>
                    )}
                    <p className="mt-6 max-w-3xl text-sm text-ink-400">
                        Summaries are neutral and factual, written by PUNJIRAM from the linked source. The developer's official response is shown
                        under a record when available.
                    </p>
                </Section>

                {/* ───────────── More ───────────── */}
                <Section id="more" title="Memberships, documents & contacts" eyebrow="Also on file">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <Panel title="Memberships & awards">
                            {props.memberships.length + props.awards.length === 0 ? (
                                <p className="text-ink-400">None listed.</p>
                            ) : (
                                <ul>
                                    {props.memberships.map((m) => (
                                        <Row key={m.organisation} badge={<VerificationBadge status={m.verification} />}>
                                            {m.organisation}
                                        </Row>
                                    ))}
                                    {props.awards.map((a) => (
                                        <Row key={a.title} badge={<VerificationBadge status={a.verification} />}>
                                            {a.title} {a.year && <span className="text-ink-400">({a.year})</span>}
                                        </Row>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                        <Panel title="Documents">
                            {props.documents.length === 0 ? (
                                <p className="text-ink-400">No public documents yet.</p>
                            ) : (
                                <ul>
                                    {props.documents.map((d) => (
                                        <Row key={d.title} badge={<VerificationBadge status={d.verification} />}>
                                            {d.title}
                                        </Row>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                        <Panel title="Contacts">
                            {props.contacts.length === 0 ? (
                                <p className="text-ink-400">Enquire through PUNJIRAM.</p>
                            ) : (
                                <ul>
                                    {props.contacts.map((c) => (
                                        <li key={c.type + c.label} className="border-t border-ink-900/[0.07] py-3 first:border-0 first:pt-0">
                                            <p className="font-medium capitalize text-ink-900">{c.label ?? c.type}</p>
                                            {c.phone && (
                                                <a
                                                    href={`tel:${c.phone}`}
                                                    className="flex min-h-11 items-center gap-2 text-brand-700 hover:underline"
                                                >
                                                    <Phone className="size-4" aria-hidden /> {c.phone}
                                                </a>
                                            )}
                                            {c.email && (
                                                <a
                                                    href={`mailto:${c.email}`}
                                                    className="flex min-h-11 items-center gap-2 break-all text-brand-700 hover:underline"
                                                >
                                                    <Mail className="size-4 shrink-0" aria-hidden /> {c.email}
                                                </a>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    </div>
                    <p className="mt-6 text-sm text-ink-400">
                        Financial statements are collected for verification only and are never shown publicly.
                    </p>
                </Section>
            </div>
        </PublicLayout>
    );
}

/** Fires once when the element first scrolls into view (used to grow the track-record bars). */
function useSeen<T extends Element>() {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.25 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, seen] as const;
}

/**
 * Delivery facts as counts — never a score, ranking or colour judgement.
 * On time = completed by the ORIGINAL RERA completion date, shown only when measurable.
 */
function TrackRecordBand({ stats }: { stats: DeveloperStats }) {
    const [ref, seen] = useSeen<HTMLDivElement>();
    const measured = stats.onTime + stats.late;
    const rows = [
        { label: 'Completed on time', value: stats.onTime, hint: 'by the original RERA date' },
        { label: 'Completed after original date', value: stats.late },
        { label: 'Projects ever extended', value: stats.everExtended },
        { label: 'Currently past original date', value: stats.currentlyDelayed },
    ];

    return (
        <div>
            <div className="relative overflow-hidden rounded-[32px] bg-brand-700 px-6 py-10 text-canvas sm:px-10 md:rounded-[40px] md:px-14 md:py-16">
                <svg
                    className="parallax pointer-events-none absolute -right-40 -top-40 size-[520px] opacity-[.12]"
                    viewBox="0 0 600 600"
                    aria-hidden="true"
                >
                    {[290, 210, 130].map((r) => (
                        <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
                    ))}
                </svg>

                <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
                    <div className="min-w-0 lg:col-span-6">
                        <p className="text-sm font-semibold uppercase tracking-[.12em] text-canvas/80">Completed on time</p>
                        {measured > 0 ? (
                            <>
                                <p className="mt-4 font-display text-[72px] font-semibold leading-[0.9] tracking-[-0.05em] sm:text-[104px] lg:text-[120px]">
                                    {stats.onTime}
                                    <span className="text-canvas/70"> of {measured}</span>
                                </p>
                                <p className="mt-5 max-w-[440px] text-lg leading-relaxed text-canvas/85">
                                    completed projects with a known original RERA date were finished by that date.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="mt-4 font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] sm:text-[56px]">
                                    Not yet measurable
                                </p>
                                <p className="mt-5 max-w-[440px] text-lg leading-relaxed text-canvas/85">
                                    On-time delivery is shown once a completed project can be measured against its original RERA date.
                                </p>
                            </>
                        )}

                        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-canvas/20 pt-8">
                            {[
                                { term: 'Projects ever extended', value: stats.everExtended },
                                { term: 'Currently past original date', value: stats.currentlyDelayed },
                            ].map((f) => (
                                <div key={f.term} className="flex flex-col">
                                    <dt className="order-2 mt-2 text-sm text-canvas/80">{f.term}</dt>
                                    <dd className="order-1 font-display text-5xl font-semibold leading-none tracking-[-0.04em]">{f.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div ref={ref} className="min-w-0 lg:col-span-6">
                        <div className="glass rounded-[28px] p-6 text-ink-900 shadow-[var(--shadow-float)] sm:p-8 lg:animate-floaty">
                            <p className="text-sm font-semibold text-ink-600">
                                Out of {stats.total} published project{stats.total === 1 ? '' : 's'}
                            </p>
                            {stats.total === 0 ? (
                                <p className="mt-4 text-ink-600">No published projects to count yet.</p>
                            ) : (
                                <ul className="mt-6 flex flex-col gap-5">
                                    {rows.map((r, i) => (
                                        <li key={r.label}>
                                            <div className="flex items-baseline justify-between gap-4">
                                                <span className="text-[15px]">
                                                    {r.label}
                                                    {r.hint && <span className="block text-xs text-ink-400">{r.hint}</span>}
                                                </span>
                                                <span className="font-display text-2xl font-semibold tabular-nums tracking-tight">{r.value}</span>
                                            </div>
                                            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-900/[0.08]" aria-hidden>
                                                <span
                                                    className={cn(
                                                        'block h-full rounded-full bg-brand-700 transition-[width] duration-[1400ms]',
                                                        ease,
                                                    )}
                                                    style={{
                                                        width: seen ? `${Math.round((r.value / stats.total) * 100)}%` : '0%',
                                                        transitionDelay: `${0.15 + i * 0.12}s`,
                                                    }}
                                                />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-ink-400">
                {stats.avgDelayDays !== null && `Average delay on completed projects: ${Math.round(stats.avgDelayDays)} days. `}
                Calculated from RERA original, revised and actual completion dates of published projects. Projects registered before RERA (2017) count
                in totals only.{stats.computedAt && ` Updated ${formatDate(stats.computedAt)}.`} Counts, never a score or a ranking.
            </p>
        </div>
    );
}

function Gallery({ items, name }: { items: { url: string; caption: string | null }[]; name: string }) {
    const n = items.length;

    return (
        <div className="mt-14 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:gap-4">
            {items.map((g, i) => (
                <figure
                    key={g.url}
                    className={cn(
                        'reveal-on-scroll group relative overflow-hidden rounded-[24px] bg-brand-50',
                        n === 1 && 'col-span-2 row-span-2 md:col-span-4',
                        n === 2 && 'col-span-2 row-span-2',
                        n >= 3 && i === 0 && 'col-span-2 row-span-2',
                    )}
                >
                    <div className={cn('size-full transition-transform duration-[1400ms] group-hover:scale-[1.045]', ease)}>
                        <Cover src={g.url} alt={g.caption ?? name} variant="courtyard" />
                    </div>
                    {g.caption && (
                        <figcaption className="absolute bottom-3 left-3 right-3 w-fit max-w-[calc(100%-1.5rem)] truncate rounded-full bg-ink-900/65 px-3 py-1.5 text-xs font-medium text-canvas backdrop-blur-md">
                            {g.caption}
                        </figcaption>
                    )}
                </figure>
            ))}
        </div>
    );
}

function Quiet({ children }: { children: ReactNode }) {
    return <p className="rounded-[24px] border border-ink-900/[0.07] bg-surface px-6 py-8 text-ink-600">{children}</p>;
}

function SourceLink({ href }: { href: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
        >
            Source <ExternalLink className="size-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
        </a>
    );
}

function DateCell({ term, value }: { term: string; value: string }) {
    return (
        <div>
            <dt className="text-xs text-ink-400">{term}</dt>
            <dd className="mt-0.5 font-medium text-ink-900">{value}</dd>
        </div>
    );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="reveal-on-scroll rounded-[28px] border border-ink-900/[0.07] bg-surface p-6 text-sm sm:p-7">
            <h3 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink-900">{title}</h3>
            {children}
        </div>
    );
}

function Row({ badge, children }: { badge: ReactNode; children: ReactNode }) {
    return (
        <li className="flex items-center justify-between gap-3 border-t border-ink-900/[0.07] py-3 first:border-0 first:pt-0">
            <span className="min-w-0 text-ink-900">{children}</span>
            <span className="shrink-0">{badge}</span>
        </li>
    );
}

function Timeline({ children }: { children: ReactNode }) {
    return <ol className="relative ml-1.5 border-l border-ink-900/10 pl-6 sm:pl-8">{children}</ol>;
}

function CheckIcon({ status }: { status: string }) {
    if (status === 'verified') return <CircleCheck className="size-5 shrink-0 text-emerald-700" aria-label="Verified" />;
    if (status === 'failed' || status === 'expired') return <CircleX className="size-5 shrink-0 text-red-700" aria-label={status} />;
    return <CircleDashed className="size-5 shrink-0 text-ink-400" aria-label={status} />;
}

function Record({
    meta,
    title,
    summary,
    url,
    responses,
}: {
    meta: string;
    title: string;
    summary: string | null;
    url: string | null;
    responses: Response;
}) {
    return (
        <li className="reveal-on-scroll relative pb-10 last:pb-0">
            <span className="absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-canvas bg-brand-700 sm:-left-[39px]" aria-hidden />
            <p className="text-sm text-ink-400">{meta}</p>
            <p className="mt-1 break-words font-display text-xl font-semibold tracking-tight text-ink-900">{title}</p>
            {summary && <p className="mt-2 max-w-3xl leading-relaxed text-ink-600">{summary}</p>}
            {url && <SourceLink href={url} />}
            {responses && responses.length > 0 && (
                <div className="mt-3 max-w-3xl rounded-[20px] border-l-2 border-accent-500 bg-accent-500/10 p-4 text-sm">
                    <p className="font-semibold text-ink-900">Developer's response</p>
                    {responses.map((r) => (
                        <p key={r.text} className="mt-1 leading-relaxed text-ink-900">
                            {r.text}
                        </p>
                    ))}
                </div>
            )}
        </li>
    );
}

/**
 * The score in the hero: one number, what it is out of, and how much of the data we could read.
 * Deliberately plain — the detail lives in the section below, one tap away.
 */
function ScoreHeadline({ score }: { score: PunjiramScore | null }) {
    if (!score) {
        return (
            <a
                href="#punjiram-score"
                className="block rounded-[28px] border border-dashed border-ink-900/[0.14] bg-surface p-5 text-sm text-ink-600 transition-colors hover:border-brand-500 sm:p-6"
            >
                <p className="text-sm font-semibold uppercase tracking-[.12em] text-ink-400">PUNJIRAM Score</p>
                <p className="mt-2">Not enough public data to score this developer yet.</p>
                <span className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand-700">
                    What we look at <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
            </a>
        );
    }

    return (
        <a
            href="#punjiram-score"
            className={cn(
                'group flex items-center gap-5 rounded-[28px] bg-ink-900 p-5 text-canvas shadow-[var(--shadow-float)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-6',
                ease,
            )}
        >
            <ScoreSeal score={score.total} size="sm" />
            <span className="min-w-0">
                <span className="block text-sm font-semibold uppercase tracking-[.12em] text-accent-500">PUNJIRAM Score</span>
                <span className="mt-1.5 block text-sm leading-relaxed text-canvas/75">
                    Read from {score.coverage}% of the checks we run
                    {score.deductions.total < 0 && <> · {score.deductions.total.toFixed(1)} for public records</>}
                </span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold">
                    How it is worked out
                    <ArrowUpRight
                        className={cn('size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5', ease)}
                        aria-hidden
                    />
                </span>
            </span>
        </a>
    );
}

/**
 * The score, then everything behind it folded away: the headline stays short, and each block,
 * the record deductions and the method open only when the reader asks for them.
 */
function ScoreBreakdown({ score, name }: { score: PunjiramScore | null; name: string }) {
    if (!score) {
        return (
            <div className="space-y-3">
                <Quiet>
                    There is not enough public data to give {name} a PUNJIRAM Score yet. We publish one once a developer has at least two RERA
                    registrations and we can run most of our checks — until then, the facts on this page stand on their own.
                </Quiet>
                <ScoreNote />
            </div>
        );
    }

    const deducted = score.deductions.total < 0;

    return (
        <div className="space-y-3">
            {/* The mark itself, with the three numbers that qualify it. */}
            <div className="flex flex-col items-center gap-6 rounded-[28px] bg-ink-900 p-6 text-canvas sm:flex-row sm:p-8">
                <ScoreSeal score={score.total} />
                <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="text-sm font-semibold uppercase tracking-[.12em] text-accent-500">PUNJIRAM Score</p>
                    <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-canvas/75">
                        How {name} reads on the public record: what they have delivered, how they have kept their RERA registrations, and how much of
                        their business can be checked.
                    </p>
                    <dl className="mt-5 grid grid-cols-3 gap-3 text-center sm:max-w-[420px] sm:text-left">
                        {[
                            { label: 'Checks run', value: `${score.coverage}%` },
                            { label: 'Public records', value: score.deductions.total.toFixed(1) },
                            { label: 'Worked out', value: formatDate(score.computedAt) ?? '—' },
                        ].map((f) => (
                            <div key={f.label}>
                                <dd className="font-display text-xl font-semibold tracking-tight">{f.value}</dd>
                                <dt className="text-xs text-canvas/60">{f.label}</dt>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>

            {score.blocks.map((block) => (
                <Disclosure
                    key={block.label}
                    summary={
                        <span className="block">
                            <span className="font-display text-lg font-semibold tracking-tight text-ink-900">{block.label}</span>
                            <Bar value={block.earned} max={block.max} />
                        </span>
                    }
                    aside={
                        <span className="shrink-0 font-display text-lg font-semibold tabular-nums tracking-tight text-ink-900">
                            {block.earned}
                            <span className="text-ink-400"> / {block.max}</span>
                        </span>
                    }
                >
                    <ul className="space-y-3">
                        {block.items.map((item) => (
                            <li key={item.name} className="flex flex-col gap-0.5 border-t border-ink-900/[0.07] pt-3 first:border-0 first:pt-0">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                                    <p className="font-semibold text-ink-900">{item.name}</p>
                                    <p className="text-sm tabular-nums text-ink-600">
                                        {item.applicable ? (
                                            <>
                                                <span className="font-semibold text-ink-900">{item.points}</span> / {item.max}
                                            </>
                                        ) : (
                                            <span className="text-ink-400">not counted</span>
                                        )}
                                    </p>
                                </div>
                                {item.explanation && <p className="text-sm text-ink-600">{item.explanation}</p>}
                            </li>
                        ))}
                    </ul>
                </Disclosure>
            ))}

            <Disclosure
                summary={
                    <span className="block">
                        <span className="font-display text-lg font-semibold tracking-tight text-ink-900">Public records</span>
                        <span className="mt-0.5 block text-sm text-ink-600">
                            {deducted
                                ? `Court cases, RERA actions and adverse records took off ${Math.abs(score.deductions.total).toFixed(1)} of a possible ${score.deductions.max}.`
                                : 'No published court case, RERA action or adverse record counts against them.'}
                        </span>
                    </span>
                }
                aside={
                    <span
                        className={cn(
                            'shrink-0 font-display text-lg font-semibold tabular-nums tracking-tight',
                            deducted ? 'text-ink-900' : 'text-ink-400',
                        )}
                    >
                        {deducted ? score.deductions.total.toFixed(1) : 'None'}
                    </span>
                }
            >
                <div className="space-y-4">
                    {score.deductions.groups.map((group) => (
                        <div key={group.name}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="font-semibold text-ink-900">{group.name}</p>
                                <p className="text-sm tabular-nums text-ink-600">{group.points === 0 ? 'No effect' : group.points.toFixed(1)}</p>
                            </div>
                            {group.description && <p className="mt-0.5 text-sm text-ink-600">{group.description}</p>}
                            {group.items.length > 0 && (
                                <ul className="mt-2 space-y-2">
                                    {group.items.map((item, i) => (
                                        <li
                                            key={`${item.label}-${i}`}
                                            className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-ink-900/[0.07] pt-2 text-sm"
                                        >
                                            <span className="min-w-0 text-ink-900">{item.label}</span>
                                            <span className="tabular-nums text-ink-600">
                                                {formatDate(item.date)} · {item.points.toFixed(1)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            </Disclosure>

            <ScoreNote methodology={score.methodology} />
        </div>
    );
}

/** The plain-language "how the score is given" note — folded away until someone asks. */
function ScoreNote({ methodology }: { methodology?: PunjiramScore['methodology'] }) {
    return (
        <Disclosure
            tone="canvas"
            summary={<span className="font-display text-lg font-semibold tracking-tight text-ink-900">How the score is worked out</span>}
            aside={<span className="shrink-0 text-sm text-ink-400">45 · 30 · 25, minus records</span>}
        >
            <div className="space-y-2 text-sm leading-relaxed text-ink-600">
                <p>
                    It starts at 100 points: <strong className="font-semibold text-ink-900">45 for the delivery record</strong> (finishing on time,
                    how far past the original date, extensions taken, ongoing projects still on track),{' '}
                    <strong className="font-semibold text-ink-900">30 for keeping RERA registrations in order</strong> (quarterly and annual filings,
                    registrations in good standing) and <strong className="font-semibold text-ink-900">25 for transparency</strong> (who the company
                    is, our own checks, how fully their projects are described, documents published).
                </p>
                <p>
                    A check we have no data for is left out of the sum instead of counted as zero — that is what the “checks run” figure means.
                    Published court cases, RERA complaints and orders, and public records our team has marked adverse then take off up to{' '}
                    <strong className="font-semibold text-ink-900">25 points</strong>. A case still running counts for a fraction of a decided one,
                    cases dismissed or decided in the developer’s favour count for nothing, and every record fades as it gets older.
                </p>
                <p>
                    It is not a rating of build quality, value for money or investment potential, and it is never a recommendation. It is computed
                    from public sources, recomputed when they change, and any developer can respond to a record it is based on.
                </p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-ink-400">
                    {methodology && (
                        <span>
                            {methodology.name} ({methodology.version})
                        </span>
                    )}
                    <Link href={route('pages.show', 'methodology')} className="font-semibold text-brand-700 hover:underline">
                        Read the full methodology
                    </Link>
                </p>
            </div>
        </Disclosure>
    );
}

/** Spans, not divs: this sits inside a <summary> line. */
function Bar({ value, max }: { value: number; max: number }) {
    const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;

    return (
        <span className="mt-2 block h-1.5 max-w-[320px] overflow-hidden rounded-full bg-ink-900/[0.07]">
            <span className={cn('block h-full rounded-full bg-brand-700 transition-[width] duration-700', ease)} style={{ width: `${pct}%` }} />
        </span>
    );
}
