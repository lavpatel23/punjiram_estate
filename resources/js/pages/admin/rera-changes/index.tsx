import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { applyFilter } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Pagination } from '@/components/shared/pagination';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Change {
    id: number;
    project: string | null;
    registrationNumber: string | null;
    field: string;
    old: string | null;
    new: string | null;
    significant: boolean;
    acknowledged: boolean;
    detectedAt: string | null;
    reviewItemId: number | null;
}

const columns: ColumnDef<Change, unknown>[] = [
    { header: 'Detected', accessorKey: 'detectedAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    {
        header: 'Project',
        accessorKey: 'project',
        cell: ({ row }) => <span title={row.original.registrationNumber ?? ''}>{row.original.project}</span>,
    },
    {
        header: 'Field',
        accessorKey: 'field',
        cell: ({ row }) => (
            <span className="capitalize">
                {row.original.field.replace(/_/g, ' ')}
                {row.original.significant && <span className="ml-2 text-xs font-semibold normal-case text-amber-700">significant</span>}
            </span>
        ),
    },
    { header: 'Before', accessorKey: 'old', cell: ({ getValue }) => <span className="text-red-700">{(getValue() as string | null) ?? '—'}</span> },
    { header: 'After', accessorKey: 'new', cell: ({ getValue }) => <span className="text-emerald-800">{(getValue() as string | null) ?? '—'}</span> },
    {
        header: '',
        id: 'review',
        cell: ({ row }) =>
            row.original.acknowledged ? (
                <span className="text-xs text-ink-400">Accepted</span>
            ) : row.original.reviewItemId ? (
                <Link href={route('admin.review.show', row.original.reviewItemId)} className="text-sm text-brand-500 hover:underline">
                    Review →
                </Link>
            ) : (
                <span className="text-xs text-ink-400">Logged</span>
            ),
    },
];

export default function ReraChanges({ changes, filters }: { changes: Paginated<Change>; filters: { only: string; significant: boolean } }) {
    const params = { only: filters.only, significant: filters.significant ? 1 : undefined };

    return (
        <AdminLayout title="RERA changes">
            <Head title="RERA changes" />
            <PageHeader
                title="RERA changes"
                description="Every difference between two imports of the same project. Significant changes (dates, status, promoter, units) also open a review item."
            />
            <div className="mb-4 flex flex-wrap gap-2">
                <Select className="w-auto" value={filters.only} onChange={(e) => applyFilter(params, 'only', e.target.value)} aria-label="Show">
                    <option value="pending">Not yet accepted</option>
                    <option value="all">All changes</option>
                </Select>
                <Select
                    className="w-auto"
                    value={filters.significant ? '1' : ''}
                    onChange={(e) => applyFilter(params, 'significant', e.target.value)}
                    aria-label="Significance"
                >
                    <option value="">All fields</option>
                    <option value="1">Significant only</option>
                </Select>
            </div>
            <DataTable columns={columns} data={changes.data} empty="No changes detected." />
            <Pagination page={changes} />
        </AdminLayout>
    );
}
