import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Gavel, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { applyFilter, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

export interface Court {
    id: number;
    name: string;
    type: string;
}

interface Row {
    id: number;
    caseNumber: string;
    title: string | null;
    court: string | null;
    status: string;
    filedOn: string | null;
    nextHearingOn: string | null;
    isPublished: boolean;
    reviewState: string;
    parties: number;
    events: number;
}

export const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const columns: ColumnDef<Row, unknown>[] = [
    {
        header: 'Case',
        accessorKey: 'caseNumber',
        cell: ({ row }) => (
            <Link href={route('admin.legal-cases.show', row.original.id)} className="font-medium text-brand-700 hover:underline">
                {row.original.caseNumber}
                {row.original.title && <span className="block text-xs font-normal text-ink-400">{row.original.title}</span>}
            </Link>
        ),
    },
    { header: 'Court', accessorKey: 'court', cell: ({ getValue }) => (getValue() as string | null) ?? '—' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusPill status={String(getValue())} /> },
    { header: 'Filed', accessorKey: 'filedOn', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    { header: 'Next hearing', accessorKey: 'nextHearingOn', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    {
        header: 'Parties',
        accessorKey: 'parties',
        cell: ({ row }) =>
            row.original.parties === 0 ? (
                <span className="text-amber-700">None yet</span>
            ) : (
                `${row.original.parties} · ${row.original.events} entries`
            ),
    },
    {
        header: 'Listing',
        accessorKey: 'isPublished',
        cell: ({ row }) => <StatusPill status={row.original.isPublished ? 'published' : row.original.reviewState} />,
    },
];

export default function LegalCases({
    cases,
    filters,
    statuses,
    courts,
    courtTypes,
    developers,
}: {
    cases: Paginated<Row>;
    filters: { q: string; status: string; court: string; state: string; developer: string };
    statuses: string[];
    courts: Court[];
    courtTypes: string[];
    developers: { value: string; label: string }[];
}) {
    const [adding, setAdding] = useState(false);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));

    return (
        <AdminLayout title="Court cases">
            <Head title="Court cases" />
            <PageHeader
                title="Court cases"
                description="Cases on public record. A case only goes live once its parties are linked and a neutral summary is written."
                actions={
                    <Button onClick={() => setAdding(true)}>
                        <Plus /> Add case
                    </Button>
                }
            />

            <FilterBar value={filters.q} params={params} placeholder="Case number, CNR, party or court">
                <Select className="w-auto" value={filters.court} onChange={(e) => applyFilter(params, 'court', e.target.value)} aria-label="Court">
                    <option value="">All courts</option>
                    {courts.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </Select>
                <Select className="w-auto" value={filters.status} onChange={(e) => applyFilter(params, 'status', e.target.value)} aria-label="Status">
                    <option value="">All statuses</option>
                    {statuses.map((s) => (
                        <option key={s} value={s}>
                            {label(s)}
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
                <Select className="w-auto" value={filters.state} onChange={(e) => applyFilter(params, 'state', e.target.value)} aria-label="Listing">
                    <option value="">All listings</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Not published</option>
                    <option value="pending">Awaiting review</option>
                </Select>
            </FilterBar>

            {cases.data.length === 0 ? (
                <EmptyState
                    icon={Gavel}
                    title="No court cases"
                    description="Add a case from a court record, then link the entity or project it concerns."
                    action={<Button onClick={() => setAdding(true)}>Add case</Button>}
                />
            ) : (
                <DataTable columns={columns} data={cases.data} empty="No cases match these filters." />
            )}
            <Pagination page={cases} />

            <CaseDialog open={adding} courts={courts} courtTypes={courtTypes} statuses={statuses} onClose={() => setAdding(false)} />
        </AdminLayout>
    );
}

function CaseDialog({
    open,
    courts,
    courtTypes,
    statuses,
    onClose,
}: {
    open: boolean;
    courts: Court[];
    courtTypes: string[];
    statuses: string[];
    onClose: () => void;
}) {
    const [addingCourt, setAddingCourt] = useState(false);
    const form = useForm({
        court_id: courts[0]?.id ?? 0,
        case_number: '',
        cnr_number: '',
        case_type: '',
        title: '',
        filed_on: '',
        status: 'pending',
        disposed_on: '',
        next_hearing_on: '',
        nature_summary: '',
        source_url: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.legal-cases.store'), { onSuccess: onClose });
    };

    return (
        <>
            <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
                <DialogContent title="Add a court case" description="The details that identify the case. Parties and hearings come next.">
                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <Field id="lc-court" label="Court" error={form.errors.court_id}>
                                <div className="flex gap-2">
                                    <Select
                                        id="lc-court"
                                        value={form.data.court_id}
                                        onChange={(e) => form.setData('court_id', Number(e.target.value))}
                                        required
                                    >
                                        {courts.length === 0 && <option value="">No courts yet — add one</option>}
                                        {courts.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </Select>
                                    <Button type="button" variant="secondary" onClick={() => setAddingCourt(true)}>
                                        <Plus /> Court
                                    </Button>
                                </div>
                            </Field>
                        </div>
                        <Field id="lc-number" label="Case number" error={form.errors.case_number}>
                            <Input
                                id="lc-number"
                                value={form.data.case_number}
                                onChange={(e) => form.setData('case_number', e.target.value)}
                                required
                            />
                        </Field>
                        <Field id="lc-cnr" label="CNR number" error={form.errors.cnr_number} hint="eCourts CNR, if the case has one.">
                            <Input id="lc-cnr" value={form.data.cnr_number} onChange={(e) => form.setData('cnr_number', e.target.value)} />
                        </Field>
                        <Field id="lc-type" label="Case type" error={form.errors.case_type} hint="As listed, e.g. Consumer Complaint.">
                            <Input id="lc-type" value={form.data.case_type} onChange={(e) => form.setData('case_type', e.target.value)} />
                        </Field>
                        <Field id="lc-title" label="Title" error={form.errors.title} hint="As listed by the court.">
                            <Input id="lc-title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                        </Field>
                        <Field id="lc-filed" label="Filed on" error={form.errors.filed_on}>
                            <Input id="lc-filed" type="date" value={form.data.filed_on} onChange={(e) => form.setData('filed_on', e.target.value)} />
                        </Field>
                        <Field id="lc-status" label="Status" error={form.errors.status}>
                            <Select id="lc-status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                {statuses.map((s) => (
                                    <option key={s} value={s}>
                                        {label(s)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <div className="flex justify-end gap-2 sm:col-span-2">
                            <Button type="button" variant="ghost" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing || courts.length === 0}>
                                Add case
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
            <CourtDialog open={addingCourt} courtTypes={courtTypes} onClose={() => setAddingCourt(false)} />
        </>
    );
}

export function CourtDialog({ open, courtTypes, onClose }: { open: boolean; courtTypes: string[]; onClose: () => void }) {
    const form = useForm({ name: '', court_type: courtTypes[0] ?? 'other' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.courts.store'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
                router.reload({ only: ['courts'] });
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent title="Add a court">
                <form onSubmit={submit} className="grid gap-4">
                    <Field
                        id="court-name"
                        label="Name"
                        error={form.errors.name}
                        hint="As it appears on the order, e.g. Gujarat State Consumer Commission."
                    >
                        <Input id="court-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="court-type" label="Type" error={form.errors.court_type}>
                        <Select id="court-type" value={form.data.court_type} onChange={(e) => form.setData('court_type', e.target.value)}>
                            {courtTypes.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Add court
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
