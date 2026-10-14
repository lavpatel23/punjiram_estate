import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus, X } from 'lucide-react';

import { applyFilter, applyFilters, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Row {
    id: number;
    name: string;
    developer: string | null;
    location: string;
    status: string;
    publishState: string;
    archived: boolean;
    updatedAt: string | null;
}

const columns: ColumnDef<Row, unknown>[] = [
    {
        header: 'Project',
        accessorKey: 'name',
        cell: ({ row }) => (
            <Link href={route('admin.projects.edit', row.original.id)} className="font-medium text-brand-700 hover:underline">
                {row.original.name}
            </Link>
        ),
    },
    {
        header: 'Developer',
        accessorKey: 'developer',
        cell: ({ getValue }) => (getValue() as string | null) ?? <span className="text-amber-700">Not mapped</span>,
    },
    { header: 'Location', accessorKey: 'location' },
    { header: 'Construction', accessorKey: 'status', cell: ({ getValue }) => <StatusPill status={String(getValue())} /> },
    {
        header: 'Listing',
        accessorKey: 'publishState',
        cell: ({ row }) =>
            row.original.archived ? (
                <span className="flex items-center gap-2">
                    <StatusPill status="archived" />
                    <button
                        type="button"
                        className="text-xs font-semibold text-brand-500 hover:underline"
                        onClick={() => router.post(route('admin.projects.restore', row.original.id), {}, { preserveScroll: true })}
                    >
                        Restore
                    </button>
                </span>
            ) : (
                <StatusPill status={row.original.publishState} />
            ),
    },
    { header: 'Updated', accessorKey: 'updatedAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
];

interface Option {
    value: string;
    label: string;
}

interface Filters {
    q: string;
    state: string;
    developer: string;
    city: string;
    locality: string;
    type: string;
    status: string;
    rera: string;
}

const LABELS: Record<string, string> = {
    mixed_use: 'Mixed use',
    on_hold: 'On hold',
};

const label = (value: string) => LABELS[value] ?? value.charAt(0).toUpperCase() + value.slice(1);

export default function ProjectsIndex({
    projects,
    filters,
    options,
}: {
    projects: Paginated<Row>;
    filters: Filters;
    options: { developers: Option[]; cities: Option[]; localities: Option[]; types: string[]; statuses: string[] };
}) {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    const active = Object.entries(filters).filter(([key, v]) => key !== 'q' && v !== '').length;

    return (
        <AdminLayout title="Projects">
            <Head title="Projects" />
            <PageHeader
                title="Projects"
                description="Drafts come from RERA imports or from the data-entry desk. Enrich them here, then publish."
                actions={
                    <Button asChild>
                        <Link href={route('admin.projects.create')}>
                            <Plus /> Add project
                        </Link>
                    </Button>
                }
            />
            <FilterBar value={filters.q} params={params} placeholder="Name, developer, locality, RERA no.">
                <Select
                    className="w-auto"
                    value={filters.developer}
                    onChange={(e) => applyFilter(params, 'developer', e.target.value)}
                    aria-label="Developer"
                >
                    <option value="">All developers</option>
                    <option value="none">Not mapped</option>
                    {options.developers.map((d) => (
                        <option key={d.value} value={d.value}>
                            {d.label}
                        </option>
                    ))}
                </Select>
                <Select
                    className="w-auto"
                    value={filters.city}
                    // A locality belongs to one city, so switching city drops the locality.
                    onChange={(e) => applyFilters(params, { city: e.target.value, locality: '' })}
                    aria-label="City"
                >
                    <option value="">All cities</option>
                    {options.cities.map((c) => (
                        <option key={c.value} value={c.value}>
                            {c.label}
                        </option>
                    ))}
                </Select>
                {filters.city !== '' && (
                    <Select
                        className="w-auto"
                        value={filters.locality}
                        onChange={(e) => applyFilter(params, 'locality', e.target.value)}
                        aria-label="Locality"
                    >
                        <option value="">All localities</option>
                        <option value="none">No locality</option>
                        {options.localities.map((l) => (
                            <option key={l.value} value={l.value}>
                                {l.label}
                            </option>
                        ))}
                    </Select>
                )}
                <Select
                    className="w-auto"
                    value={filters.type}
                    onChange={(e) => applyFilter(params, 'type', e.target.value)}
                    aria-label="Project type"
                >
                    <option value="">All types</option>
                    {options.types.map((t) => (
                        <option key={t} value={t}>
                            {label(t)}
                        </option>
                    ))}
                </Select>
                <Select
                    className="w-auto"
                    value={filters.status}
                    onChange={(e) => applyFilter(params, 'status', e.target.value)}
                    aria-label="Construction status"
                >
                    <option value="">All construction</option>
                    {options.statuses.map((s) => (
                        <option key={s} value={s}>
                            {label(s)}
                        </option>
                    ))}
                </Select>
                <Select
                    className="w-auto"
                    value={filters.state}
                    onChange={(e) => applyFilter(params, 'state', e.target.value)}
                    aria-label="Listing state"
                >
                    <option value="">All listings</option>
                    <option value="draft">Draft</option>
                    <option value="in_review">In review</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Unpublished</option>
                    <option value="archived">Archived</option>
                </Select>
                <Select className="w-auto" value={filters.rera} onChange={(e) => applyFilter(params, 'rera', e.target.value)} aria-label="RERA">
                    <option value="">RERA: any</option>
                    <option value="linked">Has RERA</option>
                    <option value="missing">No RERA</option>
                </Select>
                {active > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => router.get(route('admin.projects.index'), { q: filters.q || undefined })}>
                        <X /> Clear filters
                    </Button>
                )}
            </FilterBar>
            <DataTable columns={columns} data={projects.data} empty="No projects match these filters." />
            <Pagination page={projects} />
        </AdminLayout>
    );
}
