import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { applyFilter, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Row {
    id: number;
    name: string;
    type: string;
    project: string | null;
    status: string;
    assignee: string | null;
    duplicate: boolean;
    delivered: boolean;
    visit: string | null;
    createdAt: string | null;
}

const columns: ColumnDef<Row, unknown>[] = [
    {
        header: 'Buyer',
        accessorKey: 'name',
        cell: ({ row }) => (
            <Link href={route('admin.leads.show', row.original.id)} className="font-medium text-brand-700 hover:underline">
                {row.original.name}
                {row.original.duplicate && <span className="ml-2 text-xs font-normal text-ink-400">repeat</span>}
            </Link>
        ),
    },
    {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => (row.original.type === 'site_visit' ? `Site visit${row.original.visit ? ` · ${row.original.visit}` : ''}` : 'Enquiry'),
    },
    { header: 'Project', accessorKey: 'project' },
    { header: 'Assigned', accessorKey: 'assignee', cell: ({ getValue }) => (getValue() as string | null) ?? '—' },
    {
        header: 'Sent to developer',
        accessorKey: 'delivered',
        cell: ({ getValue }) => (getValue() ? 'Yes' : <span className="text-amber-700">Not yet</span>),
    },
    { header: 'Received', accessorKey: 'createdAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusPill status={String(getValue())} /> },
];

export default function Leads({
    leads,
    filters,
    statuses,
    newCount,
}: {
    leads: Paginated<Row>;
    filters: { status: string; type: string; q: string; mine: boolean };
    statuses: string[];
    newCount: number;
}) {
    const params = {
        status: filters.status || undefined,
        type: filters.type || undefined,
        mine: filters.mine ? 1 : undefined,
        q: filters.q || undefined,
    };

    return (
        <AdminLayout title="Enquiries">
            <Head title="Enquiries" />
            <PageHeader
                title="Enquiries"
                description={`${newCount} new. Leads come to PUNJIRAM first — check them, then hand them to the developer.`}
            />
            <FilterBar value={filters.q} params={params} placeholder="Name or phone">
                <Select className="w-auto" value={filters.status} onChange={(e) => applyFilter(params, 'status', e.target.value)} aria-label="Status">
                    <option value="">All active</option>
                    {statuses.map((s) => (
                        <option key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                        </option>
                    ))}
                </Select>
                <Select className="w-auto" value={filters.type} onChange={(e) => applyFilter(params, 'type', e.target.value)} aria-label="Type">
                    <option value="">Enquiries & visits</option>
                    <option value="enquiry">Enquiries</option>
                    <option value="site_visit">Site visits</option>
                </Select>
                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={filters.mine}
                        onChange={(e) => applyFilter(params, 'mine', e.target.checked ? '1' : '')}
                        className="size-4 accent-brand-700"
                    />
                    Assigned to me
                </label>
            </FilterBar>
            <DataTable columns={columns} data={leads.data} empty="No enquiries yet." />
            <Pagination page={leads} />
        </AdminLayout>
    );
}
