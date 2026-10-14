import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Check, CircleCheck, ExternalLink, FileCheck2, MapPin } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { Cover } from '@/components/public/cover';
import { EnquiryDialog } from '@/components/public/enquiry-dialog';
import { CompareButton, SaveButton } from '@/components/public/item-actions';
import { JsonLd } from '@/components/public/json-ld';
import { ProjectCard } from '@/components/public/project-card';
import { ProjectMap } from '@/components/public/project-map';
import { ReraCard } from '@/components/public/rera-card';
import { Section, SectionNav } from '@/components/public/section-nav';
import { TrackRecordLine } from '@/components/public/track-record';
import { VerificationBadge } from '@/components/shared/verification-badge';
import PublicLayout from '@/layouts/public-layout';
import { bhkLabel, cn, formatDate, formatMonth, formatPrice, priceRange, sqmToSqft, statusLabel } from '@/lib/utils';
import type { VerificationStatus } from '@/types';
import type { DeveloperStrip, ProjectCardData, Source } from '@/types/public';

interface BookingRow {
    total: number;
    booked: number;
    available: number;
}

interface Booking extends BookingRow {
    asOf: string | null;
    byType: (BookingRow & { type: string })[];
    byBlock: (BookingRow & { block: string })[];
}

interface Props {
    project: ProjectCardData & {
        description: string | null;
        address: string | null;
        totalUnits: number | null;
        totalTowers: number | null;
        landAreaSqm: number | null;
        openSpacePct: number | null;
        marketedPossession: string | null;
        verificationStatus: VerificationStatus;
        lastVerifiedAt: string | null;
        boundary: { lat: number; lng: number }[];
    };
    gallery: { url: string; caption: string | null; alt: string; collection: string; sourceKind: string }[];
    plans: { url: string; caption: string | null; collection: string }[];
    rera: {
        number: string;
        source: Source;
        status: VerificationStatus;
        registeredOn: string | null;
        originalCompletion: string | null;
        revisedCompletion: string | null;
        actualCompletion: string | null;
        extensions: number;
        qprFiled: number | null;
        qprRequired: number | null;
        landAreaSqm: number | null;
        carpetSqmMin: number | null;
        carpetSqmMax: number | null;
        configurationText: string | null;
        planAuthority: string | null;
    };
    configurations: {
        label: string;
        unitType: string;
        bhk: number | null;
        carpetMin: number | null;
        carpetMax: number | null;
        superBuiltup: number | null;
        units: number | null;
        available: number | null;
        priceMin: number | null;
        priceMax: number | null;
        pricePerSqft: number | null;
        priceOnRequest: boolean;
        verification: VerificationStatus;
    }[];
    booking: Booking | null;
    construction: {
        blocks: { name: string; progress: number | null; amenities: number | null; asOf: string | null; buReceivedOn: string | null }[];
        reports: { period: string; progress: number | null }[];
    };
    approvals: { label: string; block: string | null }[];
    amenities: { category: string; items: { name: string; status: string; verification: VerificationStatus }[] }[];
    team: { role: string; name: string | null; registrationNo: string | null }[];
    records: {
        complaints: { number: string; filedOn: string | null; status: string; summary: string | null; sourceUrl: string | null }[];
        orders: { number: string | null; date: string | null; type: string; summary: string | null; compliance: string; sourceUrl: string | null }[];
        cases: {
            court: string | null;
            number: string;
            status: string;
            filedOn: string | null;
            summary: string | null;
            sourceUrl: string | null;
        }[];
        public: { title: string; summary: string; source: string; url: string; date: string | null }[];
    };
    similar: ProjectCardData[];
}

const label = (v: string) => v.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const pct = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);
const ease = 'ease-[var(--ease-out-soft)]';
const panel = 'rounded-[28px] border border-ink-900/[0.07] bg-surface';
const textLink = 'inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline';

export default function ProjectPage({
    project,
    gallery,
    plans,
    rera,
    configurations,
    booking,
    construction,
    approvals,
    amenities,
    team,
    records,
    similar,
}: Props) {
    const [active, setActive] = useState(0);
    const reraSource = rera.source;
    const location = [project.locality, project.city].filter(Boolean).join(', ');
    const recordCount = records.complaints.length + records.orders.length + records.cases.length + records.public.length;
    const enquiryProject = { slug: project.slug, name: project.name };
    const configLabels = configurations.map((c) => c.label);

    const sections = [
        { id: 'overview', label: 'Overview' },
        { id: 'rera', label: 'RERA' },
        { id: 'configuration', label: 'Configuration & price' },
        ...(booking ? [{ id: 'booking', label: 'Units & booking' }] : []),
        { id: 'construction', label: 'Construction' },
        { id: 'amenities', label: 'Amenities' },
        ...(plans.length ? [{ id: 'plans', label: 'Plans' }] : []),
        { id: 'approvals', label: 'Approvals' },
        { id: 'team', label: 'Land & team' },
        { id: 'developer', label: 'Developer' },
        { id: 'records', label: 'Public records' },
        { id: 'location', label: 'Location' },
    ];

    const description = `${project.name} in ${location} by ${project.developer?.name ?? 'the developer'}. RERA ${rera.number}. ${statusLabel(project.status)}. Developer track record and source-linked facts.`;
    const configuration = bhkLabel(project.bhk) ?? (project.unitTypes.map(label).join(', ') || rera.configurationText || '—');

    return (
        <PublicLayout>
            <Head title={`${project.name}, ${location}`}>
                <meta name="description" content={description} />
                <link rel="canonical" href={route('projects.show', project.slug)} />
                <meta property="og:title" content={`${project.name} — ${location}`} />
                <meta property="og:description" content={description} />
                {project.cover && <meta property="og:image" content={new URL(project.cover, route('home')).href} />}
            </Head>
            <JsonLd
                data={{
                    '@type': project.type === 'residential' ? 'ApartmentComplex' : 'Place',
                    name: project.name,
                    url: route('projects.show', project.slug),
                    address: {
                        '@type': 'PostalAddress',
                        streetAddress: project.address ?? undefined,
                        addressLocality: project.city ?? undefined,
                        addressRegion: 'Gujarat',
                        addressCountry: 'IN',
                    },
                    ...(project.latitude && project.longitude
                        ? { geo: { '@type': 'GeoCoordinates', latitude: project.latitude, longitude: project.longitude } }
                        : {}),
                    ...(project.cover ? { image: project.cover } : {}),
                }}
            />

            {/* ───────────── Hero ───────────── */}
            <section className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 md:pt-10">
                <Breadcrumbs
                    items={[
                        { label: 'Properties', href: route('properties.index') },
                        ...(project.locality ? [{ label: project.locality, href: null }] : []),
                        { label: project.name, href: null },
                    ]}
                />

                <div className="mt-8 flex flex-col gap-12 lg:mt-10 lg:flex-row lg:items-start lg:gap-14">
                    <div className="min-w-0 lg:flex-[6] lg:pt-8">
                        <div className="flex animate-rise flex-wrap items-center gap-2 [animation-delay:.05s]">
                            <span className="inline-flex items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700">
                                <span className="size-1.5 rounded-full bg-brand-500" aria-hidden />
                                {statusLabel(project.status)}
                            </span>
                            <VerificationBadge status={rera.status} source={reraSource} size="md" />
                            <span className="break-all rounded-full border border-ink-900/10 px-3 py-1 font-mono text-xs text-ink-600">
                                RERA {rera.number}
                            </span>
                        </div>

                        <h1 className="mt-6 animate-rise break-words font-display text-[44px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 [animation-delay:.14s] sm:text-[64px] xl:text-[84px]">
                            {project.name}
                        </h1>
                        <p className="mt-5 flex animate-rise items-center gap-2 text-lg text-ink-600 [animation-delay:.22s]">
                            <MapPin className="size-5 shrink-0 text-brand-700" aria-hidden /> {location}
                        </p>
                        {project.tagline && (
                            <p className="mt-3 max-w-[560px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.26s]">
                                {project.tagline}
                            </p>
                        )}

                        <dl className="mt-9 grid animate-rise grid-cols-2 gap-x-6 gap-y-6 border-t border-ink-900/10 pt-7 [animation-delay:.32s]">
                            <div className="col-span-2 min-w-0 sm:col-span-1">
                                <dt className="text-sm text-ink-400">Price</dt>
                                <dd className="mt-1 break-words font-display text-[30px] font-semibold leading-tight tracking-[-0.03em] text-ink-900 tabular-nums md:text-[34px]">
                                    {priceRange(project.priceMin, project.priceMax, project.priceOnRequest)}
                                </dd>
                            </div>
                            <div className="col-span-2 min-w-0 sm:col-span-1">
                                <dt className="text-sm text-ink-400">Configuration</dt>
                                <dd className="mt-1 break-words font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink-900 md:text-[26px]">
                                    {configuration}
                                </dd>
                            </div>
                            <HeroFact label="RERA completion" value={formatMonth(rera.revisedCompletion ?? rera.originalCompletion)} />
                            <HeroFact label="Possession (developer)" value={formatMonth(project.marketedPossession)} />
                        </dl>

                        <div className="mt-9 flex animate-rise flex-wrap items-center gap-2.5 [animation-delay:.42s]">
                            <EnquiryDialog project={enquiryProject} configurations={configLabels} trigger="Enquire" size="lg" />
                            <EnquiryDialog
                                project={enquiryProject}
                                configurations={configLabels}
                                mode="site_visit"
                                trigger="Book site visit"
                                variant="secondary"
                                size="lg"
                            />
                            <CompareButton kind="project" slug={project.slug} className="h-13" />
                            <SaveButton kind="project" slug={project.slug} className="h-13" />
                        </div>

                        {project.developer && (
                            <Link
                                href={route('developers.show', project.developer.slug)}
                                className={cn(
                                    'group mt-8 flex max-w-[520px] animate-rise items-center gap-4 rounded-[22px] border border-ink-900/[0.07] bg-surface/70 p-3 pr-5 transition-all duration-500 [animation-delay:.5s] hover:-translate-y-0.5 hover:bg-surface hover:shadow-[var(--shadow-card-hover)]',
                                    ease,
                                )}
                            >
                                <DeveloperMark developer={project.developer} className="size-12 rounded-2xl text-lg" />
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold text-ink-900">by {project.developer.name}</span>
                                    <span className="block text-sm text-ink-600">
                                        <TrackRecordLine stats={project.developer.stats} />
                                    </span>
                                </span>
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-brand-700 transition-transform duration-500 group-hover:rotate-45">
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </span>
                            </Link>
                        )}
                    </div>

                    <div className="min-w-0 lg:flex-[5]">
                        <HeroVisual project={project} gallery={gallery} active={active} rera={rera} booking={booking} />

                        {gallery.length > 1 && (
                            <div className="mt-6 animate-rise [animation-delay:.7s]">
                                <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 py-1.5 [scrollbar-width:thin]" aria-label="Gallery">
                                    {gallery.map((g, i) => (
                                        <li key={g.url} className="shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => setActive(i)}
                                                aria-label={`Show image ${i + 1}`}
                                                aria-pressed={i === active}
                                                className={cn(
                                                    'group block overflow-hidden rounded-[18px] ring-2 ring-offset-2 ring-offset-canvas transition-all duration-500',
                                                    ease,
                                                    i === active ? 'ring-brand-700' : 'opacity-75 ring-transparent hover:opacity-100',
                                                )}
                                            >
                                                <img
                                                    src={g.url}
                                                    alt=""
                                                    loading="lazy"
                                                    className={cn(
                                                        'h-[72px] w-[104px] object-cover transition-transform duration-[1400ms] group-hover:scale-[1.08]',
                                                        ease,
                                                    )}
                                                />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                                {gallery[active]?.caption && <p className="mt-2 text-sm text-ink-400">{gallery[active].caption}</p>}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <div className="mx-auto mt-14 max-w-[1320px] px-4 sm:px-6 md:mt-20">
                <SectionNav sections={sections} />

                {/* ───────────── Overview ───────────── */}
                <Section id="overview" title="Overview" eyebrow="The project">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                        {project.description && (
                            <p className="whitespace-pre-line text-lg leading-relaxed text-ink-600 lg:col-span-5">{project.description}</p>
                        )}
                        <div className={cn('min-w-0', project.description ? 'lg:col-span-7' : 'lg:col-span-12')}>
                            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
                                <BigFact label="Towers / blocks" value={project.totalTowers} />
                                <BigFact label="Total units" value={project.totalUnits?.toLocaleString('en-IN') ?? null} />
                                <BigFact label="Land area" value={rera.landAreaSqm ? rera.landAreaSqm.toLocaleString('en-IN') : null} unit="sq m" />
                                <BigFact label="Open space" value={project.openSpacePct ? project.openSpacePct : null} unit="%" />
                            </dl>
                            <dl className="mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-3">
                                <TextFact label="Project type" value={label(project.type)} />
                                <TextFact label="Plan approved by" value={rera.planAuthority ?? '—'} />
                                <TextFact label="Address" value={project.address ?? '—'} />
                            </dl>
                        </div>
                    </div>
                </Section>

                {/* ───────────── RERA ───────────── */}
                <Section id="rera" title="RERA verification" eyebrow="Official registration">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="min-w-0 lg:col-span-7">
                            <ReraCard {...rera} status={rera.status} source={reraSource} />
                        </div>
                        <div className="space-y-4 lg:col-span-5 lg:pt-2">
                            <p className="text-lg leading-relaxed text-ink-600">
                                PUNJIRAM imports this registration from the official Gujarat RERA portal and checks it before publishing. On-time
                                delivery is always measured against the <strong className="font-semibold text-ink-900">original</strong> completion
                                date.
                            </p>
                            {rera.extensions > 0 && (
                                <p className="rounded-[22px] bg-amber-50 p-5 text-amber-900 ring-1 ring-inset ring-amber-200">
                                    The completion date has been extended {rera.extensions} time{rera.extensions === 1 ? '' : 's'} on the RERA portal.
                                </p>
                            )}
                            {!rera.originalCompletion && (
                                <p className="rounded-[22px] bg-surface p-5 ring-1 ring-inset ring-ink-900/[0.07]">
                                    The original completion date is being confirmed from the RERA certificate.
                                </p>
                            )}
                        </div>
                    </div>
                </Section>

                {/* ───────────── Configuration ───────────── */}
                <Section id="configuration" title="Configuration & price" eyebrow="Homes on offer">
                    {configurations.length === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>
                            {rera.configurationText ? `On RERA: ${rera.configurationText}.` : 'Configurations are being added.'}
                            {rera.carpetSqmMin &&
                                ` Carpet area ${sqmToSqft(rera.carpetSqmMin).toLocaleString('en-IN')}–${sqmToSqft(rera.carpetSqmMax ?? rera.carpetSqmMin).toLocaleString('en-IN')} sq ft (RERA).`}
                        </p>
                    ) : (
                        <div className={cn(panel, 'overflow-x-auto')}>
                            <table className="w-full min-w-[620px] text-left text-sm">
                                <thead className="text-xs font-semibold uppercase tracking-[.1em] text-ink-400">
                                    <tr className="border-b border-ink-900/[0.07]">
                                        <th className="px-6 py-4 font-semibold">Type</th>
                                        <th className="px-6 py-4 font-semibold">Carpet area</th>
                                        <th className="px-6 py-4 font-semibold">Price</th>
                                        <th className="px-6 py-4 text-right font-semibold">Units</th>
                                        <th className="px-6 py-4 font-semibold">Source</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-ink-900/[0.06]">
                                    {configurations.map((c) => (
                                        <tr key={c.label} className="transition-colors duration-300 hover:bg-canvas/60">
                                            <td className="px-6 py-5 font-display text-lg font-semibold tracking-tight text-ink-900">{c.label}</td>
                                            <td className="px-6 py-5 tabular-nums">
                                                {c.carpetMin
                                                    ? `${c.carpetMin.toLocaleString('en-IN')}${c.carpetMax && c.carpetMax !== c.carpetMin ? `–${c.carpetMax.toLocaleString('en-IN')}` : ''} sq ft`
                                                    : '—'}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="font-semibold text-ink-900 tabular-nums">
                                                    {priceRange(c.priceMin, c.priceMax, c.priceOnRequest)}
                                                </span>
                                                {c.pricePerSqft && (
                                                    <span className="mt-0.5 block text-xs text-ink-400 tabular-nums">
                                                        {formatPrice(c.pricePerSqft)}/sq ft
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 text-right tabular-nums">{c.units ?? '—'}</td>
                                            <td className="px-6 py-5">
                                                <VerificationBadge status={c.verification} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <p className="mt-4 text-sm text-ink-400">
                        Prices are indicative. GST, stamp duty and other charges are extra unless stated. Confirm the cost sheet with the developer.
                    </p>
                </Section>

                {booking && <BookingSection booking={booking} />}

                {/* ───────────── Construction ───────────── */}
                <Section id="construction" title="Construction progress" eyebrow="As filed on RERA">
                    {construction.blocks.length === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>No construction update has been filed on RERA yet.</p>
                    ) : (
                        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {construction.blocks.map((b) => (
                                <li
                                    key={b.name}
                                    className={cn(
                                        panel,
                                        'flex flex-col p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
                                        ease,
                                    )}
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="font-display text-xl font-semibold tracking-tight text-ink-900">Block {b.name}</p>
                                        {b.buReceivedOn && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
                                                <Check className="size-3.5" aria-hidden /> BU / OC {formatMonth(b.buReceivedOn)}
                                            </span>
                                        )}
                                    </div>
                                    {b.progress !== null ? (
                                        <>
                                            <p className="mt-6 font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-ink-900 tabular-nums">
                                                {b.progress}
                                                <span className="text-2xl text-ink-400">%</span>
                                            </p>
                                            <Meter value={b.progress} label={`Block ${b.name} progress`} className="mt-4" />
                                            <p className="mt-3 text-xs text-ink-400">
                                                {b.progress}% as declared on RERA{b.asOf && ` · ${formatDate(b.asOf)}`}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="mt-6 text-sm text-ink-400">No percentage declared on RERA for this block.</p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {construction.reports.length > 0 && (
                        <p className="mt-4 text-sm text-ink-400">
                            {construction.reports.length} quarterly progress report{construction.reports.length === 1 ? '' : 's'} on RERA. Percentages
                            are shown only when backed by a RERA report.
                        </p>
                    )}
                </Section>

                {/* ───────────── Amenities ───────────── */}
                <Section id="amenities" title="Amenities" eyebrow="Living here">
                    {amenities.length === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>No amenities listed yet.</p>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {amenities.map((group) => (
                                <div key={group.category} className={cn(panel, 'p-6')}>
                                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink-900">{label(group.category)}</h3>
                                    <ul className="mt-4 divide-y divide-ink-900/[0.06]">
                                        {group.items.map((a) => (
                                            <li key={a.name} className="flex items-center gap-3 py-2.5 text-ink-900">
                                                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                                                    <Check className="size-3.5" aria-hidden />
                                                </span>
                                                <span className="min-w-0 flex-1">{a.name}</span>
                                                {a.status !== 'available' && (
                                                    <span className="shrink-0 text-xs text-ink-400">({label(a.status)})</span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    )}
                </Section>

                {/* ───────────── Plans ───────────── */}
                {plans.length > 0 && (
                    <Section id="plans" title="Plans" eyebrow="Layouts">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {plans.map((p) => (
                                <figure key={p.url} className={cn(panel, 'group overflow-hidden')}>
                                    <div className="overflow-hidden bg-white">
                                        <img
                                            src={p.url}
                                            alt={p.caption ?? label(p.collection)}
                                            className={cn(
                                                'aspect-[4/3] w-full object-contain transition-transform duration-[1400ms] group-hover:scale-[1.045]',
                                                ease,
                                            )}
                                            loading="lazy"
                                        />
                                    </div>
                                    <figcaption className="border-t border-ink-900/[0.07] px-5 py-4 text-sm font-medium text-ink-900">
                                        {p.caption ?? label(p.collection)}
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </Section>
                )}

                {/* ───────────── Approvals ───────────── */}
                <Section id="approvals" title="Approvals on record" eyebrow="Uploaded to RERA">
                    {approvals.length === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>No approvals listed on RERA yet.</p>
                    ) : (
                        <>
                            <ul className="flex flex-wrap gap-2.5">
                                {approvals.map((a) => (
                                    <li
                                        key={a.label + a.block}
                                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-surface py-1.5 pl-1.5 pr-4 text-sm text-ink-900"
                                    >
                                        <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                                            <FileCheck2 className="size-4" aria-hidden />
                                        </span>
                                        {a.label}
                                        {a.block && <span className="text-ink-400">· Block {a.block}</span>}
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-4 text-sm text-ink-400">
                                Listed as uploaded on the RERA portal.{' '}
                                <a href={reraSource.url ?? '#'} target="_blank" rel="noopener noreferrer" className={textLink}>
                                    View the documents on GujRERA <ExternalLink className="size-3.5" aria-hidden />
                                </a>
                            </p>
                        </>
                    )}
                </Section>

                {/* ───────────── Land & team ───────────── */}
                <Section id="team" title="Land & team" eyebrow="Who is involved">
                    {team.length === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>Not available.</p>
                    ) : (
                        <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                            {team.map((t) => (
                                <div key={t.role + t.name} className="border-t border-ink-900/10 py-5">
                                    <dt className="text-xs font-semibold uppercase tracking-[.1em] text-ink-400">{t.role}</dt>
                                    <dd className="mt-2 break-words font-display text-xl font-semibold tracking-tight text-ink-900">
                                        {t.name}
                                        {t.registrationNo && (
                                            <span className="mt-1 block font-sans text-sm font-normal tracking-normal text-ink-400">
                                                Reg. {t.registrationNo}
                                            </span>
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    <p className="mt-4 text-sm text-ink-400">Source: RERA registration.</p>
                </Section>

                {/* ───────────── Developer ───────────── */}
                <Section id="developer" title="About the developer" eyebrow="Know the builder">
                    {project.developer ? (
                        <DeveloperPanel developer={project.developer} />
                    ) : (
                        <p className={cn(panel, 'p-6 text-ink-600')}>The developer is not linked to this project yet.</p>
                    )}
                </Section>

                {/* ───────────── Records ───────────── */}
                <Section id="records" title="Public records" eyebrow="Complaints, orders, cases and notices">
                    {recordCount === 0 ? (
                        <p className={cn(panel, 'p-6 text-ink-600')}>
                            No published RERA complaints, orders, court cases or public notices for this project.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {records.complaints.map((c) => (
                                <RecordItem
                                    key={c.number}
                                    kind="RERA complaint"
                                    title={c.number}
                                    date={c.filedOn}
                                    status={c.status}
                                    summary={c.summary}
                                    url={c.sourceUrl}
                                />
                            ))}
                            {records.orders.map((o) => (
                                <RecordItem
                                    key={o.number ?? o.date}
                                    kind={`RERA order · ${label(o.type)}`}
                                    title={o.number ?? 'Order'}
                                    date={o.date}
                                    status={o.compliance}
                                    summary={o.summary}
                                    url={o.sourceUrl}
                                />
                            ))}
                            {records.cases.map((c) => (
                                <RecordItem
                                    key={c.number}
                                    kind={c.court ? `Court case · ${c.court}` : 'Court case'}
                                    title={c.number}
                                    date={c.filedOn}
                                    status={c.status}
                                    summary={c.summary}
                                    url={c.sourceUrl}
                                />
                            ))}
                            {records.public.map((r) => (
                                <RecordItem key={r.url} kind={r.source} title={r.title} date={r.date} summary={r.summary} url={r.url} />
                            ))}
                        </ul>
                    )}
                    <p className="mt-4 text-sm text-ink-400">
                        Records are summarised neutrally from public sources and reviewed before publishing. Developers can respond to any record.
                    </p>
                </Section>

                {/* ───────────── Location ───────────── */}
                <Section id="location" title="Location" eyebrow="Where it is">
                    <p className="mb-6 flex max-w-[720px] items-start gap-2.5 font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl">
                        <MapPin className="mt-1 size-5 shrink-0 text-brand-700" aria-hidden />
                        <span className="min-w-0 break-words">{project.address ?? location}</span>
                    </p>
                    {project.latitude && project.longitude ? (
                        <div className="isolate overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-card-hover)]">
                            <div className="overflow-hidden rounded-[26px]">
                                <ProjectMap
                                    points={[{ lat: project.latitude, lng: project.longitude, label: project.name }]}
                                    boundary={project.boundary}
                                    className="h-[360px] md:h-[460px]"
                                />
                            </div>
                        </div>
                    ) : (
                        <p className={cn(panel, 'p-6 text-ink-400')}>Map location not available.</p>
                    )}
                </Section>
            </div>

            {/* ───────────── Similar ───────────── */}
            {similar.length > 0 && (
                <section className="mx-auto max-w-[1320px] px-4 pb-16 pt-14 sm:px-6 md:pt-24" aria-labelledby="similar-title">
                    <div className="reveal-on-scroll mb-8 flex flex-wrap items-end justify-between gap-4">
                        <h2
                            id="similar-title"
                            className="font-display text-4xl font-semibold leading-none tracking-[-0.04em] text-ink-900 md:text-[56px]"
                        >
                            Similar projects
                        </h2>
                        <Link href={route('properties.index')} className={textLink}>
                            See all property <ArrowRight className="size-4" aria-hidden />
                        </Link>
                    </div>
                    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {similar.map((p) => (
                            <li key={p.id} className="reveal-on-scroll">
                                <ProjectCard project={p} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Mobile: enquiry bar always in reach (sits above the bottom navigation). */}
            <div className="fixed inset-x-0 bottom-16 z-30 px-3 pb-2 md:hidden">
                <div className="glass flex gap-1.5 rounded-full p-1.5 shadow-[0_18px_40px_-18px_rgb(31_31_27/0.45)]">
                    <EnquiryDialog project={enquiryProject} configurations={configLabels} trigger="Enquire" className="h-12 flex-1" />
                    <EnquiryDialog
                        project={enquiryProject}
                        configurations={configLabels}
                        mode="site_visit"
                        trigger="Site visit"
                        variant="secondary"
                        className="h-12 flex-1"
                    />
                </div>
            </div>
            <div className="h-24 md:hidden" aria-hidden />
        </PublicLayout>
    );
}

/** Arched hero photo (the selected gallery image, else the cover/illustration) with floating RERA and key-fact cards. */
function HeroVisual({
    project,
    gallery,
    active,
    rera,
    booking,
}: {
    project: Props['project'];
    gallery: Props['gallery'];
    active: number;
    rera: Props['rera'];
    booking: Booking | null;
}) {
    const image = gallery[active];
    const src = image?.url ?? project.cover;
    const facts = [
        project.totalTowers ? { value: project.totalTowers.toLocaleString('en-IN'), label: 'Towers / blocks' } : null,
        project.totalUnits ? { value: project.totalUnits.toLocaleString('en-IN'), label: 'Total units' } : null,
        project.openSpacePct ? { value: `${project.openSpacePct}%`, label: 'Open space' } : null,
    ].filter((f): f is { value: string; label: string } => f !== null);

    return (
        <div className="relative h-[460px] sm:h-[580px] lg:h-[640px]">
            <div className="group absolute inset-0 animate-unveil overflow-hidden rounded-[240px_240px_28px_28px] bg-brand-50 shadow-[var(--shadow-float)]">
                <div className={cn('absolute inset-0 animate-settle transition-transform duration-[1400ms] group-hover:scale-[1.045]', ease)}>
                    <Cover key={src ?? 'fallback'} src={src} alt={image?.alt ?? project.name} variant="tower" priority />
                </div>
                <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#141e16]/35 to-transparent"
                    aria-hidden
                />
                {gallery.length > 1 && (
                    <span className="absolute bottom-5 right-5 hidden rounded-full bg-ink-900/55 px-3.5 py-1.5 text-xs font-medium text-canvas tabular-nums backdrop-blur-md sm:inline-flex">
                        {active + 1} / {gallery.length}
                    </span>
                )}
            </div>

            <div className="glass absolute bottom-3 left-3 right-3 animate-rise rounded-[22px] p-4 shadow-[0_24px_50px_-24px_rgb(31_31_27/0.45)] [animation-delay:.6s] sm:bottom-auto sm:right-auto sm:-left-5 sm:top-[120px] sm:w-[260px] lg:-left-12">
                <div className="sm:animate-floaty">
                    <p className="flex items-center gap-2 text-[13px] font-semibold text-brand-700">
                        <CircleCheck className="size-4" aria-hidden /> RERA {rera.status === 'verified' ? 'verified' : 'registered'}
                    </p>
                    <p className="mt-2 break-all font-mono text-[12px] leading-normal text-ink-600">{rera.number}</p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-xs text-ink-600">
                        {rera.source.checkedAt && <span>Checked {formatDate(rera.source.checkedAt)}</span>}
                        {rera.source.url && (
                            <a
                                href={rera.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700 hover:underline"
                            >
                                View on {rera.source.name} <ExternalLink className="size-3" aria-hidden />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {(booking || facts.length > 0) && (
                <div className="absolute -right-6 bottom-[72px] hidden w-[240px] animate-rise rounded-[22px] bg-brand-700/90 p-[18px] text-canvas shadow-[0_30px_60px_-28px_rgb(18_38_25/0.7)] backdrop-blur-md [animation-delay:.78s] sm:block">
                    <div className="animate-floaty [animation-delay:1.6s]">
                        {booking ? (
                            <a href="#booking" className="block rounded-[14px]">
                                <span className="block text-xs uppercase tracking-[.08em] text-canvas/75">Units booked</span>
                                <span className="mt-2 block font-display text-[30px] font-semibold tracking-tight tabular-nums">
                                    {booking.booked.toLocaleString('en-IN')} of {booking.total.toLocaleString('en-IN')}
                                </span>
                                <span className="mb-3 block text-[13px] text-canvas/80">as declared by the promoter on RERA</span>
                                <Meter
                                    value={pct(booking.booked, booking.total)}
                                    label="Share of units booked"
                                    tone="bg-brand-100"
                                    track="bg-canvas/20"
                                    className="h-1.5"
                                />
                            </a>
                        ) : (
                            <dl className="grid grid-cols-2 gap-4">
                                {facts.map((f) => (
                                    <div key={f.label} className="flex flex-col">
                                        <dd className="font-display text-[28px] font-semibold leading-none tracking-tight tabular-nums">{f.value}</dd>
                                        <dt className="order-first mb-1 text-xs text-canvas/75">{f.label}</dt>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/** Progress bar that fills once it scrolls into view. */
function Meter({
    value,
    label,
    tone = 'bg-brand-700',
    track = 'bg-ink-900/[0.07]',
    className,
}: {
    value: number;
    label: string;
    tone?: string;
    track?: string;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(false);
    const v = Math.max(0, Math.min(100, value));

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            const id = requestAnimationFrame(() => setShown(true));
            return () => cancelAnimationFrame(id);
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.2 },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            role="progressbar"
            aria-valuenow={v}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
            className={cn('h-2 overflow-hidden rounded-full', track, className)}
        >
            <div className={cn('h-full rounded-full transition-[width] duration-[1600ms]', ease, tone)} style={{ width: shown ? `${v}%` : '0%' }} />
        </div>
    );
}

/** Units booked / available as the promoter declared on RERA — never presented as PUNJIRAM's own count. */
function BookingSection({ booking }: { booking: Booking }) {
    const share = pct(booking.booked, booking.total);
    const tables = [
        { title: 'By unit type', rows: booking.byType.map((r) => ({ ...r, name: r.type })) },
        ...(booking.byBlock.length > 1 ? [{ title: 'By block', rows: booking.byBlock.map((r) => ({ ...r, name: r.block })) }] : []),
    ];

    return (
        <Section id="booking" title="Units & booking" eyebrow="Declared by the promoter">
            <div className={cn(panel, 'p-6 md:p-10')}>
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <p className="min-w-0">
                        <span className="block font-display text-[48px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 tabular-nums md:text-[88px]">
                            {booking.booked.toLocaleString('en-IN')}
                            <span className="text-ink-400"> of {booking.total.toLocaleString('en-IN')}</span>
                        </span>
                        <span className="mt-3 block text-lg text-ink-600">units booked</span>
                    </p>
                    <dl className="flex gap-10">
                        <div className="flex flex-col-reverse">
                            <dt className="mt-1.5 text-sm text-ink-400">booked</dt>
                            <dd className="font-display text-[40px] font-semibold leading-none tracking-tight text-brand-700 tabular-nums">
                                {share}%
                            </dd>
                        </div>
                        <div className="flex flex-col-reverse">
                            <dt className="mt-1.5 text-sm text-ink-400">available</dt>
                            <dd className="font-display text-[40px] font-semibold leading-none tracking-tight text-ink-900 tabular-nums">
                                {booking.available.toLocaleString('en-IN')}
                            </dd>
                        </div>
                    </dl>
                </div>
                <Meter value={share} label="Share of units booked" className="mt-8 h-3" />
                <p className="mt-4 text-sm text-ink-400">
                    As declared by the promoter on RERA{booking.asOf && ` · as on ${formatDate(booking.asOf)}`}.
                </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {tables.map((t) => (
                    <div key={t.title} className={cn(panel, 'overflow-x-auto')}>
                        <table className="w-full min-w-[360px] text-left text-sm">
                            <caption className="px-6 pt-5 text-left text-xs font-semibold uppercase tracking-[.1em] text-ink-400">{t.title}</caption>
                            <thead className="text-xs text-ink-400">
                                <tr className="border-b border-ink-900/[0.07]">
                                    <th className="px-6 py-3 font-medium">
                                        <span className="sr-only">{t.title === 'By block' ? 'Block' : 'Unit type'}</span>
                                    </th>
                                    <th className="px-6 py-3 text-right font-medium">Units</th>
                                    <th className="px-6 py-3 text-right font-medium">Booked</th>
                                    <th className="px-6 py-3 text-right font-medium">Available</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-ink-900/[0.06]">
                                {t.rows.map((r) => (
                                    <tr key={r.name} className="transition-colors duration-300 hover:bg-canvas/60">
                                        <td className="px-6 py-4 font-semibold text-ink-900">{r.name}</td>
                                        <td className="px-6 py-4 text-right tabular-nums">{r.total}</td>
                                        <td className="px-6 py-4 text-right tabular-nums">{r.booked}</td>
                                        <td className="px-6 py-4 text-right font-semibold text-ink-900 tabular-nums">{r.available}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>
        </Section>
    );
}

/** Builder panel in the homepage "builder story" language: identity on deep green, delivery record beside it. */
function DeveloperPanel({ developer }: { developer: DeveloperStrip }) {
    const s = developer.stats;
    const total = Math.max(1, s?.completed ?? 0, (s?.completed ?? 0) + (s?.currentlyDelayed ?? 0));
    const rows = s
        ? [
              { label: 'Completed on the RERA date', value: s.onTime, tone: 'bg-brand-700' },
              { label: 'Completed after an extension', value: s.late, tone: 'bg-accent-500' },
              { label: 'Ongoing, past its original date', value: s.currentlyDelayed, tone: 'bg-ink-400' },
          ]
        : [];
    const measurable = s && s.completed + s.currentlyDelayed > 0;

    return (
        <div className="grid grid-cols-1 overflow-hidden rounded-[36px] border border-ink-900/[0.07] bg-surface lg:grid-cols-[5fr_6fr]">
            <div className="relative overflow-hidden bg-brand-700 p-8 text-canvas md:p-10">
                <svg
                    className="parallax pointer-events-none absolute -right-24 -top-28 size-[420px] opacity-[.14]"
                    viewBox="0 0 600 600"
                    aria-hidden="true"
                >
                    {[290, 210, 130].map((r) => (
                        <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
                    ))}
                </svg>
                <div className="relative flex h-full flex-col">
                    <DeveloperMark developer={developer} className="size-16 rounded-[20px] border-canvas/20 bg-canvas text-2xl" />
                    <p className="mt-8 text-sm font-semibold uppercase tracking-[.1em] text-canvas/75">Developer</p>
                    <h3 className="mt-2 break-words font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.04em] text-canvas md:text-[44px]">
                        {developer.name}
                    </h3>
                    <div className="mt-4">
                        <VerificationBadge status={developer.verificationStatus} />
                    </div>
                    <div className="mt-auto pt-10">
                        <Link
                            href={route('developers.show', developer.slug)}
                            className={cn(
                                'group inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-canvas px-7 font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)]',
                                ease,
                            )}
                        >
                            View full developer profile
                            <ArrowRight className={cn('size-[18px] transition-transform duration-300 group-hover:translate-x-1', ease)} aria-hidden />
                        </Link>
                    </div>
                </div>
            </div>

            <div className="p-8 md:p-10">
                <p className="text-sm font-semibold uppercase tracking-[.1em] text-brand-700">Track record</p>
                <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink-900">
                    <TrackRecordLine stats={s} />
                </p>
                {measurable ? (
                    <ul className="mt-8 flex flex-col gap-5">
                        {rows.map((r) => (
                            <li key={r.label}>
                                <span className="flex justify-between gap-4 text-ink-900">
                                    <span>{r.label}</span>
                                    <span className="font-semibold tabular-nums">{r.value}</span>
                                </span>
                                <Meter value={Math.round((r.value / total) * 100)} label={r.label} tone={r.tone} className="mt-2 h-1.5" />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-6 text-ink-600">No completed RERA projects to measure yet.</p>
                )}
                <p className="mt-8 text-xs text-ink-400">
                    Counted from GujRERA filings{s?.computedAt ? ` · updated ${formatDate(s.computedAt)}` : ''}. Never a score, never a ranking.
                </p>
            </div>
        </div>
    );
}

function DeveloperMark({ developer, className }: { developer: DeveloperStrip; className?: string }) {
    return (
        <span
            className={cn(
                'grid shrink-0 place-items-center overflow-hidden border border-line bg-canvas font-display font-bold text-brand-700',
                className,
            )}
        >
            {developer.logo ? <img src={developer.logo} alt="" className="size-full object-contain p-1" /> : developer.name.charAt(0)}
        </span>
    );
}

function HeroFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0">
            <dt className="text-sm text-ink-400">{label}</dt>
            <dd className="mt-1 break-words text-lg font-semibold text-ink-900">{value}</dd>
        </div>
    );
}

function BigFact({ label, value, unit }: { label: string; value: string | number | null; unit?: string }) {
    return (
        <div className="flex min-w-0 flex-col-reverse border-t border-ink-900/10 pt-4">
            <dt className="mt-2 text-sm text-ink-400">{label}</dt>
            <dd className="break-words font-display text-[40px] font-semibold leading-none tracking-[-0.04em] text-ink-900 tabular-nums md:text-[48px]">
                {value ?? '—'}
                {value !== null && unit && <span className="ml-1 text-lg tracking-normal text-ink-400">{unit}</span>}
            </dd>
        </div>
    );
}

function TextFact({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[.1em] text-ink-400">{label}</dt>
            <dd className="mt-1.5 break-words text-ink-900">{value}</dd>
        </div>
    );
}

function RecordItem({
    kind,
    title,
    date,
    status,
    summary,
    url,
}: {
    kind: string;
    title: string;
    date: string | null;
    status?: string;
    summary: string | null;
    url: string | null;
}) {
    return (
        <li className={cn(panel, 'p-6')}>
            <p className="text-xs font-semibold uppercase tracking-[.08em] text-ink-400">
                {kind} · {formatDate(date)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <p className="break-words font-display text-xl font-semibold tracking-tight text-ink-900">{title}</p>
                {status && <span className="rounded-full bg-ink-900/[0.05] px-2.5 py-0.5 text-xs font-medium text-ink-600">{label(status)}</span>}
            </div>
            {summary && <p className="mt-2 max-w-[820px] leading-relaxed text-ink-600">{summary}</p>}
            {url && (
                <a href={url} target="_blank" rel="noopener noreferrer" className={cn(textLink, 'text-sm')}>
                    Source <ExternalLink className="size-3.5" aria-hidden />
                </a>
            )}
        </li>
    );
}
