import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { FolderSync, Upload } from 'lucide-react';
import type { FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/shared/data-table';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Run {
    id: number;
    source: string | null;
    type: string;
    status: string;
    by: string;
    startedAt: string | null;
    finishedAt: string | null;
    found: number;
    new: number;
    changed: number;
    failed: number;
    errors: string | null;
}

const columns: ColumnDef<Run, unknown>[] = [
    { header: '#', accessorKey: 'id' },
    { header: 'Started', accessorKey: 'startedAt', cell: ({ getValue }) => formatDate(getValue() as string | null) },
    { header: 'Type', accessorKey: 'type', cell: ({ getValue }) => <span className="capitalize">{String(getValue())}</span> },
    { header: 'By', accessorKey: 'by' },
    { header: 'Files', accessorKey: 'found' },
    { header: 'New', accessorKey: 'new' },
    { header: 'Changed', accessorKey: 'changed' },
    {
        header: 'Failed',
        accessorKey: 'failed',
        cell: ({ row }) =>
            row.original.failed > 0 ? (
                <span className="text-red-700" title={row.original.errors ?? undefined}>
                    {row.original.failed}
                </span>
            ) : (
                0
            ),
    },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusPill status={String(getValue())} /> },
];

export default function Imports({ runs, folder }: { runs: Paginated<Run>; folder: { path: string; files: number } }) {
    const form = useForm<{ files: File[] }>({ files: [] });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.imports.store'), { forceFormData: true, onSuccess: () => form.reset() });
    };

    const failures = runs.data.filter((r) => r.errors);

    return (
        <AdminLayout title="RERA imports">
            <Head title="RERA imports" />
            <PageHeader
                title="RERA imports"
                description="Imports never publish anything. New projects and changes go to the review queue — and someone other than you approves them."
            />

            <div className="mb-6 grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Upload scraper files</CardTitle>
                        <CardDescription>One or more GujRERA project JSON files from the scraper.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
                            <Input
                                type="file"
                                multiple
                                accept="application/json,.json"
                                onChange={(e) => form.setData('files', Array.from(e.target.files ?? []))}
                                className="pt-2"
                                aria-label="JSON files"
                            />
                            <Button type="submit" disabled={form.processing || form.data.files.length === 0}>
                                <Upload /> Import
                            </Button>
                        </form>
                        {Object.entries(form.errors).map(([k, v]) => (
                            <p key={k} className="mt-2 text-xs text-red-600">
                                {v}
                            </p>
                        ))}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Scraper folder</CardTitle>
                        <CardDescription className="break-all">
                            {folder.path} · {folder.files} file(s). Re-imported automatically every night at 02:30.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button variant="secondary" onClick={() => router.post(route('admin.imports.refresh'))} disabled={folder.files === 0}>
                            <FolderSync /> Re-import now
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <DataTable columns={columns} data={runs.data} empty="No imports yet." />
            <Pagination page={runs} />

            {failures.length > 0 && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Errors</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        {failures.map((r) => (
                            <div key={r.id}>
                                <p className="font-medium">Run #{r.id}</p>
                                <pre className="whitespace-pre-wrap text-xs text-red-700">{r.errors}</pre>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </AdminLayout>
    );
}
