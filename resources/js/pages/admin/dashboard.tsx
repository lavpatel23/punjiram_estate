import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { BookOpenCheck, Building2, ClipboardCheck, DatabaseZap, History, Inbox } from 'lucide-react';

import { DataTable } from '@/components/shared/data-table';
import { StatTile } from '@/components/shared/stat-tile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

interface QueueItem {
    id: number;
    queue: string;
    priority: number;
    status: string;
    dueAt: string | null;
    createdAt: string | null;
}

interface Props {
    kpis: {
        publishedProjects: number;
        draftProjects: number;
        publishedDevelopers: number;
        openReviewItems: number;
        newLeads7d: number;
        significantChanges: number;
    };
    lastImport: { type: string; status: string; finishedAt: string | null; itemsNew: number; itemsChanged: number; itemsFailed: number } | null;
    myQueue: QueueItem[];
}

const label = (value: string) => value.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const columns: ColumnDef<QueueItem, unknown>[] = [
    {
        header: 'Queue',
        accessorKey: 'queue',
        cell: ({ row }) => (
            <Link href={route('admin.review.show', row.original.id)} className="text-brand-700 hover:underline">
                {label(row.original.queue)}
            </Link>
        ),
    },
    { header: 'Priority', accessorKey: 'priority', cell: ({ getValue }) => `P${getValue()}` },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => label(String(getValue())) },
    { header: 'Due', accessorKey: 'dueAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    { header: 'Created', accessorKey: 'createdAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
];

export default function AdminDashboard({ kpis, lastImport, myQueue }: Props) {
    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin dashboard" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatTile
                    label="Published projects"
                    value={kpis.publishedProjects}
                    hint={`${kpis.draftProjects} in draft or review`}
                    icon={BookOpenCheck}
                />
                <StatTile label="Published developers" value={kpis.publishedDevelopers} icon={Building2} />
                <StatTile label="Open review items" value={kpis.openReviewItems} icon={ClipboardCheck} />
                <StatTile label="New leads (7 days)" value={kpis.newLeads7d} icon={Inbox} />
                <StatTile
                    label="RERA changes to review"
                    value={kpis.significantChanges}
                    hint="Significant: dates, status, promoter, units"
                    icon={History}
                />
                <StatTile
                    label="Last RERA import"
                    value={lastImport ? label(lastImport.status) : 'None yet'}
                    hint={
                        lastImport
                            ? `${formatDate(lastImport.finishedAt)} · ${lastImport.itemsNew} new · ${lastImport.itemsChanged} changed · ${lastImport.itemsFailed} failed`
                            : 'Imports arrive in Stage 1'
                    }
                    icon={DatabaseZap}
                />
            </div>

            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>My queue</CardTitle>
                    <CardDescription>Review items assigned to you, highest priority first.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={myQueue} empty="Nothing assigned to you right now." />
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
