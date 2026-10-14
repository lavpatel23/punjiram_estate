import { Head, Link, router, useForm } from '@inertiajs/react';
import { Archive, ChevronDown, CircleCheck, CircleDashed, ExternalLink, ImagePlus, Pencil, Star, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Blockers } from '@/components/admin/blockers';
import { Facts } from '@/components/admin/facts';
import { PageHeader } from '@/components/admin/page-header';
import { Tabs } from '@/components/admin/tabs';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { cn, formatDateTime, formatPrice } from '@/lib/utils';
import type { Fact } from '@/types/admin';

interface ProjectForm {
    name: string;
    slug: string;
    tagline: string | null;
    description: string | null;
    developer_id: number | null;
    project_type: string;
    status: string;
    locality_id: number | null;
    address_line: string | null;
    pincode: string | null;
    total_units: number | null;
    total_towers: number | null;
    land_area_sqm: number | null;
    open_space_pct: number | null;
    latitude: number | null;
    longitude: number | null;
    max_floors: number | null;
    launch_date: string | null;
    marketed_possession_date: string | null;
}

interface Configuration {
    id?: number;
    unit_type: string;
    bhk: number | null;
    label: string;
    carpet_sqft_min: number | null;
    carpet_sqft_max: number | null;
    builtup_sqft: number | null;
    super_builtup_sqft: number | null;
    total_units: number | null;
    available_units: number | null;
    price_on_request: boolean;
    price_min: number | null;
    price_max: number | null;
    price_per_sqft: number | null;
    source_kind: string;
}

interface Props {
    completeness: CompletenessItem[];
    activity: ActivityItem[];
    project: ProjectForm & {
        id: number;
        publishState: string;
        archived: boolean;
        city: string;
        priceSummary: { min: string | null; max: string | null; bhk: number[]; onRequest: boolean };
        lockedFields: string[];
        reraValues: Record<string, string | number | null>;
        unitTypes: string[];
        carpetSqft: [string | null, string | null];
    };
    rera: { id: number; registrationNumber: string; sourceUrl: string; reviewState: string; facts: Fact[]; sections: ReraSection[] } | null;
    configurations: Configuration[];
    amenities: { id: number; name: string; category: string; selected: boolean; fromRera: boolean }[];
    media: { id: number; url: string; collection: string; caption: string | null; isPrimary: boolean; sourceKind: string }[];
    localities: { id: number; name: string }[];
    developers: { id: number; brand_name: string }[];
    statuses: string[];
    blockers: string[];
    can: { manage: boolean; publish: boolean };
}

type ReraSection =
    | { title: string; facts: Fact[] }
    | {
          title: string;
          columns: { key: string; label: string }[];
          rows: Record<string, string | number | null>[];
          searchable: boolean;
      };

/** Fields RERA keeps current, and fields RERA fills only while empty (ReraProjectSync). */
const RERA_FIELDS = ['status', 'total_units', 'total_towers', 'land_area_sqm', 'open_space_pct'];
const FILLED_FIELDS = ['developer_id', 'latitude', 'longitude', 'pincode', 'address_line', 'locality_id'];

type Tab = 'overview' | 'rera' | 'configurations' | 'amenities' | 'media' | 'activity';

const PROJECT_TYPES = ['residential', 'commercial', 'mixed_use', 'plotted', 'villa', 'township', 'industrial', 'other'];
export interface CompletenessItem {
    group: string;
    label: string;
    done: boolean;
    hint: string | null;
    required: boolean;
}

export interface ActivityItem {
    id: number;
    at: string | null;
    actor: string;
    action: string;
    subject: string | null;
    fields: string[];
}

const UNIT_TYPES = ['apartment', 'penthouse', 'duplex', 'villa', 'row_house', 'bungalow', 'plot', 'office', 'shop', 'showroom', 'warehouse', 'other'];
const label = (v: string) => v.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function ProjectEdit(props: Props) {
    const { project, can, blockers } = props;
    const [tab, setTab] = useState<Tab>('overview');
    const published = project.publishState === 'published';

    return (
        <AdminLayout title="Project">
            <Head title={project.name} />
            <PageHeader
                title={project.name}
                description={
                    <span className="flex flex-wrap items-center gap-2">
                        <Link href={route('admin.projects.index')} className="text-brand-500 hover:underline">
                            Projects
                        </Link>
                        · {project.city} <StatusPill status={project.status} /> <StatusPill status={project.publishState} />
                    </span>
                }
                actions={
                    project.archived ? (
                        can.manage && <Button onClick={() => router.post(route('admin.projects.restore', project.id))}>Restore project</Button>
                    ) : (
                        <>
                            {can.manage && !published && (
                                <Button
                                    variant="ghost"
                                    className="text-red-700"
                                    onClick={() =>
                                        confirm('Archive this project? It disappears from lists and searches; you can restore it later.') &&
                                        router.post(route('admin.projects.archive', project.id))
                                    }
                                >
                                    <Archive /> Archive
                                </Button>
                            )}
                            {can.publish &&
                                (published ? (
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            confirm('Hide this project from the site?') && router.post(route('admin.projects.unpublish', project.id))
                                        }
                                    >
                                        Unpublish
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => router.post(route('admin.projects.publish', project.id), {}, { preserveScroll: true })}
                                        disabled={blockers.length > 0}
                                    >
                                        Publish
                                    </Button>
                                ))}
                        </>
                    )
                }
            />
            {project.archived && (
                <p className="mb-6 rounded-xl bg-canvas p-4 text-sm text-ink-600">
                    This project is archived: hidden from admin lists and the website. Restore it to edit or publish.
                </p>
            )}
            {!published && !project.archived && (
                <div className="mb-6">
                    <Blockers blockers={blockers} />
                </div>
            )}

            <Completeness items={props.completeness} onGo={setTab} />

            <Tabs<Tab>
                value={tab}
                onChange={setTab}
                tabs={[
                    { key: 'overview', label: 'Overview' },
                    { key: 'rera', label: 'RERA' },
                    { key: 'configurations', label: 'Configurations & pricing', count: props.configurations.length },
                    { key: 'amenities', label: 'Amenities', count: props.amenities.filter((a) => a.selected).length },
                    { key: 'media', label: 'Images', count: props.media.length },
                    { key: 'activity', label: 'Activity', count: props.activity.length },
                ]}
            />

            {tab === 'overview' && <OverviewForm {...props} />}
            {tab === 'rera' && <ReraTab {...props} />}
            {tab === 'configurations' && <ConfigurationsTab {...props} />}
            {tab === 'amenities' && <AmenitiesTab {...props} />}
            {tab === 'media' && <MediaTab {...props} />}
            {tab === 'activity' && <ActivityTab {...props} />}
        </AdminLayout>
    );
}

function OverviewForm({ project, localities, developers, statuses, can }: Props) {
    const form = useForm<ProjectForm>({
        name: project.name,
        slug: project.slug,
        tagline: project.tagline ?? '',
        description: project.description ?? '',
        developer_id: project.developer_id,
        project_type: project.project_type,
        status: project.status,
        locality_id: project.locality_id,
        address_line: project.address_line ?? '',
        pincode: project.pincode ?? '',
        total_units: project.total_units,
        total_towers: project.total_towers,
        land_area_sqm: project.land_area_sqm,
        open_space_pct: project.open_space_pct,
        latitude: project.latitude,
        longitude: project.longitude,
        max_floors: project.max_floors,
        launch_date: project.launch_date ?? '',
        marketed_possession_date: project.marketed_possession_date ?? '',
    });
    const disabled = !can.manage;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.projects.update', project.id), { preserveScroll: true });
    };

    const num = (v: string) => (v === '' ? null : Number(v));

    return (
        <Card>
            <CardContent>
                <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                    <Field id="name" label="Project name" error={form.errors.name}>
                        <Input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} disabled={disabled} />
                    </Field>
                    <Field id="slug" label="URL slug" error={form.errors.slug} hint={`/projects/${form.data.slug}`}>
                        <Input id="slug" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} disabled={disabled} />
                    </Field>
                    <div className="md:col-span-2">
                        <Field id="tagline" label="Tagline" error={form.errors.tagline}>
                            <Input
                                id="tagline"
                                value={form.data.tagline ?? ''}
                                onChange={(e) => form.setData('tagline', e.target.value)}
                                disabled={disabled}
                            />
                        </Field>
                    </div>
                    <div className="md:col-span-2">
                        <Field
                            id="description"
                            label="Description"
                            error={form.errors.description}
                            hint="Factual, from public material. No superlatives."
                        >
                            <Textarea
                                id="description"
                                rows={6}
                                value={form.data.description ?? ''}
                                onChange={(e) => form.setData('description', e.target.value)}
                                disabled={disabled}
                            />
                        </Field>
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="developer_id" label="Developer brand" error={form.errors.developer_id}>
                            <Select
                                id="developer_id"
                                value={form.data.developer_id ?? ''}
                                onChange={(e) => form.setData('developer_id', num(e.target.value))}
                                disabled={disabled}
                            >
                                <option value="">— Not mapped —</option>
                                {developers.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.brand_name}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <ReraNote project={project} field="developer_id" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="locality_id" label="Locality" error={form.errors.locality_id}>
                            <Select
                                id="locality_id"
                                value={form.data.locality_id ?? ''}
                                onChange={(e) => form.setData('locality_id', num(e.target.value))}
                                disabled={disabled}
                            >
                                <option value="">—</option>
                                {localities.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.name}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <ReraNote project={project} field="locality_id" />
                    </div>
                    <Field id="project_type" label="Project type" error={form.errors.project_type}>
                        <Select
                            id="project_type"
                            value={form.data.project_type}
                            onChange={(e) => form.setData('project_type', e.target.value)}
                            disabled={disabled}
                        >
                            {PROJECT_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <div className="flex flex-col gap-1">
                        <Field id="status" label="Construction status" error={form.errors.status}>
                            <Select id="status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} disabled={disabled}>
                                {statuses.map((s) => (
                                    <option key={s} value={s}>
                                        {label(s)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <ReraNote project={project} field="status" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="address_line" label="Address" error={form.errors.address_line}>
                            <Input
                                id="address_line"
                                value={form.data.address_line ?? ''}
                                onChange={(e) => form.setData('address_line', e.target.value)}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="address_line" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="pincode" label="PIN code" error={form.errors.pincode}>
                            <Input
                                id="pincode"
                                inputMode="numeric"
                                maxLength={6}
                                value={form.data.pincode ?? ''}
                                onChange={(e) => form.setData('pincode', e.target.value)}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="pincode" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="total_units" label="Total units" error={form.errors.total_units}>
                            <Input
                                id="total_units"
                                type="number"
                                value={form.data.total_units ?? ''}
                                onChange={(e) => form.setData('total_units', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="total_units" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="total_towers" label="Towers / blocks" error={form.errors.total_towers}>
                            <Input
                                id="total_towers"
                                type="number"
                                value={form.data.total_towers ?? ''}
                                onChange={(e) => form.setData('total_towers', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="total_towers" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="land_area_sqm" label="Land area (sq m)" error={form.errors.land_area_sqm}>
                            <Input
                                id="land_area_sqm"
                                type="number"
                                step="0.01"
                                value={form.data.land_area_sqm ?? ''}
                                onChange={(e) => form.setData('land_area_sqm', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="land_area_sqm" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="open_space_pct" label="Open space (%)" error={form.errors.open_space_pct}>
                            <Input
                                id="open_space_pct"
                                type="number"
                                step="0.01"
                                value={form.data.open_space_pct ?? ''}
                                onChange={(e) => form.setData('open_space_pct', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="open_space_pct" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="latitude" label="Latitude" error={form.errors.latitude}>
                            <Input
                                id="latitude"
                                type="number"
                                step="0.000001"
                                value={form.data.latitude ?? ''}
                                onChange={(e) => form.setData('latitude', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="latitude" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <Field id="longitude" label="Longitude" error={form.errors.longitude}>
                            <Input
                                id="longitude"
                                type="number"
                                step="0.000001"
                                value={form.data.longitude ?? ''}
                                onChange={(e) => form.setData('longitude', num(e.target.value))}
                                disabled={disabled}
                            />
                        </Field>
                        <ReraNote project={project} field="longitude" />
                    </div>
                    <Field id="max_floors" label="Max floors" error={form.errors.max_floors}>
                        <Input
                            id="max_floors"
                            type="number"
                            value={form.data.max_floors ?? ''}
                            onChange={(e) => form.setData('max_floors', num(e.target.value))}
                            disabled={disabled}
                        />
                    </Field>
                    <Field id="launch_date" label="Launch date" error={form.errors.launch_date}>
                        <Input
                            id="launch_date"
                            type="date"
                            value={form.data.launch_date ?? ''}
                            onChange={(e) => form.setData('launch_date', e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    <Field
                        id="marketed_possession_date"
                        label="Possession (as marketed)"
                        error={form.errors.marketed_possession_date}
                        hint="The RERA completion date is shown separately."
                    >
                        <Input
                            id="marketed_possession_date"
                            type="date"
                            value={form.data.marketed_possession_date ?? ''}
                            onChange={(e) => form.setData('marketed_possession_date', e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    {can.manage && (
                        <div className="md:col-span-2">
                            <Button type="submit" disabled={form.processing || !form.isDirty}>
                                Save overview
                            </Button>
                        </div>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}

/** Where a field's value comes from, and a way back to RERA once it was corrected by hand. */
function ReraNote({ project, field }: { project: Props['project']; field: string }) {
    const locked = project.lockedFields.includes(field);
    const owned = RERA_FIELDS.includes(field);
    const reraValue = project.reraValues[field];

    if (!owned && !FILLED_FIELDS.includes(field)) {
        return null;
    }

    if (locked) {
        return (
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-amber-800">
                Corrected by hand — RERA imports won't change it.
                <button
                    type="button"
                    className="font-medium text-brand-500 hover:underline"
                    onClick={() => router.post(route('admin.projects.unlock', [project.id, field]), {}, { preserveScroll: true })}
                >
                    {owned ? `Use RERA value (${reraValue ?? '—'})` : 'Let RERA fill it again'}
                </button>
            </p>
        );
    }

    return (
        <p className="text-xs text-ink-400">
            {owned ? `From RERA: ${reraValue ?? '—'} · kept in step on every import` : 'Filled from RERA while empty'}
        </p>
    );
}

function ReraTab({ rera }: Props) {
    if (!rera) {
        return (
            <p className="rounded-md bg-amber-50 p-4 text-sm text-amber-900">
                No RERA registration is linked. Only RERA-registered projects can be listed.
            </p>
        );
    }

    const slug = (title: string) => 'rera-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle className="flex flex-wrap items-center gap-2">
                        {rera.registrationNumber} <StatusPill status={rera.reviewState} />
                    </CardTitle>
                    <CardDescription className="flex flex-wrap gap-3">
                        <span>
                            Everything imported from the RERA portal (no documents). Read-only here: each import refreshes it. To correct a value for
                            the website, edit it on the Overview tab — the field is then locked against imports.
                        </span>
                        <a
                            href={rera.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-500 hover:underline"
                        >
                            Official page <ExternalLink className="size-3" />
                        </a>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <nav aria-label="RERA sections" className="flex flex-wrap gap-2">
                        {rera.sections.map((section) => (
                            <a
                                key={section.title}
                                href={`#${slug(section.title)}`}
                                className="rounded-full border border-line px-3 py-1 text-xs text-ink-600 hover:border-brand-500 hover:text-brand-700"
                            >
                                {section.title}
                                {'rows' in section && <span className="ml-1 text-ink-400">{section.rows.length}</span>}
                            </a>
                        ))}
                    </nav>
                </CardContent>
            </Card>

            {rera.sections.map((section) => (
                <Card key={section.title} id={slug(section.title)} className="scroll-mt-20">
                    <CardHeader>
                        <CardTitle className="text-base">{section.title}</CardTitle>
                    </CardHeader>
                    <CardContent>{'facts' in section ? <Facts facts={section.facts} /> : <ReraTable section={section} />}</CardContent>
                </Card>
            ))}
        </div>
    );
}

const PAGE_SIZE = 50;

function ReraTable({ section }: { section: Extract<ReraSection, { rows: unknown }> }) {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(0);
    const needle = query.trim().toLowerCase();
    const rows = needle
        ? section.rows.filter((row) =>
              Object.values(row).some((v) =>
                  String(v ?? '')
                      .toLowerCase()
                      .includes(needle),
              ),
          )
        : section.rows;
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    return (
        <div className="space-y-3">
            {section.searchable && (
                <Input
                    type="search"
                    placeholder="Search units, e.g. A-302, booked, Shop"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setPage(0);
                    }}
                    className="max-w-sm"
                    aria-label={`Search ${section.title}`}
                />
            )}
            <div className="overflow-x-auto rounded-md border border-line">
                <table className="w-full text-left text-sm">
                    <thead className="bg-canvas text-xs uppercase tracking-wide text-ink-400">
                        <tr>
                            {section.columns.map((c) => (
                                <th key={c.key} className="whitespace-nowrap px-3 py-2 font-medium">
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {visible.map((row, i) => (
                            <tr key={i}>
                                {section.columns.map((c) => (
                                    <td key={c.key} className={cn('px-3 py-2 align-top', typeof row[c.key] === 'number' && 'tabular-nums')}>
                                        {row[c.key] ?? '—'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {rows.length > PAGE_SIZE && (
                <div className="flex items-center gap-3 text-sm text-ink-600">
                    <Button type="button" variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                        Previous
                    </Button>
                    <span>
                        {page * PAGE_SIZE + 1}–{Math.min(rows.length, (page + 1) * PAGE_SIZE)} of {rows.length}
                    </span>
                    <Button type="button" variant="secondary" size="sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
}

const emptyConfig: Configuration = {
    unit_type: 'apartment',
    bhk: 3,
    label: '3 BHK Apartment',
    carpet_sqft_min: null,
    carpet_sqft_max: null,
    builtup_sqft: null,
    super_builtup_sqft: null,
    total_units: null,
    available_units: null,
    price_on_request: false,
    price_min: null,
    price_max: null,
    price_per_sqft: null,
    source_kind: 'developer_document',
};

function ConfigurationsTab({ project, configurations, can }: Props) {
    const [editing, setEditing] = useState<Configuration | null>(null);

    return (
        <div className="space-y-4">
            <p className="text-sm text-ink-600">
                Search uses these: {project.priceSummary.bhk.length ? `${project.priceSummary.bhk.join(', ')} BHK` : 'no BHK yet'} ·{' '}
                {project.priceSummary.onRequest
                    ? 'price on request'
                    : project.priceSummary.min
                      ? `${formatPrice(Number(project.priceSummary.min))} – ${formatPrice(Number(project.priceSummary.max))}`
                      : 'no price yet'}
            </p>
            <Card className="divide-y divide-line">
                {configurations.length === 0 && (
                    <p className="p-5 text-sm text-ink-400">No configurations yet. Add unit types from the brochure or price sheet.</p>
                )}
                {configurations.map((c) => (
                    <div key={c.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-medium text-ink-900">{c.label}</p>
                            <p className="text-xs text-ink-400">
                                {c.carpet_sqft_min ? `${c.carpet_sqft_min}${c.carpet_sqft_max ? `–${c.carpet_sqft_max}` : ''} sq ft carpet · ` : ''}
                                {c.price_on_request
                                    ? 'Price on request'
                                    : c.price_min
                                      ? `${formatPrice(c.price_min)}${c.price_max ? ` – ${formatPrice(c.price_max)}` : ''}`
                                      : 'No price'}
                                {c.total_units ? ` · ${c.total_units} units` : ''}
                            </p>
                        </div>
                        {can.manage && (
                            <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => setEditing(c)}>
                                    <Pencil /> Edit
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        confirm(`Remove ${c.label}?`) &&
                                        router.delete(route('admin.projects.configurations.destroy', [project.id, c.id!]), { preserveScroll: true })
                                    }
                                >
                                    <Trash2 /> Remove
                                </Button>
                            </div>
                        )}
                    </div>
                ))}
            </Card>
            {can.manage && (
                <Button variant="secondary" onClick={() => setEditing(emptyConfig)}>
                    Add configuration
                </Button>
            )}
            {editing && <ConfigurationDialog projectId={project.id} config={editing} onClose={() => setEditing(null)} />}
        </div>
    );
}

function ConfigurationDialog({ projectId, config, onClose }: { projectId: number; config: Configuration; onClose: () => void }) {
    const form = useForm<Configuration>({ ...config });
    const num = (v: string) => (v === '' ? null : Number(v));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (config.id) {
            form.put(route('admin.projects.configurations.update', [projectId, config.id]), options);
        } else {
            form.post(route('admin.projects.configurations.store', projectId), options);
        }
    };

    const numberField = (key: keyof Configuration, text: string, hint?: string) => (
        <Field id={`cfg-${key}`} label={text} error={form.errors[key]} hint={hint}>
            <Input
                id={`cfg-${key}`}
                type="number"
                step="any"
                value={(form.data[key] as number | null) ?? ''}
                onChange={(e) => form.setData(key, num(e.target.value) as never)}
            />
        </Field>
    );

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={config.id ? `Edit ${config.label}` : 'Add configuration'} className="sm:max-w-2xl">
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
                    <Field id="cfg-unit_type" label="Unit type" error={form.errors.unit_type}>
                        <Select id="cfg-unit_type" value={form.data.unit_type} onChange={(e) => form.setData('unit_type', e.target.value)}>
                            {UNIT_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    {numberField('bhk', 'BHK', 'e.g. 2, 2.5, 3 — blank for plots / commercial')}
                    <div className="sm:col-span-2">
                        <Field id="cfg-label" label="Label" error={form.errors.label}>
                            <Input id="cfg-label" value={form.data.label} onChange={(e) => form.setData('label', e.target.value)} />
                        </Field>
                    </div>
                    {numberField('carpet_sqft_min', 'Carpet area from (sq ft)')}
                    {numberField('carpet_sqft_max', 'Carpet area to (sq ft)')}
                    {numberField('builtup_sqft', 'Built-up (sq ft)')}
                    {numberField('super_builtup_sqft', 'Super built-up (sq ft)')}
                    {numberField('total_units', 'Units of this type')}
                    {numberField('available_units', 'Available units')}
                    <label className="flex items-center gap-2 text-sm sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.data.price_on_request}
                            onChange={(e) => form.setData('price_on_request', e.target.checked)}
                            className="size-4 accent-brand-700"
                        />
                        Price on request
                    </label>
                    {!form.data.price_on_request && (
                        <>
                            {numberField('price_min', 'Price from (₹)')}
                            {numberField('price_max', 'Price to (₹)')}
                            {numberField('price_per_sqft', 'Price per sq ft (₹)')}
                        </>
                    )}
                    <Field id="cfg-source" label="Source" error={form.errors.source_kind}>
                        <Select id="cfg-source" value={form.data.source_kind} onChange={(e) => form.setData('source_kind', e.target.value)}>
                            <option value="developer_document">Developer document (brochure / price sheet)</option>
                            <option value="public_source">Public source</option>
                            <option value="admin_entry">Admin entry</option>
                        </Select>
                    </Field>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Save
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function AmenitiesTab({ project, amenities, can }: Props) {
    const [selected, setSelected] = useState<number[]>(amenities.filter((a) => a.selected).map((a) => a.id));
    const groups = Object.entries(
        amenities.reduce<Record<string, typeof amenities>>((acc, a) => {
            (acc[a.category] ??= []).push(a);
            return acc;
        }, {}),
    );
    const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

    return (
        <Card>
            <CardContent className="space-y-5">
                {groups.map(([category, items]) => (
                    <fieldset key={category}>
                        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">{label(category)}</legend>
                        <div className="flex flex-wrap gap-2">
                            {items.map((a) => (
                                <label
                                    key={a.id}
                                    className={cn(
                                        'flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm',
                                        selected.includes(a.id)
                                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                                            : 'border-line bg-surface text-ink-600',
                                    )}
                                >
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={selected.includes(a.id)}
                                        onChange={() => toggle(a.id)}
                                        disabled={!can.manage}
                                    />
                                    {a.name}
                                    {a.fromRera && <span className="text-[10px] font-semibold text-ink-400">RERA</span>}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                ))}
                {can.manage && (
                    <Button
                        onClick={() =>
                            router.put(route('admin.projects.amenities.update', project.id), { amenity_ids: selected }, { preserveScroll: true })
                        }
                    >
                        Save amenities
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}

const COLLECTIONS = [
    'gallery',
    'exterior',
    'interior',
    'amenity',
    'master_plan',
    'layout_plan',
    'floor_plan',
    'construction',
    'sample_flat',
    'location_map',
] as const;

/**
 * Images, section by section. The cover is a single image — whichever one is marked primary —
 * and every other section takes as many as you like.
 */
function MediaTab({ project, media, can }: Props) {
    const [section, setSection] = useState<string>('gallery');
    const cover = media.find((m) => m.isPrimary) ?? null;
    const groups = COLLECTIONS.map((c) => ({ collection: c, items: media.filter((m) => m.collection === c) })).filter(
        (g) => g.items.length > 0 || g.collection === section,
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Cover image</CardTitle>
                    <CardDescription>One image. It is what the project card, the search results and the page header use.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {cover ? (
                        <img
                            src={cover.url}
                            alt={cover.caption ?? project.name}
                            className="aspect-[4/3] w-full max-w-[280px] rounded-[var(--radius-card)] border border-line object-cover"
                        />
                    ) : (
                        <div className="grid aspect-[4/3] w-full max-w-[280px] place-items-center rounded-[var(--radius-card)] border border-dashed border-line bg-canvas text-sm text-ink-400">
                            No cover yet
                        </div>
                    )}
                    <div className="min-w-0 flex-1 text-sm text-ink-600">
                        {cover ? (
                            <p>
                                Taken from <span className="font-medium text-ink-900">{label(cover.collection)}</span>. To change it, use “Make cover”
                                on any image below.
                            </p>
                        ) : (
                            <p>Upload an image below, then press “Make cover” on the one buyers should see first.</p>
                        )}
                        {can.manage && <UploadForm project={project} collection="gallery" compact />}
                    </div>
                </CardContent>
            </Card>

            {can.manage && (
                <Card>
                    <CardHeader>
                        <CardTitle>Add images</CardTitle>
                        <CardDescription>
                            Developer-supplied or licensed images only — never files downloaded from the RERA portal. JPG, PNG or WebP, at least 600 ×
                            400, up to 8 MB. Pick the section first; you can select many files at once.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Section">
                            {COLLECTIONS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    aria-pressed={section === c}
                                    onClick={() => setSection(c)}
                                    className={cn(
                                        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors',
                                        section === c
                                            ? 'border-brand-700 bg-brand-700 font-semibold text-canvas'
                                            : 'border-ink-900/12 text-ink-600 hover:border-brand-500',
                                    )}
                                >
                                    {label(c)}
                                    <span className={cn('text-xs', section === c ? 'text-canvas/70' : 'text-ink-400')}>
                                        {media.filter((m) => m.collection === c).length}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <UploadForm project={project} collection={section} />
                    </CardContent>
                </Card>
            )}

            {media.length === 0 ? (
                <Card className="p-6 text-sm text-ink-600">No images yet. A project needs at least one before it can be published.</Card>
            ) : (
                groups
                    .filter((g) => g.items.length > 0)
                    .map((group) => (
                        <section key={group.collection}>
                            <h3 className="mb-2 flex items-baseline gap-2 text-sm font-semibold uppercase tracking-wider text-ink-400">
                                {label(group.collection)} <span className="text-xs normal-case text-ink-400">({group.items.length})</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                                {group.items.map((m) => (
                                    <figure key={m.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
                                        <img
                                            src={m.url}
                                            alt={m.caption ?? project.name}
                                            className="aspect-[4/3] w-full object-cover"
                                            loading="lazy"
                                        />
                                        <figcaption className="flex items-center justify-between gap-2 p-2 text-xs">
                                            <span className="truncate text-ink-600">
                                                {m.isPrimary ? <span className="font-semibold text-brand-700">Cover</span> : label(m.collection)}
                                            </span>
                                            {can.manage && (
                                                <span className="flex shrink-0 gap-1">
                                                    {!m.isPrimary && (
                                                        <button
                                                            onClick={() =>
                                                                router.post(
                                                                    route('admin.projects.media.primary', [project.id, m.id]),
                                                                    {},
                                                                    { preserveScroll: true },
                                                                )
                                                            }
                                                            title="Make this the cover"
                                                            aria-label="Make cover"
                                                            className="text-ink-400 hover:text-brand-700"
                                                        >
                                                            <Star className="size-4" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() =>
                                                            confirm('Delete this image?') &&
                                                            router.delete(route('admin.projects.media.destroy', [project.id, m.id]), {
                                                                preserveScroll: true,
                                                            })
                                                        }
                                                        aria-label="Delete"
                                                        className="text-ink-400 hover:text-red-600"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </span>
                                            )}
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                        </section>
                    ))
            )}
        </div>
    );
}

/** One upload, into one section. `compact` is the small version next to the cover. */
function UploadForm({ project, collection, compact = false }: { project: Props['project']; collection: string; compact?: boolean }) {
    const form = useForm<{ files: File[]; collection: string; source_kind: string; caption: string }>({
        files: [],
        collection,
        source_kind: 'developer_document',
        caption: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, collection }));
        form.post(route('admin.projects.media.store', project.id), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => form.reset('files', 'caption'),
        });
    };

    const fileErrors = Object.entries(form.errors).filter(([k]) => k.startsWith('files'));

    return (
        <form onSubmit={submit} className={cn('grid gap-3', compact ? 'mt-4' : 'md:grid-cols-[2fr_1fr_1fr_auto] md:items-end')}>
            <Field id={`files-${collection}-${compact}`} label={compact ? 'Upload an image for the cover' : 'Images'}>
                <Input
                    id={`files-${collection}-${compact}`}
                    type="file"
                    multiple={!compact}
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => form.setData('files', Array.from(e.target.files ?? []))}
                    className="pt-2"
                />
            </Field>
            {!compact && (
                <>
                    <Field id={`caption-${collection}`} label="Caption (optional)">
                        <Input id={`caption-${collection}`} value={form.data.caption} onChange={(e) => form.setData('caption', e.target.value)} />
                    </Field>
                    <Field id={`source-${collection}`} label="Source">
                        <Select
                            id={`source-${collection}`}
                            value={form.data.source_kind}
                            onChange={(e) => form.setData('source_kind', e.target.value)}
                        >
                            <option value="developer_document">From developer</option>
                            <option value="licensed_provider">Licensed</option>
                            <option value="admin_entry">Own photo</option>
                        </Select>
                    </Field>
                </>
            )}
            <Button type="submit" disabled={form.processing || form.data.files.length === 0}>
                <ImagePlus /> {compact ? 'Upload' : `Upload to ${label(collection)}`}
            </Button>
            {fileErrors.map(([k, v]) => (
                <p key={k} className="text-xs text-red-600 md:col-span-4">
                    {v}
                </p>
            ))}
        </form>
    );
}

/**
 * What this project still needs, grouped the way the tabs are. Shown when the editor opens so the
 * desk can see the gaps before hunting through five tabs.
 */
function Completeness({ items, onGo }: { items: CompletenessItem[]; onGo: (tab: Tab) => void }) {
    const [open, setOpen] = useState(false);
    const missing = items.filter((i) => !i.done);
    const done = items.length - missing.length;
    const pct = Math.round((done / Math.max(1, items.length)) * 100);
    const TAB_FOR: Record<string, Tab> = {
        Overview: 'overview',
        RERA: 'rera',
        Configurations: 'configurations',
        Amenities: 'amenities',
        Images: 'media',
    };

    return (
        <Card className="mb-6 overflow-hidden">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-canvas sm:p-5"
            >
                <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold text-ink-900">
                            {missing.length === 0 ? 'Everything we ask for is filled in' : `${missing.length} things still missing`}
                        </span>
                        <span className="text-sm text-ink-400">
                            {done} of {items.length} complete
                        </span>
                    </span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-900/[0.07]">
                        <span className="block h-full rounded-full bg-brand-700 transition-[width] duration-700" style={{ width: `${pct}%` }} />
                    </span>
                    {!open && missing.length > 0 && (
                        <span className="mt-2 block truncate text-xs text-ink-400">
                            {missing
                                .slice(0, 5)
                                .map((m) => m.label)
                                .join(' · ')}
                            {missing.length > 5 && ` · +${missing.length - 5} more`}
                        </span>
                    )}
                </span>
                <ChevronDown className={cn('size-5 shrink-0 text-ink-400 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
            </button>

            {open && (
                <div className="grid gap-x-8 gap-y-1.5 border-t border-line p-4 sm:grid-cols-2 sm:p-5">
                    {items.map((item) => (
                        <div key={`${item.group}-${item.label}`} className="flex items-start gap-2.5 py-1">
                            {item.done ? (
                                <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                            ) : (
                                <CircleDashed
                                    className={cn('mt-0.5 size-4 shrink-0', item.required ? 'text-amber-600' : 'text-ink-400')}
                                    aria-hidden
                                />
                            )}
                            <span className="min-w-0">
                                <button
                                    type="button"
                                    onClick={() => onGo(TAB_FOR[item.group] ?? 'overview')}
                                    className={cn('text-left text-sm hover:underline', item.done ? 'text-ink-600' : 'font-medium text-ink-900')}
                                >
                                    {item.label}
                                </button>
                                <span className="block text-xs text-ink-400">
                                    {item.group}
                                    {item.required && ' · required to publish'}
                                    {!item.done && item.hint ? ` · ${item.hint}` : ''}
                                </span>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
}

/** Who did what to this project, its configurations and its images. */
function ActivityTab({ activity }: Props) {
    if (activity.length === 0) {
        return <Card className="p-6 text-sm text-ink-600">Nothing has been recorded against this project yet.</Card>;
    }

    return (
        <Card className="divide-y divide-line">
            {activity.map((a) => (
                <div key={a.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-4">
                    <p className="w-44 shrink-0 text-xs text-ink-400">{formatDateTime(a.at)}</p>
                    <p className="min-w-0 flex-1 text-sm text-ink-900">
                        <span className="font-medium">{a.actor}</span> {label(a.action).toLowerCase()}
                        {a.subject && <span className="text-ink-600"> a {a.subject}</span>}
                        {a.fields.length > 0 && <span className="block text-xs text-ink-400">{a.fields.join(', ')}</span>}
                    </p>
                </div>
            ))}
        </Card>
    );
}
