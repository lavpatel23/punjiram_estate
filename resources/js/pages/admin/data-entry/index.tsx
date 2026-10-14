import { Head, Link } from '@inertiajs/react';
import { Building2, DatabaseZap, FileWarning, Plus } from 'lucide-react';

import { PageHeader } from '@/components/admin/page-header';
import { StatTile } from '@/components/shared/stat-tile';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

interface Props {
    kpis: { addedToday: number; addedThisWeek: number; drafts: number; waitingInGujrera: number };
    gaps: { developer: number; locality: number; rera: number; images: number };
    recent: { id: number; name: string; developer: string | null; city: string | null; createdAt: string | null; missing: string[] }[];
    developersWithoutProjects: { id: number; name: string }[];
}

export default function DataEntry({ kpis, gaps, recent, developersWithoutProjects }: Props) {
    const gapList = [
        { key: 'developer', label: 'Drafts with no developer', count: gaps.developer, href: route('admin.projects.index', { developer: 'none' }) },
        { key: 'rera', label: 'Drafts with no RERA link', count: gaps.rera, href: route('admin.projects.index', { rera: 'missing' }) },
        { key: 'locality', label: 'Drafts with no area', count: gaps.locality, href: route('admin.projects.index', { state: 'draft' }) },
        { key: 'images', label: 'Drafts with no image', count: gaps.images, href: route('admin.projects.index', { state: 'draft' }) },
    ];

    return (
        <AdminLayout title="Data entry">
            <Head title="Data entry" />
            <PageHeader
                title="Data entry desk"
                description="Add developers and projects by hand. Start from the RERA number — anything GujRERA already has is imported, not retyped."
                actions={
                    <>
                        <Button asChild>
                            <Link href={route('admin.projects.create')}>
                                <Plus /> Add project
                            </Link>
                        </Button>
                        <Button asChild variant="secondary">
                            <Link href={route('admin.developers.index')}>
                                <Building2 /> Add developer
                            </Link>
                        </Button>
                    </>
                }
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatTile label="Added today" value={kpis.addedToday} hint="by hand" />
                <StatTile label="Added this week" value={kpis.addedThisWeek} hint="by hand" />
                <StatTile label="Drafts open" value={kpis.drafts} hint="waiting for review" />
                <StatTile label="Waiting in GujRERA data" value={kpis.waitingInGujrera} hint="scraped, not imported yet" />
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
                <section className="min-w-0">
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400">Drafts you added</h3>
                    {recent.length === 0 ? (
                        <Card className="p-6 text-sm text-ink-600">
                            Nothing added by hand yet.{' '}
                            <Link href={route('admin.projects.create')} className="font-semibold text-brand-700 hover:underline">
                                Add the first project
                            </Link>
                            .
                        </Card>
                    ) : (
                        <Card className="divide-y divide-line">
                            {recent.map((p) => (
                                <div key={p.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <Link href={route('admin.projects.edit', p.id)} className="font-medium text-brand-700 hover:underline">
                                            {p.name}
                                        </Link>
                                        <p className="truncate text-xs text-ink-400">
                                            {[p.developer ?? 'No developer', p.city, formatDate(p.createdAt)].filter(Boolean).join(' · ')}
                                        </p>
                                    </div>
                                    {p.missing.length > 0 && (
                                        <span className="flex flex-wrap gap-1.5">
                                            {p.missing.map((m) => (
                                                <span
                                                    key={m}
                                                    className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200"
                                                >
                                                    <FileWarning className="size-3" aria-hidden /> {m}
                                                </span>
                                            ))}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </Card>
                    )}
                </section>

                <aside className="min-w-0 space-y-5">
                    <section>
                        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400">What drafts still need</h3>
                        <Card className="divide-y divide-line">
                            {gapList.map((g) => (
                                <Link key={g.key} href={g.href} className="flex items-center justify-between gap-3 p-4 hover:bg-canvas">
                                    <span className="text-sm text-ink-900">{g.label}</span>
                                    <span className="font-display text-lg font-semibold tabular-nums text-ink-900">{g.count}</span>
                                </Link>
                            ))}
                        </Card>
                    </section>

                    {developersWithoutProjects.length > 0 && (
                        <section>
                            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400">Brands with no project yet</h3>
                            <Card className="divide-y divide-line">
                                {developersWithoutProjects.map((d) => (
                                    <div key={d.id} className="flex items-center justify-between gap-3 p-3.5">
                                        <Link href={route('admin.developers.edit', d.id)} className="truncate text-sm text-brand-700 hover:underline">
                                            {d.name}
                                        </Link>
                                        <Button size="sm" variant="ghost" asChild>
                                            <Link href={route('admin.projects.create')}>
                                                <DatabaseZap /> Add project
                                            </Link>
                                        </Button>
                                    </div>
                                ))}
                            </Card>
                        </section>
                    )}
                </aside>
            </div>
        </AdminLayout>
    );
}
