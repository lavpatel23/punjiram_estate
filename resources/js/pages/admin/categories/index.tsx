import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Tabs } from '@/components/admin/tabs';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';

interface Copy {
    id: number;
    heading: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    intro: string | null;
    isIndexed: boolean;
    isPublished: boolean;
    updatedBy: string | null;
    updatedAt: string | null;
}

interface CategoryRow {
    slug: string;
    label: string;
    path: string;
    copy: Copy | null;
}

interface City {
    id: number;
    name: string;
    slug: string;
}

export default function Categories({
    cities,
    city,
    pages,
    orphans,
}: {
    cities: City[];
    city: City | null;
    pages: CategoryRow[];
    orphans: { id: number; path: string; isPublished: boolean }[];
}) {
    const [editing, setEditing] = useState<CategoryRow | null>(null);
    const [q, setQ] = useState('');
    const [onlyWritten, setOnlyWritten] = useState(false);

    const visible = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return pages.filter(
            (p) => (!onlyWritten || p.copy) && (!needle || p.label.toLowerCase().includes(needle) || p.path.toLowerCase().includes(needle)),
        );
    }, [pages, q, onlyWritten]);

    const written = pages.filter((p) => p.copy).length;

    const remove = (row: CategoryRow) =>
        row.copy &&
        confirm(`Remove the copy for ${row.path}? The page falls back to the generated text.`) &&
        router.delete(route('admin.categories.destroy', row.copy.id), { preserveScroll: true });

    return (
        <AdminLayout title="Categories & SEO">
            <Head title="Categories & SEO" />
            <PageHeader
                title="Categories & SEO"
                description="Every category URL PUNJIRAM serves. Without copy a page uses its generated heading and intro; published copy replaces them."
            />

            {city && cities.length > 1 && (
                <Tabs
                    tabs={cities.map((c) => ({ key: String(c.id), label: c.name }))}
                    value={String(city.id)}
                    onChange={(key) => router.get(route('admin.categories.index'), { city: key }, { preserveScroll: true })}
                />
            )}

            {orphans.length > 0 && (
                <Card className="mb-4 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <p className="font-semibold">Copy without a page</p>
                    <ul className="mt-1 space-y-1">
                        {orphans.map((o) => (
                            <li key={o.id} className="flex items-center gap-2">
                                <code>{o.path}</code> no longer resolves — the locality may have been renamed or deactivated.
                                <Button variant="ghost" size="sm" onClick={() => router.delete(route('admin.categories.destroy', o.id))}>
                                    <Trash2 /> Remove
                                </Button>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search category or URL"
                    aria-label="Search categories"
                    className="sm:max-w-xs"
                />
                <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink-900">
                    <input type="checkbox" checked={onlyWritten} onChange={(e) => setOnlyWritten(e.target.checked)} />
                    Only pages with copy ({written})
                </label>
            </div>

            {visible.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-400">No category pages match.</p>
            ) : (
                <Card className="divide-y divide-line">
                    {visible.map((p) => (
                        <div key={p.slug} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-2 font-medium text-ink-900">
                                    {p.copy?.heading || p.label}
                                    {p.copy && <StatusPill status={p.copy.isPublished ? 'published' : 'draft'} />}
                                    {p.copy && !p.copy.isIndexed && <StatusPill status="unpublished" className="normal-case" />}
                                </p>
                                <p className="truncate text-xs text-ink-400">
                                    <a href={p.path} target="_blank" rel="noreferrer" className="hover:underline">
                                        {p.path} <ExternalLink className="inline size-3" aria-hidden />
                                    </a>
                                    {p.copy?.updatedBy && ` · last edited by ${p.copy.updatedBy}`}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" onClick={() => setEditing(p)}>
                                    <Pencil /> {p.copy ? 'Edit copy' : 'Write copy'}
                                </Button>
                                {p.copy && (
                                    <Button variant="ghost" size="sm" aria-label={`Remove copy for ${p.path}`} onClick={() => remove(p)}>
                                        <Trash2 />
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </Card>
            )}

            {city && <CopyDialog key={editing?.slug ?? 'none'} row={editing} city={city} onClose={() => setEditing(null)} />}
        </AdminLayout>
    );
}

type CopyForm = {
    city_id: number;
    slug: string;
    heading: string;
    meta_title: string;
    meta_description: string;
    intro: string;
    is_indexed: boolean;
    is_published: boolean;
};

function CopyDialog({ row, city, onClose }: { row: CategoryRow | null; city: City; onClose: () => void }) {
    const copy = row?.copy ?? null;
    const form = useForm<CopyForm>({
        city_id: city.id,
        slug: row?.slug ?? '',
        heading: copy?.heading ?? '',
        meta_title: copy?.metaTitle ?? '',
        meta_description: copy?.metaDescription ?? '',
        intro: copy?.intro ?? '',
        is_indexed: copy?.isIndexed ?? true,
        is_published: copy?.isPublished ?? false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (copy) form.put(route('admin.categories.update', copy.id), options);
        else form.post(route('admin.categories.store'), options);
    };

    return (
        <Dialog open={row !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={row?.label ?? 'Category copy'} description={row?.path}>
                <form onSubmit={submit} className="grid gap-4">
                    <Field id="cat-heading" label="Heading (H1)" error={form.errors.heading} hint="Leave empty to keep the generated heading.">
                        <Input id="cat-heading" value={form.data.heading} onChange={(e) => form.setData('heading', e.target.value)} />
                    </Field>
                    <Field
                        id="cat-title"
                        label="Meta title"
                        error={form.errors.meta_title}
                        hint="Browser tab and search result title. Defaults to the heading."
                    >
                        <Input id="cat-title" value={form.data.meta_title} onChange={(e) => form.setData('meta_title', e.target.value)} />
                    </Field>
                    <Field id="cat-desc" label="Meta description" error={form.errors.meta_description} hint="Around 150–160 characters.">
                        <Textarea
                            id="cat-desc"
                            className="min-h-20"
                            value={form.data.meta_description}
                            onChange={(e) => form.setData('meta_description', e.target.value)}
                        />
                    </Field>
                    <Field
                        id="cat-intro"
                        label="Intro"
                        error={form.errors.intro}
                        hint="Shown under the heading. Facts only — no claims we can't source."
                    >
                        <Textarea id="cat-intro" value={form.data.intro} onChange={(e) => form.setData('intro', e.target.value)} />
                    </Field>
                    {form.errors.slug && <p className="text-xs text-red-600">{form.errors.slug}</p>}
                    <label className="flex items-center gap-2.5 text-sm text-ink-900">
                        <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} />
                        Use this copy on the live page
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-ink-900">
                        <input type="checkbox" checked={form.data.is_indexed} onChange={(e) => form.setData('is_indexed', e.target.checked)} />
                        Let search engines index this page
                    </label>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Save copy
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
