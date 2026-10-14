import { Head, Link, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { applyFilter, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import type { VerificationStatus } from '@/types';
import type { Paginated } from '@/types/admin';

interface Row {
    id: number;
    brandName: string;
    logo: string | null;
    slug: string;
    publishState: string;
    verificationStatus: VerificationStatus;
    isFeatured: boolean;
    entities: number;
    projects: number;
}

const columns: ColumnDef<Row, unknown>[] = [
    {
        header: 'Developer',
        accessorKey: 'brandName',
        cell: ({ row }) => (
            <Link
                href={route('admin.developers.edit', row.original.id)}
                className="flex items-center gap-3 font-medium text-ink-900 hover:text-brand-700"
            >
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface text-xs font-bold text-brand-700">
                    {row.original.logo ? (
                        <img src={row.original.logo} alt="" className="size-full object-contain p-0.5" />
                    ) : (
                        row.original.brandName.charAt(0)
                    )}
                </span>
                {row.original.brandName}
                {row.original.isFeatured && <span className="ml-2 text-xs text-accent-500">★ featured</span>}
            </Link>
        ),
    },
    { header: 'Legal entities', accessorKey: 'entities' },
    { header: 'Projects', accessorKey: 'projects' },
    {
        header: 'Verification',
        accessorKey: 'verificationStatus',
        cell: ({ getValue }) => <VerificationBadge status={getValue() as VerificationStatus} />,
    },
    { header: 'Status', accessorKey: 'publishState', cell: ({ getValue }) => <StatusPill status={String(getValue())} /> },
];

export default function DevelopersIndex({
    developers,
    filters,
    unmappedEntities,
    canManage,
}: {
    developers: Paginated<Row>;
    filters: { q: string; state: string };
    unmappedEntities: number;
    canManage: boolean;
}) {
    return (
        <AdminLayout title="Developers">
            <Head title="Developers" />
            <PageHeader
                title="Developers"
                description={
                    unmappedEntities > 0 ? (
                        <Link href={route('admin.review.index', { queue: 'entity_match' })} className="text-amber-700 hover:underline">
                            {unmappedEntities} legal entit{unmappedEntities === 1 ? 'y is' : 'ies are'} waiting to be linked to a brand →
                        </Link>
                    ) : (
                        'Brands buyers know, each rolling up one or more legal entities from RERA.'
                    )
                }
                actions={canManage && <NewDeveloper />}
            />
            <FilterBar value={filters.q} params={filters} placeholder="Search developers">
                <Select
                    className="w-auto"
                    value={filters.state}
                    onChange={(e) => applyFilter(filters, 'state', e.target.value)}
                    aria-label="Publish state"
                >
                    <option value="">All states</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Unpublished</option>
                </Select>
            </FilterBar>
            <DataTable
                columns={columns}
                data={developers.data}
                empty="No developers yet — they are created when you link a RERA entity to a brand."
            />
            <Pagination page={developers} />
        </AdminLayout>
    );
}

function NewDeveloper() {
    const [open, setOpen] = useState(false);
    const form = useForm({ brand_name: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.developers.store'));
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus /> New brand
                </Button>
            </DialogTrigger>
            <DialogContent title="New developer brand" description="Usually you create brands from the review queue while linking a RERA entity.">
                <form onSubmit={submit} className="space-y-4">
                    <Field id="brand_name" label="Brand name" error={form.errors.brand_name}>
                        <Input id="brand_name" value={form.data.brand_name} onChange={(e) => form.setData('brand_name', e.target.value)} autoFocus />
                    </Field>
                    <Button type="submit" disabled={form.processing}>
                        Create
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
