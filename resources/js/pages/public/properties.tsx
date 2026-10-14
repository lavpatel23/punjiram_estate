import { Head, Link, router } from '@inertiajs/react';
import { ChevronDown, List, Map as MapIcon, MapPin, Search, SearchX, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

import { AreaPicker, type Area } from '@/components/public/area-picker';
import { Breadcrumbs, type Crumb } from '@/components/public/breadcrumbs';
import { JsonLd } from '@/components/public/json-ld';
import { PageHero, Reveal } from '@/components/public/page-hero';
import { ProjectCard } from '@/components/public/project-card';
import { ProjectMap } from '@/components/public/project-map';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';
import type { ProjectCardData } from '@/types/public';

interface Filters {
    q: string;
    locality: string;
    developer: string;
    bhk: number[];
    type: string;
    status: string;
    budget: string;
    possession: string;
    rera: string;
    sort: string;
}

interface Props {
    page: {
        heading: string;
        title: string;
        intro: string | null;
        metaDescription: string | null;
        noindex: boolean;
        crumbs: Crumb[];
        canonical: string;
        isCategory: boolean;
    };
    city: { name: string; slug: string };
    filters: Filters;
    options: { localities: Area[]; developers: { brand_name: string; slug: string }[]; budgets: string[] };
    results: Paginated<ProjectCardData>;
}

const BUDGET_LABELS: Record<string, string> = {
    'under-50-lakh': 'Under ₹50 L',
    '50-lakh-1-crore': '₹50 L – 1 Cr',
    '1-2-crore': '₹1 – 2 Cr',
    '2-5-crore': '₹2 – 5 Cr',
    'above-5-crore': 'Above ₹5 Cr',
};

const STATUSES = [
    { value: 'ready', label: 'Ready to move' },
    { value: 'under-construction', label: 'Under construction' },
    { value: 'upcoming', label: 'Upcoming' },
];

const TYPES = [
    { value: 'residential', label: 'Residential' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'mixed_use', label: 'Mixed-use' },
    { value: 'plotted', label: 'Plotted' },
    { value: 'villa', label: 'Villa' },
];

const RERA_TIMELINES = [
    { value: 'no-extension', label: 'No extension so far' },
    { value: 'extended', label: 'Extended at least once' },
];

const SORTS = [
    { value: 'relevance', label: 'Recommended' },
    { value: 'price_asc', label: 'Price: low to high' },
    { value: 'price_desc', label: 'Price: high to low' },
    { value: 'possession', label: 'RERA completion: soonest' },
    { value: 'track_record', label: 'Developer on-time record' },
];

const thisYear = new Date().getFullYear();
const ease = 'ease-[var(--ease-out-soft)]';

const sameFilters = (a: Filters, b: Filters) =>
    (Object.keys(a) as (keyof Filters)[]).every((k) => (k === 'bhk' ? a.bhk.join() === b.bhk.join() : a[k] === b[k]));

export default function Properties({ page, city, filters, options, results }: Props) {
    const [view, setView] = useState<'list' | 'map'>('list');
    const [sheetOpen, setSheetOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const [draft, setDraft] = useState<Filters>(filters);

    // Changing a filter on a category page moves the buyer to the full search, carrying the filters over.
    const baseUrl = route('properties.index');

    const apply = (next: Filters) => {
        const params: Record<string, string | number[] | undefined> = {
            city: city.slug,
            q: next.q || undefined,
            locality: next.locality || undefined,
            developer: next.developer || undefined,
            bhk: next.bhk.length ? next.bhk : undefined,
            type: next.type || undefined,
            status: next.status || undefined,
            budget: next.budget || undefined,
            possession: next.possession || undefined,
            rera: next.rera || undefined,
            sort: next.sort !== 'relevance' ? next.sort : undefined,
        };
        router.get(baseUrl, params, { preserveScroll: true, preserveState: true });
        setSheetOpen(false);
    };

    /** Apply a change straight away and keep the draft in step (used by the pills and the area picker). */
    const applyNow = (next: Filters) => {
        setDraft(next);
        apply(next);
    };

    const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const toggle = (key: 'type' | 'status' | 'budget' | 'rera', value: string) => set(key, draft[key] === value ? '' : value);
    const toggleBhk = (n: number) => set('bhk', draft.bhk.includes(n) ? draft.bhk.filter((b) => b !== n) : [...draft.bhk, n].sort());
    const activeCount =
        [filters.locality, filters.developer, filters.type, filters.status, filters.budget, filters.possession, filters.rera].filter(Boolean).length +
        filters.bhk.length;
    const dirty = !sameFilters(draft, { ...filters, sort: draft.sort });

    const clear = () => {
        const cleared = {
            ...filters,
            q: draft.q,
            locality: '',
            developer: '',
            bhk: [],
            type: '',
            status: '',
            budget: '',
            possession: '',
            rera: '',
        };
        setDraft(cleared);
        apply(cleared);
    };

    /** The pill row's "Clear all" drops the search text too — every pill it shows goes. */
    const clearAll = () =>
        applyNow({ ...filters, q: '', locality: '', developer: '', bhk: [], type: '', status: '', budget: '', possession: '', rera: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        apply(draft);
    };

    // The mobile sheet closes with Escape, like any dialog.
    useEffect(() => {
        if (!sheetOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheetOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [sheetOpen]);

    // What is actually applied right now — shown as pills the buyer can drop one at a time.
    const areaName = options.localities.find((l) => l.slug === filters.locality)?.name;
    const developerName = options.developers.find((d) => d.slug === filters.developer)?.brand_name;
    const applied: { key: string; label: string; remove: () => void }[] = [
        ...(filters.q ? [{ key: 'q', label: `“${filters.q}”`, remove: () => applyNow({ ...filters, q: '' }) }] : []),
        ...(areaName ? [{ key: 'locality', label: areaName, remove: () => applyNow({ ...filters, locality: '' }) }] : []),
        ...filters.bhk.map((n) => ({
            key: `bhk-${n}`,
            label: `${n}${n === 5 ? '+' : ''} BHK`,
            remove: () => applyNow({ ...filters, bhk: filters.bhk.filter((b) => b !== n) }),
        })),
        ...(filters.budget
            ? [{ key: 'budget', label: BUDGET_LABELS[filters.budget] ?? filters.budget, remove: () => applyNow({ ...filters, budget: '' }) }]
            : []),
        ...(filters.status
            ? [
                  {
                      key: 'status',
                      label: STATUSES.find((x) => x.value === filters.status)?.label ?? filters.status,
                      remove: () => applyNow({ ...filters, status: '' }),
                  },
              ]
            : []),
        ...(filters.type
            ? [
                  {
                      key: 'type',
                      label: TYPES.find((x) => x.value === filters.type)?.label ?? filters.type,
                      remove: () => applyNow({ ...filters, type: '' }),
                  },
              ]
            : []),
        ...(filters.possession
            ? [{ key: 'possession', label: `Ready by Dec ${filters.possession}`, remove: () => applyNow({ ...filters, possession: '' }) }]
            : []),
        ...(developerName ? [{ key: 'developer', label: developerName, remove: () => applyNow({ ...filters, developer: '' }) }] : []),
        ...(filters.rera
            ? [
                  {
                      key: 'rera',
                      label: RERA_TIMELINES.find((x) => x.value === filters.rera)?.label ?? filters.rera,
                      remove: () => applyNow({ ...filters, rera: '' }),
                  },
              ]
            : []),
    ];

    const bhkChips = [1, 2, 3, 4, 5].map((n) => (
        <Chip key={n} active={draft.bhk.includes(n)} onClick={() => toggleBhk(n)}>
            {n}
            {n === 5 ? '+' : ''} BHK
        </Chip>
    ));
    const budgetChips = options.budgets.map((b) => (
        <Chip key={b} active={draft.budget === b} onClick={() => toggle('budget', b)}>
            {BUDGET_LABELS[b] ?? b}
        </Chip>
    ));
    const statusChips = STATUSES.map((s) => (
        <Chip key={s.value} active={draft.status === s.value} onClick={() => toggle('status', s.value)}>
            {s.label}
        </Chip>
    ));
    const typeChips = TYPES.map((t) => (
        <Chip key={t.value} active={draft.type === t.value} onClick={() => toggle('type', t.value)}>
            {t.label}
        </Chip>
    ));
    const reraChips = RERA_TIMELINES.map((r) => (
        <Chip key={r.value} active={draft.rera === r.value} onClick={() => toggle('rera', r.value)}>
            {r.label}
        </Chip>
    ));

    // Picking an area applies straight away: it is the filter buyers reach for first.
    const areaPicker = (id: string, className?: string) => (
        <AreaPicker
            inputId={id}
            className={className}
            areas={options.localities}
            cityName={city.name}
            placeholder="Any area"
            value={draft.locality}
            onSelect={(a) => applyNow({ ...draft, locality: a?.slug ?? '' })}
        />
    );
    const possessionSelect = (id: string) => (
        <Select id={id} value={draft.possession} onChange={(e) => set('possession', e.target.value)} className="rounded-full">
            <option value="">Any time</option>
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <option key={i} value={thisYear + i}>
                    Dec {thisYear + i}
                </option>
            ))}
        </Select>
    );
    const developerSelect = (id: string) => (
        <Select id={id} value={draft.developer} onChange={(e) => set('developer', e.target.value)} className="rounded-full">
            <option value="">Any developer</option>
            {options.developers.map((d) => (
                <option key={d.slug} value={d.slug}>
                    {d.brand_name}
                </option>
            ))}
        </Select>
    );

    const actions = (stretch: boolean) => (
        <div className={cn('flex items-center gap-2', stretch && 'w-full')}>
            <Button
                type="submit"
                className={cn(stretch ? 'flex-1' : '', dirty && 'shadow-[0_14px_30px_-14px_rgb(18_38_25/0.6)] ring-4 ring-brand-100/70')}
            >
                Show results
            </Button>
            <Button type="button" variant="ghost" onClick={clear}>
                Clear
            </Button>
        </div>
    );

    const points = results.data
        .filter((p) => p.latitude && p.longitude)
        .map((p) => ({ lat: p.latitude!, lng: p.longitude!, label: p.name, href: route('projects.show', p.slug) }));

    const resultKey = `${results.current_page}-${JSON.stringify(filters)}`;

    return (
        <PublicLayout>
            <Head title={page.title}>
                <meta
                    name="description"
                    content={
                        page.metaDescription ?? `${page.heading}. RERA-registered projects with the developer's track record and source-linked facts.`
                    }
                />
                <link rel="canonical" href={page.canonical} />
                {(page.noindex || results.total === 0) && <meta name="robots" content="noindex" />}
            </Head>
            <JsonLd
                data={{
                    '@type': 'ItemList',
                    name: page.heading,
                    itemListElement: results.data.map((p, i) => ({
                        '@type': 'ListItem',
                        position: (results.from ?? 1) + i,
                        url: route('projects.show', p.slug),
                        name: p.name,
                    })),
                }}
            />

            <div className="mx-auto max-w-[1320px] px-6 pt-6">
                <Breadcrumbs items={page.crumbs} />
            </div>

            <PageHero
                className="pb-8 md:pt-8"
                eyebrow={
                    <>
                        <MapPin className="size-4" aria-hidden /> {city.name}
                    </>
                }
                title={page.heading}
                description={
                    <p>
                        <span
                            key={results.total}
                            className="inline-block animate-rise font-display font-semibold text-ink-900 [animation-duration:.45s]"
                        >
                            {results.total} project{results.total === 1 ? '' : 's'}
                        </span>
                        {page.intro && <span> · {page.intro}</span>}
                    </p>
                }
            />

            <div className="mx-auto max-w-[1320px] px-3 sm:px-6">
                {/* Sticky glass filter bar */}
                <form
                    onSubmit={submit}
                    aria-label="Search and filter projects"
                    className="glass relative z-30 animate-rise rounded-[28px] p-2 shadow-[0_24px_50px_-30px_rgb(31_31_27/0.45)] [animation-delay:.3s] md:sticky md:top-[88px] md:rounded-[32px]"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex min-h-[52px] min-w-0 flex-[1_1_220px] items-center gap-2.5 rounded-full border border-ink-900/[0.07] bg-surface pl-4 pr-1.5 transition-colors focus-within:border-brand-500">
                            <Search className="size-[18px] shrink-0 text-brand-700" aria-hidden />
                            <input
                                value={draft.q}
                                onChange={(e) => set('q', e.target.value)}
                                placeholder="Project, developer or RERA no."
                                aria-label="Search"
                                className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-ink-900 outline-none placeholder:text-ink-400"
                            />
                            <button
                                type="submit"
                                className={cn(
                                    'inline-flex min-h-11 shrink-0 items-center rounded-full bg-brand-700 px-5 text-sm font-semibold text-canvas transition-all duration-300 hover:bg-brand-900',
                                    ease,
                                )}
                            >
                                Search
                            </button>
                        </div>

                        {areaPicker('bar-area', 'hidden w-[240px] flex-[0_0_auto] lg:block [&>div]:min-h-[52px] [&>div]:rounded-full')}

                        <div className="flex w-full items-center gap-2 sm:w-auto">
                            <button
                                type="button"
                                onClick={() => setSheetOpen(true)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/12 bg-surface px-4 text-sm font-semibold text-ink-900 transition-colors hover:border-ink-900/25 lg:hidden"
                            >
                                <SlidersHorizontal className="size-4" aria-hidden /> Filters
                                {activeCount > 0 && (
                                    <span className="grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] text-canvas">
                                        <span className="sr-only">(</span>
                                        {activeCount}
                                        <span className="sr-only"> active)</span>
                                    </span>
                                )}
                            </button>
                            <div className="relative min-w-0 flex-1 sm:flex-none">
                                <Select
                                    className="h-11 w-full appearance-none rounded-full pr-9 text-sm sm:w-auto"
                                    value={filters.sort}
                                    onChange={(e) => apply({ ...filters, sort: e.target.value })}
                                    aria-label="Sort by"
                                >
                                    {SORTS.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </Select>
                                <ChevronDown
                                    className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400"
                                    aria-hidden
                                />
                            </div>
                            <ViewToggle view={view} onChange={setView} />
                        </div>
                    </div>

                    {/* Desktop chips — mirrors the homepage search panel */}
                    <div className="hidden flex-wrap items-center gap-x-3 gap-y-2 px-1.5 pb-1 pt-2.5 lg:flex">
                        <ChipGroup label="Bedrooms">{bhkChips}</ChipGroup>
                        <Divider />
                        <ChipGroup label="Budget">{budgetChips}</ChipGroup>
                        <Divider />
                        <ChipGroup label="Construction status">{statusChips}</ChipGroup>
                        <span className="flex-1" />
                        <button
                            type="button"
                            aria-expanded={moreOpen}
                            aria-controls="more-filters"
                            onClick={() => setMoreOpen(!moreOpen)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-700/[0.07]"
                        >
                            More filters
                            <ChevronDown className={cn('size-4 transition-transform duration-500', ease, moreOpen && 'rotate-180')} aria-hidden />
                        </button>
                        {actions(false)}
                    </div>

                    {moreOpen && (
                        <div
                            id="more-filters"
                            className="hidden animate-rise border-t border-ink-900/[0.07] px-1.5 pb-2 pt-4 [animation-duration:.5s] lg:block"
                        >
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                <ChipGroup label="Property type">{typeChips}</ChipGroup>
                                <Divider />
                                <ChipGroup label="RERA timeline">{reraChips}</ChipGroup>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <SelectField id="bar-possession" label="RERA completion by">
                                    {possessionSelect('bar-possession')}
                                </SelectField>
                                <SelectField id="bar-developer" label="Developer">
                                    {developerSelect('bar-developer')}
                                </SelectField>
                            </div>
                        </div>
                    )}
                </form>

                {applied.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filters in use">
                        <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">Filtering by</span>
                        {applied.map((f) => (
                            <button
                                key={f.key}
                                type="button"
                                onClick={f.remove}
                                className={cn(
                                    'group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink-900/[0.07] bg-surface py-1 pl-3.5 pr-2 text-sm font-medium text-ink-900 transition-colors hover:border-brand-500',
                                    ease,
                                )}
                            >
                                {f.label}
                                <span className="grid size-5 place-items-center rounded-full text-ink-400 transition-colors group-hover:bg-ink-900/[0.06] group-hover:text-ink-900">
                                    <X className="size-3.5" aria-hidden />
                                </span>
                                <span className="sr-only">Remove this filter</span>
                            </button>
                        ))}
                        {applied.length > 1 && (
                            <button
                                type="button"
                                onClick={clearAll}
                                className="min-h-9 rounded-full px-3 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
                            >
                                Clear all
                            </button>
                        )}
                    </div>
                )}

                <div className="mt-8 min-w-0">
                    {results.total === 0 ? (
                        <div className="animate-rise">
                            <EmptyState
                                icon={SearchX}
                                title="No published projects match yet"
                                description="We only list RERA-registered projects after our team has reviewed them. Try fewer filters or another locality."
                                action={
                                    <Button asChild variant="secondary">
                                        <Link href={route('properties.index')}>See all projects</Link>
                                    </Button>
                                }
                            />
                        </div>
                    ) : view === 'map' ? (
                        <div className="animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] shadow-[var(--shadow-float)] [animation-duration:.6s]">
                            <ProjectMap points={points} className="h-[60vh] min-h-[360px]" />
                            {points.length === 0 && (
                                <p className="bg-surface px-6 py-10 text-center text-sm text-ink-600">
                                    None of the projects on this page have a mapped location yet.
                                </p>
                            )}
                        </div>
                    ) : (
                        <ul key={resultKey} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {results.data.map((p, i) =>
                                i < 6 ? (
                                    <li key={p.id} className="flex animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
                                        <ProjectCard project={p} className="w-full" />
                                    </li>
                                ) : (
                                    <Reveal key={p.id} as="li" className="flex">
                                        <ProjectCard project={p} className="w-full" />
                                    </Reveal>
                                ),
                            )}
                        </ul>
                    )}
                    <div className="mt-6 flex items-center gap-2 text-sm text-ink-600">
                        <ShieldCheck className="size-4 shrink-0 text-brand-700" aria-hidden /> Only RERA-registered projects are listed.
                    </div>
                    <Pagination page={results} />
                </div>
            </div>

            {sheetOpen && (
                <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filters-sheet-title">
                    <button
                        type="button"
                        className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]"
                        onClick={() => setSheetOpen(false)}
                        aria-label="Close filters"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex max-h-[90vh] animate-rise flex-col rounded-t-[32px] bg-surface shadow-[var(--shadow-float)] [animation-duration:.5s]">
                        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink-900/15" aria-hidden />
                        <div className="flex items-center justify-between px-5 pb-2 pt-3">
                            <h2 id="filters-sheet-title" className="font-display text-2xl font-semibold tracking-[-0.03em]">
                                Filters
                            </h2>
                            <button
                                type="button"
                                onClick={() => setSheetOpen(false)}
                                aria-label="Close"
                                className="grid size-11 place-items-center rounded-full text-ink-600 transition-colors hover:bg-ink-900/[0.05] hover:text-ink-900"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
                            <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-6 pt-2">
                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">Area</span>
                                    {areaPicker('sheet-area')}
                                </div>
                                <ChipGroup label="BHK" stacked>
                                    {bhkChips}
                                </ChipGroup>
                                <ChipGroup label="Budget" stacked>
                                    {budgetChips}
                                </ChipGroup>
                                <ChipGroup label="Construction status" stacked>
                                    {statusChips}
                                </ChipGroup>
                                <SelectField id="sheet-possession" label="RERA completion by">
                                    {possessionSelect('sheet-possession')}
                                </SelectField>
                                <ChipGroup label="Property type" stacked>
                                    {typeChips}
                                </ChipGroup>
                                <SelectField id="sheet-developer" label="Developer">
                                    {developerSelect('sheet-developer')}
                                </SelectField>
                                <ChipGroup label="RERA timeline" stacked>
                                    {reraChips}
                                </ChipGroup>
                            </div>
                            <div className="border-t border-ink-900/[0.07] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">{actions(true)}</div>
                        </form>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}

function ChipGroup({ label, children, stacked = false }: { label: string; children: ReactNode; stacked?: boolean }) {
    if (stacked) {
        return (
            <fieldset className="min-w-0">
                <legend className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</legend>
                <div className="flex flex-wrap gap-2">{children}</div>
            </fieldset>
        );
    }

    return (
        <div role="group" aria-label={label} className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-ink-400" aria-hidden>
                {label}
            </span>
            {children}
        </div>
    );
}

function SelectField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                {label}
            </label>
            {children}
        </div>
    );
}

function Divider() {
    return <span className="h-6 w-px bg-ink-900/10" aria-hidden />;
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-all duration-[400ms] hover:-translate-y-px active:scale-[.98]',
                ease,
                active
                    ? 'border-brand-700 bg-brand-700 text-canvas shadow-[0_10px_24px_-14px_rgb(18_38_25/0.7)]'
                    : 'border-ink-900/12 bg-surface text-ink-600 hover:border-ink-900/25 hover:text-brand-700',
            )}
        >
            {children}
        </button>
    );
}

function ViewToggle({ view, onChange }: { view: 'list' | 'map'; onChange: (v: 'list' | 'map') => void }) {
    return (
        <div className="relative flex shrink-0 rounded-full border border-ink-900/[0.07] bg-surface p-1" role="group" aria-label="View">
            <span
                aria-hidden
                className={cn(
                    'absolute inset-y-1 left-1 w-11 rounded-full bg-brand-700 transition-transform duration-500',
                    ease,
                    view === 'map' && 'translate-x-11',
                )}
            />
            {(
                [
                    { id: 'list', label: 'List view', icon: List },
                    { id: 'map', label: 'Map view', icon: MapIcon },
                ] as const
            ).map(({ id, label, icon: Icon }) => (
                <button
                    key={id}
                    type="button"
                    onClick={() => onChange(id)}
                    aria-pressed={view === id}
                    aria-label={label}
                    className={cn(
                        'relative grid size-11 place-items-center rounded-full transition-colors duration-300',
                        view === id ? 'text-canvas' : 'text-ink-600 hover:text-brand-700',
                    )}
                >
                    <Icon className="size-4" />
                </button>
            ))}
        </div>
    );
}
