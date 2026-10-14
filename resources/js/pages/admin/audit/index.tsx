import { Head } from '@inertiajs/react';
import { Fragment, useState } from 'react';

import { applyFilter, applyFilters, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/shared/pagination';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Log {
    id: number;
    at: string | null;
    actor: string;
    action: string;
    type: string;
    recordId: number;
    old: Record<string, unknown> | null;
    new: Record<string, unknown> | null;
    ip: string | null;
}

const show = (v: unknown) => (v === null || v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v));

export default function Audit({
    logs,
    filters,
    actions,
    types,
    actors,
}: {
    logs: Paginated<Log>;
    filters: { action: string; type: string; id: number | null; actor: number | null; q: string };
    actions: string[];
    types: string[];
    actors: { value: string; label: string }[];
}) {
    const [open, setOpen] = useState<number | null>(null);
    const params = {
        action: filters.action || undefined,
        type: filters.type || undefined,
        id: filters.id ?? undefined,
        actor: filters.actor ?? undefined,
        q: filters.q || undefined,
    };

    return (
        <AdminLayout title="Audit log">
            <Head title="Audit log" />
            <PageHeader
                title="Audit log"
                description="Every create, update, publish, verify and review decision, with before and after values. Secrets are never logged."
            />
            <FilterBar value={filters.q} params={params} placeholder="Search what changed">
                <Select
                    className="w-auto"
                    value={filters.actor ?? ''}
                    onChange={(e) => applyFilter(params, 'actor', e.target.value)}
                    aria-label="Who"
                >
                    <option value="">Everyone</option>
                    {actors.map((a) => (
                        <option key={a.value} value={a.value}>
                            {a.label}
                        </option>
                    ))}
                </Select>
                <Select className="w-auto" value={filters.action} onChange={(e) => applyFilter(params, 'action', e.target.value)} aria-label="Action">
                    <option value="">All actions</option>
                    {actions.map((a) => (
                        <option key={a} value={a}>
                            {a.replace(/_/g, ' ')}
                        </option>
                    ))}
                </Select>
                <Select
                    className="w-auto"
                    value={filters.type}
                    onChange={(e) => applyFilter(params, 'type', e.target.value)}
                    aria-label="Record type"
                >
                    <option value="">All records</option>
                    {types.map((t) => (
                        <option key={t} value={t}>
                            {t.replace(/_/g, ' ')}
                        </option>
                    ))}
                </Select>
                {filters.id !== null && (
                    <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-surface px-4 text-sm">
                        Record #{filters.id}
                        <button type="button" onClick={() => applyFilter(params, 'id', '')} className="font-semibold text-brand-700">
                            clear
                        </button>
                    </span>
                )}
            </FilterBar>
            <Card className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wide text-ink-400">
                        <tr>
                            <th className="px-4 py-3">When</th>
                            <th className="px-4 py-3">Who</th>
                            <th className="px-4 py-3">Action</th>
                            <th className="px-4 py-3">Record</th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {logs.data.map((l) => (
                            <Fragment key={l.id}>
                                <tr>
                                    <td className="whitespace-nowrap px-4 py-2">{formatDateTime(l.at)}</td>
                                    <td className="px-4 py-2">{l.actor}</td>
                                    <td className="px-4 py-2 capitalize">{l.action.replace(/_/g, ' ')}</td>
                                    <td className="px-4 py-2">
                                        <button
                                            type="button"
                                            onClick={() => applyFilters(params, { type: l.type, id: String(l.recordId) })}
                                            className="text-left hover:text-brand-700 hover:underline"
                                            title="Show only this record"
                                        >
                                            {l.type.replace(/_/g, ' ')} #{l.recordId}
                                        </button>
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                        {(l.old || l.new) && (
                                            <button
                                                className="text-brand-500 hover:underline"
                                                onClick={() => setOpen(open === l.id ? null : l.id)}
                                                aria-expanded={open === l.id}
                                            >
                                                {open === l.id ? 'Hide' : 'Details'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                                {open === l.id && (
                                    <tr className="bg-canvas">
                                        <td colSpan={5} className="px-4 py-3">
                                            <table className="w-full text-xs">
                                                <thead className="text-ink-400">
                                                    <tr>
                                                        <th className="py-1 pr-4 text-left">Field</th>
                                                        <th className="py-1 pr-4 text-left">Before</th>
                                                        <th className="py-1 text-left">After</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Array.from(new Set([...Object.keys(l.old ?? {}), ...Object.keys(l.new ?? {})])).map((k) => (
                                                        <tr key={k}>
                                                            <td className="py-1 pr-4 font-medium">{k}</td>
                                                            <td className="max-w-xs break-all py-1 pr-4 text-red-700">{show(l.old?.[k])}</td>
                                                            <td className="max-w-xs break-all py-1 text-emerald-800">{show(l.new?.[k])}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        ))}
                    </tbody>
                </table>
            </Card>
            <Pagination page={logs} />
        </AdminLayout>
    );
}
