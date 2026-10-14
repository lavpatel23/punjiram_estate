import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';

interface Amenity {
    id: number;
    name: string;
    slug: string;
    category: string;
    icon: string | null;
    portalLabel: string | null;
    sortOrder: number;
    projects: number;
}

type AmenityForm = {
    name: string;
    slug: string;
    category: string;
    icon: string;
    portal_label: string;
    sort_order: number | '';
};

const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function Amenities({ amenities, categories }: { amenities: Amenity[]; categories: string[] }) {
    const [editing, setEditing] = useState<Amenity | 'new' | null>(null);
    const [q, setQ] = useState('');

    const groups = useMemo(() => {
        const needle = q.trim().toLowerCase();
        const visible = amenities.filter(
            (a) => !needle || a.name.toLowerCase().includes(needle) || (a.portalLabel ?? '').toLowerCase().includes(needle),
        );
        return categories.map((c) => ({ category: c, items: visible.filter((a) => a.category === c) })).filter((g) => g.items.length > 0);
    }, [amenities, categories, q]);

    const remove = (a: Amenity) =>
        confirm(`Delete ${a.name}? This can't be undone.`) && router.delete(route('admin.amenities.destroy', a.id), { preserveScroll: true });

    return (
        <AdminLayout title="Amenities">
            <Head title="Amenities" />
            <PageHeader
                title="Amenities"
                description="The amenity catalogue. The GujRERA label maps amenities from imported RERA data; amenities used by a project can't be deleted."
                actions={
                    <Button onClick={() => setEditing('new')}>
                        <Plus /> Add amenity
                    </Button>
                }
            />
            <div className="mb-4 sm:max-w-xs">
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or GujRERA label" aria-label="Search amenities" />
            </div>

            {groups.length === 0 && <p className="py-10 text-center text-sm text-ink-400">No amenities found.</p>}
            <div className="space-y-6">
                {groups.map((g) => (
                    <section key={g.category}>
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">{label(g.category)}</h3>
                        <Card className="divide-y divide-line">
                            {g.items.map((a) => (
                                <div key={a.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-ink-900">{a.name}</p>
                                        <p className="truncate text-xs text-ink-400">
                                            /{a.slug}
                                            {a.portalLabel && ` · GujRERA “${a.portalLabel}”`}
                                            {a.icon && ` · icon ${a.icon}`}
                                            {` · order ${a.sortOrder}`}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="mr-2 text-sm text-ink-600">
                                            <span className="font-semibold text-ink-900">{a.projects}</span>{' '}
                                            {a.projects === 1 ? 'project' : 'projects'}
                                        </span>
                                        <Button variant="ghost" size="sm" onClick={() => setEditing(a)}>
                                            <Pencil /> Edit
                                        </Button>
                                        {a.projects === 0 && (
                                            <Button variant="ghost" size="sm" aria-label={`Delete ${a.name}`} onClick={() => remove(a)}>
                                                <Trash2 />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </Card>
                    </section>
                ))}
            </div>

            <AmenityDialog key={editing === 'new' ? 'new' : editing?.id} amenity={editing} categories={categories} onClose={() => setEditing(null)} />
        </AdminLayout>
    );
}

function AmenityDialog({ amenity, categories, onClose }: { amenity: Amenity | 'new' | null; categories: string[]; onClose: () => void }) {
    const existing = amenity && amenity !== 'new' ? amenity : null;
    const form = useForm<AmenityForm>({
        name: existing?.name ?? '',
        slug: existing?.slug ?? '',
        category: existing?.category ?? categories[0] ?? 'other',
        icon: existing?.icon ?? '',
        portal_label: existing?.portalLabel ?? '',
        sort_order: existing?.sortOrder ?? 0,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (existing) form.put(route('admin.amenities.update', existing.id), options);
        else form.post(route('admin.amenities.store'), options);
    };

    return (
        <Dialog open={amenity !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={existing ? `Edit ${existing.name}` : 'Add an amenity'}>
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <Field id="am-name" label="Name" error={form.errors.name}>
                        <Input id="am-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="am-slug" label="Slug" error={form.errors.slug} hint="Leave empty to use the name.">
                        <Input id="am-slug" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} />
                    </Field>
                    <Field id="am-category" label="Category" error={form.errors.category}>
                        <Select id="am-category" value={form.data.category} onChange={(e) => form.setData('category', e.target.value)}>
                            {categories.map((c) => (
                                <option key={c} value={c}>
                                    {label(c)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="am-order" label="Sort order" error={form.errors.sort_order} hint="Lower shows first within the category.">
                        <Input
                            id="am-order"
                            type="number"
                            min={0}
                            value={form.data.sort_order}
                            onChange={(e) => form.setData('sort_order', e.target.value === '' ? '' : Number(e.target.value))}
                        />
                    </Field>
                    <Field id="am-icon" label="Icon" error={form.errors.icon} hint="Lucide icon name, e.g. dumbbell.">
                        <Input id="am-icon" value={form.data.icon} onChange={(e) => form.setData('icon', e.target.value)} />
                    </Field>
                    <Field
                        id="am-portal"
                        label="GujRERA label"
                        error={form.errors.portal_label}
                        hint="Exact “common amenities” label on GujRERA that maps to this amenity."
                    >
                        <Input id="am-portal" value={form.data.portal_label} onChange={(e) => form.setData('portal_label', e.target.value)} />
                    </Field>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {existing ? 'Save amenity' : 'Add amenity'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
