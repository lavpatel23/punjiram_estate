import { Head, router } from '@inertiajs/react';
import { Building2, Search, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Breadcrumbs } from '@/components/public/breadcrumbs';
import { DeveloperCard } from '@/components/public/developer-card';
import { PageHero } from '@/components/public/page-hero';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import PublicLayout from '@/layouts/public-layout';
import type { Paginated } from '@/types/admin';
import type { DeveloperStrip } from '@/types/public';

type Row = DeveloperStrip & { shortDescription: string | null; city: string | null; foundedYear: number | null };

export default function Developers({
    developers,
    filters,
    cities,
}: {
    developers: Paginated<Row>;
    filters: { q: string; city: string; verified: boolean };
    cities: { name: string; slug: string }[];
}) {
    const [q, setQ] = useState(filters.q);
    const go = (next: Partial<typeof filters>) => {
        const f = { ...filters, q, ...next };
        router.get(
            route('developers.index'),
            { q: f.q || undefined, city: f.city || undefined, verified: f.verified ? 1 : undefined },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <PublicLayout>
            <Head title="Real estate developers in Gujarat — track records and RERA history">
                <meta
                    name="description"
                    content="Browse developers with their RERA-registered projects, on-time delivery record, legal entities, key people and public records."
                />
                <link rel="canonical" href={route('developers.index')} />
            </Head>

            <div className="mx-auto max-w-[1320px] px-6 pt-6 md:pt-8">
                <Breadcrumbs items={[{ label: 'Developers', href: null }]} />
            </div>

            <PageHero
                className="pt-6 md:pt-10"
                eyebrow={
                    <>
                        <ShieldCheck className="size-[18px]" aria-hidden /> Builders
                    </>
                }
                title={
                    <>
                        Developers
                        <span className="text-ink-400">, by their record.</span>
                    </>
                }
                description="Understand the developer before you choose the project. Every profile rolls up all the legal companies a brand uses on RERA."
            />

            <div className="mx-auto max-w-[1320px] px-6">
                <form
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault();
                        go({});
                    }}
                    role="search"
                    className="glass z-20 flex sm:sticky sm:top-[84px] animate-rise flex-col gap-2 rounded-[28px] p-2 shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [animation-delay:.4s] sm:flex-row sm:items-center sm:rounded-full"
                >
                    <div className="relative min-w-0 sm:flex-1">
                        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search developers"
                            aria-label="Search developers"
                            className="rounded-full pl-11"
                        />
                    </div>
                    <Select
                        className="rounded-full sm:w-52"
                        value={filters.city}
                        onChange={(e) => go({ city: e.target.value })}
                        aria-label="City where they build"
                    >
                        <option value="">Every city</option>
                        {cities.map((c) => (
                            <option key={c.slug} value={c.slug}>
                                {c.name}
                            </option>
                        ))}
                    </Select>
                    <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-4 text-sm font-medium text-ink-900 transition-colors hover:bg-ink-900/[0.05]">
                        <input
                            type="checkbox"
                            checked={filters.verified}
                            onChange={(e) => go({ verified: e.target.checked })}
                            className="size-4 accent-brand-700"
                        />
                        Verified only
                    </label>
                    <Button type="submit" className="shrink-0">
                        Search
                    </Button>
                </form>

                <div className="mt-10">
                    {developers.total === 0 ? (
                        <EmptyState
                            icon={Building2}
                            title="No developers match"
                            description="Developer profiles appear here once our team has reviewed them."
                        />
                    ) : (
                        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {developers.data.map((d, i) => (
                                <li key={d.slug} className="min-w-0 animate-rise" style={{ animationDelay: `${0.45 + Math.min(i, 8) * 0.07}s` }}>
                                    <DeveloperCard developer={d} description={d.shortDescription} city={d.city} />
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="mt-10">
                        <Pagination page={developers} />
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
