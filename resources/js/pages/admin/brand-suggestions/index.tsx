import { Head, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface Member {
    id: number;
    legalName: string;
    kind: string;
    brand: string | null;
    projects: number;
    /** Best pair score linking this entity into the group (0–1). */
    strength: number;
}

interface Cluster {
    key: string;
    suggestedName: string;
    brands: { id: number; brandName: string }[];
    reasons: { label: string; value: string; count: number }[];
    members: Member[];
}

interface Props {
    clusters: Paginated<Cluster>;
    unmapped: number;
    developers: { id: number; brandName: string }[];
}

export default function BrandSuggestions({ clusters, unmapped, developers }: Props) {
    return (
        <AdminLayout title="Brand suggestions">
            <Head title="Brand suggestions" />
            <PageHeader
                title="Brand suggestions"
                description={`Builders usually register each project through its own LLP or firm, so one brand appears on RERA under many promoter names. These groups share a website, email domain, phone, RERA developer group or people. ${unmapped} legal entities are not linked to a brand yet.`}
            />

            {clusters.data.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center text-sm text-ink-600">
                        No groups to confirm. Entities that share nothing with others stay in the review queue (“Entity → brand”).
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {clusters.data.map((cluster) => (
                        <ClusterCard key={cluster.key} cluster={cluster} developers={developers} />
                    ))}
                </div>
            )}

            <Pagination page={clusters} />
        </AdminLayout>
    );
}

function ClusterCard({ cluster, developers }: { cluster: Cluster; developers: Props['developers'] }) {
    const existing = cluster.brands.length === 1 ? String(cluster.brands[0].id) : '';
    const [selected, setSelected] = useState<number[]>(cluster.members.map((m) => m.id));
    const form = useForm({ developer_id: existing, new_brand_name: existing ? '' : `${cluster.suggestedName} Group` });
    const creating = form.data.developer_id === '';

    const toggle = (id: number) => setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            entity_ids: selected,
            ...(creating ? { new_brand_name: d.new_brand_name } : { developer_id: d.developer_id }),
        }));
        form.post(route('admin.brand-suggestions.store'), { preserveScroll: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {cluster.suggestedName} <span className="font-normal text-ink-400">· {cluster.members.length} legal entities</span>
                </CardTitle>
                <CardDescription>
                    {cluster.brands.length > 1 && (
                        <span className="mb-1 block font-medium text-amber-700">
                            Members are linked to different brands ({cluster.brands.map((b) => b.brandName).join(', ')}) — check before merging.
                        </span>
                    )}
                    Shared:{' '}
                    {cluster.reasons.map((r, i) => (
                        <span key={r.label + r.value}>
                            {i > 0 && ' · '}
                            {r.label} <strong className="text-ink-900">{r.value}</strong>
                            <span className="text-ink-400"> ({r.count})</span>
                        </span>
                    ))}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
                <ul className="divide-y divide-line rounded-lg border border-line">
                    {cluster.members.map((m) => (
                        <li key={m.id}>
                            <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-canvas">
                                <input
                                    type="checkbox"
                                    className="size-4 accent-brand-500"
                                    checked={selected.includes(m.id)}
                                    onChange={() => toggle(m.id)}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="font-medium text-ink-900">{m.legalName}</span>
                                    <span className="text-ink-400">
                                        {' '}
                                        · {m.kind} · {m.projects} {m.projects === 1 ? 'project' : 'projects'}
                                    </span>
                                </span>
                                {m.brand ? (
                                    <span className="text-xs text-emerald-800">{m.brand}</span>
                                ) : (
                                    <span className="text-xs text-amber-700">no brand</span>
                                )}
                                <span
                                    className={cn('w-12 text-right text-xs tabular-nums', m.strength >= 0.8 ? 'text-emerald-800' : 'text-ink-600')}
                                    title="How strongly this entity is linked to the group"
                                >
                                    {Math.round(m.strength * 100)}%
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>

                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <Field id={`brand-${cluster.key}`} label="Link the ticked entities to" error={form.errors.developer_id}>
                        <Select
                            id={`brand-${cluster.key}`}
                            value={form.data.developer_id}
                            onChange={(e) => form.setData('developer_id', e.target.value)}
                        >
                            <option value="">+ Create a new brand</option>
                            {developers.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.brandName}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    {creating ? (
                        <Field id={`name-${cluster.key}`} label="New brand name" error={form.errors.new_brand_name}>
                            <Input
                                id={`name-${cluster.key}`}
                                value={form.data.new_brand_name}
                                onChange={(e) => form.setData('new_brand_name', e.target.value)}
                            />
                        </Field>
                    ) : (
                        <span />
                    )}
                    <Button
                        type="submit"
                        disabled={form.processing || selected.length === 0 || (creating && form.data.new_brand_name.trim().length < 2)}
                    >
                        Link {selected.length} {selected.length === 1 ? 'entity' : 'entities'}
                    </Button>
                </form>
                {'entity_ids' in form.errors && <p className="text-sm text-red-700">{(form.errors as Record<string, string>).entity_ids}</p>}
            </CardContent>
        </Card>
    );
}
