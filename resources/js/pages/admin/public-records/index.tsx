import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Newspaper, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { applyFilter, FilterBar } from '@/components/admin/filter-bar';
import { LinkList, LinkPicker, type Target, type TargetType } from '@/components/admin/link-picker';
import { PageHeader } from '@/components/admin/page-header';
import { ReasonDialog } from '@/components/admin/reason-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface RecordLink {
    id: number;
    type: string;
    relevance: string;
    label: string;
}

interface PublicRecord {
    id: number;
    type: string;
    impact: string;
    title: string;
    summary: string;
    sourceName: string;
    sourceUrl: string;
    publishedOn: string | null;
    language: string;
    reviewState: string;
    rejectionReason: string | null;
    isPublished: boolean;
    reviewedBy: string | null;
    links: RecordLink[];
}

const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function PublicRecords({
    records,
    filters,
    types,
    developers,
    targetTypes,
    targets,
}: {
    records: Paginated<PublicRecord>;
    filters: { q: string; type: string; state: string; developer: string; impact: string };
    types: string[];
    developers: TargetType[];
    targetTypes: TargetType[];
    targets: Target[];
}) {
    const [editing, setEditing] = useState<PublicRecord | 'new' | null>(null);
    const [linking, setLinking] = useState<PublicRecord | null>(null);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));

    const typeLabels = Object.fromEntries(targetTypes.map((t) => [t.value, t.label]));

    const remove = (r: PublicRecord) =>
        confirm(`Delete “${r.title}”?`) && router.delete(route('admin.public-records.destroy', r.id), { preserveScroll: true });

    const setState = (r: PublicRecord, action: 'publish' | 'unpublish') =>
        router.post(route('admin.public-records.publish', r.id), { action }, { preserveScroll: true });

    return (
        <AdminLayout title="Public records">
            <Head title="Public records" />
            <PageHeader
                title="Public records"
                description="News, notices and regulatory actions. Write a neutral summary in your own words, link it to the developer, entity or project it concerns, then publish."
                actions={
                    <Button onClick={() => setEditing('new')}>
                        <Plus /> Add record
                    </Button>
                }
            />

            <FilterBar value={filters.q} params={params} placeholder="Title, source or summary">
                <Select
                    className="w-auto"
                    value={filters.type}
                    onChange={(e) => applyFilter(params, 'type', e.target.value)}
                    aria-label="Record type"
                >
                    <option value="">All types</option>
                    {types.map((t) => (
                        <option key={t} value={t}>
                            {label(t)}
                        </option>
                    ))}
                </Select>
                <Select
                    className="w-auto"
                    value={filters.developer}
                    onChange={(e) => applyFilter(params, 'developer', e.target.value)}
                    aria-label="Developer"
                >
                    <option value="">All developers</option>
                    {developers.map((d) => (
                        <option key={d.value} value={d.value}>
                            {d.label}
                        </option>
                    ))}
                </Select>
                <Select className="w-auto" value={filters.impact} onChange={(e) => applyFilter(params, 'impact', e.target.value)} aria-label="Impact">
                    <option value="">Any impact</option>
                    <option value="adverse">Counts against them</option>
                    <option value="neutral">Neutral</option>
                </Select>
                <Select className="w-auto" value={filters.state} onChange={(e) => applyFilter(params, 'state', e.target.value)} aria-label="State">
                    <option value="">All states</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Not published</option>
                    <option value="pending">Awaiting review</option>
                    <option value="rejected">Rejected</option>
                </Select>
            </FilterBar>

            {records.data.length === 0 ? (
                <EmptyState
                    icon={Newspaper}
                    title="No public records"
                    description="Add the first one — a news report, a public notice or a regulatory action."
                    action={<Button onClick={() => setEditing('new')}>Add record</Button>}
                />
            ) : (
                <div className="space-y-3">
                    {records.data.map((r) => (
                        <Card key={r.id} className="p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                <div className="min-w-0 flex-1">
                                    <p className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-ink-900">{r.title}</span>
                                        <StatusPill status={r.isPublished ? 'published' : r.reviewState} />
                                        <span className="text-xs text-ink-400">{label(r.type)}</span>
                                        {r.impact === 'adverse' && (
                                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                                                Counts against them
                                            </span>
                                        )}
                                    </p>
                                    <p className="mt-1 text-sm text-ink-600">{r.summary}</p>
                                    <p className="mt-1 text-xs text-ink-400">
                                        {r.sourceName}
                                        {r.publishedOn && ` · ${formatDate(r.publishedOn)}`}
                                        {` · ${r.language.toUpperCase()}`} ·{' '}
                                        <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="hover:underline">
                                            source <ExternalLink className="inline size-3" aria-hidden />
                                        </a>
                                        {r.reviewedBy && ` · reviewed by ${r.reviewedBy}`}
                                    </p>
                                    {r.rejectionReason && <p className="mt-1 text-xs text-red-700">Rejected: {r.rejectionReason}</p>}
                                    <div className="mt-3">
                                        <LinkList
                                            links={r.links}
                                            typeLabels={typeLabels}
                                            onRemove={(id) =>
                                                router.delete(route('admin.public-records.links.destroy', [r.id, id]), { preserveScroll: true })
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Button variant="ghost" size="sm" onClick={() => setLinking(r)}>
                                        Links
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => setEditing(r)}>
                                        <Pencil /> Edit
                                    </Button>
                                    {r.isPublished ? (
                                        <Button variant="secondary" size="sm" onClick={() => setState(r, 'unpublish')}>
                                            Unpublish
                                        </Button>
                                    ) : (
                                        <Button size="sm" onClick={() => setState(r, 'publish')}>
                                            Publish
                                        </Button>
                                    )}
                                    {!r.isPublished && (
                                        <ReasonDialog
                                            url={route('admin.public-records.publish', r.id)}
                                            title={`Reject “${r.title}”`}
                                            description="Say why this record should not be shown. It stays in the list, marked rejected."
                                            trigger="Reject"
                                            submitLabel="Reject record"
                                            variant="ghost"
                                            extra={{ action: 'reject' }}
                                        />
                                    )}
                                    <Button variant="ghost" size="sm" aria-label={`Delete ${r.title}`} onClick={() => remove(r)}>
                                        <Trash2 />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
            <Pagination page={records} />

            <RecordDialog key={editing === 'new' ? 'new' : editing?.id} record={editing} types={types} onClose={() => setEditing(null)} />
            <LinksDialog record={linking} targetTypes={targetTypes} targets={targets} typeLabels={typeLabels} onClose={() => setLinking(null)} />
        </AdminLayout>
    );
}

type RecordForm = {
    record_type: string;
    impact: string;
    title: string;
    summary: string;
    source_name: string;
    source_url: string;
    published_on: string;
    language: string;
};

function RecordDialog({ record, types, onClose }: { record: PublicRecord | 'new' | null; types: string[]; onClose: () => void }) {
    const existing = record && record !== 'new' ? record : null;
    const form = useForm<RecordForm>({
        record_type: existing?.type ?? 'news',
        impact: existing?.impact ?? 'neutral',
        title: existing?.title ?? '',
        summary: existing?.summary ?? '',
        source_name: existing?.sourceName ?? '',
        source_url: existing?.sourceUrl ?? '',
        published_on: existing?.publishedOn ?? '',
        language: existing?.language ?? 'en',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (existing) form.put(route('admin.public-records.update', existing.id), options);
        else form.post(route('admin.public-records.store'), options);
    };

    return (
        <Dialog open={record !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={existing ? 'Edit record' : 'Add a public record'} className="sm:max-w-2xl">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <Field id="pr-title" label="Title" error={form.errors.title}>
                        <Input id="pr-title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required />
                    </Field>
                    <Field id="pr-type" label="Record type" error={form.errors.record_type}>
                        <Select id="pr-type" value={form.data.record_type} onChange={(e) => form.setData('record_type', e.target.value)}>
                            {types.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field
                        id="pr-impact"
                        label="Impact"
                        error={form.errors.impact}
                        hint="“Counts against them” feeds the PUNJIRAM Score. Use it only for records that reflect badly on the developer."
                    >
                        <Select id="pr-impact" value={form.data.impact} onChange={(e) => form.setData('impact', e.target.value)}>
                            <option value="neutral">Neutral — context only</option>
                            <option value="adverse">Counts against them</option>
                        </Select>
                    </Field>
                    <div className="sm:col-span-2">
                        <Field
                            id="pr-summary"
                            label="Summary"
                            error={form.errors.summary}
                            hint="Your own neutral words — never copied article text. State what happened and who it concerns."
                        >
                            <Textarea id="pr-summary" value={form.data.summary} onChange={(e) => form.setData('summary', e.target.value)} required />
                        </Field>
                    </div>
                    <Field id="pr-source" label="Source name" error={form.errors.source_name} hint="Publication or authority.">
                        <Input id="pr-source" value={form.data.source_name} onChange={(e) => form.setData('source_name', e.target.value)} required />
                    </Field>
                    <Field id="pr-url" label="Source URL" error={form.errors.source_url}>
                        <Input
                            id="pr-url"
                            type="url"
                            value={form.data.source_url}
                            onChange={(e) => form.setData('source_url', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="pr-date" label="Published on" error={form.errors.published_on}>
                        <Input
                            id="pr-date"
                            type="date"
                            value={form.data.published_on}
                            onChange={(e) => form.setData('published_on', e.target.value)}
                        />
                    </Field>
                    <Field id="pr-lang" label="Language" error={form.errors.language}>
                        <Select id="pr-lang" value={form.data.language} onChange={(e) => form.setData('language', e.target.value)}>
                            <option value="en">English</option>
                            <option value="gu">Gujarati</option>
                            <option value="hi">Hindi</option>
                        </Select>
                    </Field>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {existing ? 'Save record' : 'Add record'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function LinksDialog({
    record,
    targetTypes,
    targets,
    typeLabels,
    onClose,
}: {
    record: PublicRecord | null;
    targetTypes: TargetType[];
    targets: Target[];
    typeLabels: Record<string, string>;
    onClose: () => void;
}) {
    const [relevance, setRelevance] = useState('primary');

    return (
        <Dialog open={record !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title="Who this record is about" description={record?.title} className="sm:max-w-2xl">
                {record && (
                    <div className="space-y-4">
                        <LinkList
                            links={record.links}
                            typeLabels={typeLabels}
                            onRemove={(id) => router.delete(route('admin.public-records.links.destroy', [record.id, id]), { preserveScroll: true })}
                        />
                        <LinkPicker
                            types={targetTypes}
                            targets={targets}
                            extra={
                                <Select className="sm:w-40" value={relevance} onChange={(e) => setRelevance(e.target.value)} aria-label="Relevance">
                                    <option value="primary">Primary</option>
                                    <option value="mentioned">Mentioned</option>
                                </Select>
                            }
                            onAttach={(t) =>
                                router.post(
                                    route('admin.public-records.links.store', record.id),
                                    { linkable_type: t.type, linkable_id: t.id, relevance },
                                    { preserveScroll: true },
                                )
                            }
                        />
                        <div className="flex justify-end">
                            <Button type="button" variant="ghost" onClick={onClose}>
                                Done
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
