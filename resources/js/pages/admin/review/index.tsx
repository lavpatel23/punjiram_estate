import { Head, Link } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';

import { applyFilter } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { cn, formatDate } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Item {
    id: number;
    title: string;
    priority: number;
    status: string;
    assignee: string | null;
    createdAt: string | null;
    dueAt: string | null;
    notes: string[];
}

interface Props {
    queues: { key: string; label: string; open: number }[];
    queue: string;
    filters: { status: string; assigned: string };
    items: Paginated<Item>;
}

export default function ReviewIndex({ queues, queue, filters, items }: Props) {
    const params = { queue, status: filters.status, assigned: filters.assigned };

    return (
        <AdminLayout title="Review queue">
            <Head title="Review queue" />
            <PageHeader title="Review queue" description="Nothing goes live until it has been reviewed here. Rejections always need a reason." />

            <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
                {queues.map((q) => (
                    <Link
                        key={q.key}
                        href={route('admin.review.index', { queue: q.key, status: filters.status })}
                        role="tab"
                        aria-selected={q.key === queue}
                        className={cn(
                            '-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium',
                            q.key === queue ? 'border-brand-700 text-brand-700' : 'border-transparent text-ink-400 hover:text-ink-900',
                        )}
                    >
                        {q.label}
                        {q.open > 0 && <span className="ml-1.5 rounded-full bg-brand-50 px-1.5 text-xs text-brand-700">{q.open}</span>}
                    </Link>
                ))}
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
                <Select className="w-auto" value={filters.status} onChange={(e) => applyFilter(params, 'status', e.target.value)} aria-label="Status">
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                    <option value="all">All</option>
                </Select>
                <Select
                    className="w-auto"
                    value={filters.assigned}
                    onChange={(e) => applyFilter(params, 'assigned', e.target.value === 'any' ? '' : e.target.value)}
                    aria-label="Assignee"
                >
                    <option value="any">Anyone</option>
                    <option value="me">Assigned to me</option>
                </Select>
            </div>

            {items.data.length === 0 ? (
                <EmptyState
                    icon={ClipboardCheck}
                    title="Nothing to review here"
                    description="New RERA imports and changes appear in this queue automatically."
                />
            ) : (
                <Card className="divide-y divide-line">
                    {items.data.map((item) => (
                        <Link
                            key={item.id}
                            href={route('admin.review.show', item.id)}
                            className="flex flex-col gap-2 p-4 hover:bg-canvas sm:flex-row sm:items-center"
                        >
                            <span
                                className={cn(
                                    'w-8 shrink-0 text-xs font-bold',
                                    item.priority <= 1 ? 'text-red-600' : item.priority === 2 ? 'text-amber-600' : 'text-ink-400',
                                )}
                            >
                                P{item.priority}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-ink-900">{item.title}</p>
                                {item.notes.length > 0 && <p className="truncate text-xs text-amber-700">{item.notes[0]}</p>}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-ink-400">
                                <span>{item.assignee ?? 'Unassigned'}</span>
                                <span>{formatDate(item.createdAt)}</span>
                                <StatusPill status={item.status} />
                            </div>
                        </Link>
                    ))}
                </Card>
            )}
            <Pagination page={items} />
        </AdminLayout>
    );
}
