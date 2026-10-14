import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { ImageInput, SOURCE_LABELS } from '@/components/admin/image-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import type { DeveloperImage } from './types';

interface Props {
    developerId: number;
    images: { logo: DeveloperImage | null; cover: DeveloperImage | null; gallery: DeveloperImage[] };
    imageSources: string[];
    canManage: boolean;
}

/** Logo, cover and gallery. Images come from the developer or a licensed source, never from RERA. */
export function BrandingTab({ developerId, images, imageSources, canManage }: Props) {
    return (
        <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <SingleImageCard
                    developerId={developerId}
                    kind="logo"
                    title="Logo"
                    description="Square, transparent PNG or SVG works best. At least 96 × 96 px."
                    image={images.logo}
                    imageSources={imageSources}
                    canManage={canManage}
                />
                <SingleImageCard
                    developerId={developerId}
                    kind="cover"
                    title="Cover image"
                    description="Shown at the top of the developer profile. At least 1200 × 400 px."
                    image={images.cover}
                    imageSources={imageSources}
                    canManage={canManage}
                />
            </div>
            <GalleryCard developerId={developerId} gallery={images.gallery} imageSources={imageSources} canManage={canManage} />
        </div>
    );
}

function SourceSelect({
    id,
    value,
    onChange,
    sources,
    error,
}: {
    id: string;
    value: string;
    onChange: (v: string) => void;
    sources: string[];
    error?: string;
}) {
    return (
        <Field id={id} label="Image source" error={error}>
            <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
                {sources.map((s) => (
                    <option key={s} value={s}>
                        {SOURCE_LABELS[s] ?? s}
                    </option>
                ))}
            </Select>
        </Field>
    );
}

function SingleImageCard({
    developerId,
    kind,
    title,
    description,
    image,
    imageSources,
    canManage,
}: {
    developerId: number;
    kind: 'logo' | 'cover';
    title: string;
    description: string;
    image: DeveloperImage | null;
    imageSources: string[];
    canManage: boolean;
}) {
    const form = useForm<{ file: File | null; source_kind: string }>({ file: null, source_kind: imageSources[0] });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.developers.images.store', [developerId, kind]), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset('file'),
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-4">
                    <ImageInput
                        current={image?.url}
                        file={form.data.file}
                        onChange={(f) => form.setData('file', f)}
                        shape={kind === 'logo' ? 'square' : 'wide'}
                        accept={kind === 'logo' ? 'image/png,image/jpeg,image/webp,image/svg+xml' : 'image/png,image/jpeg,image/webp'}
                        label={`Upload ${kind}`}
                        disabled={!canManage}
                    />
                    {form.errors.file && <p className="text-xs text-red-600">{form.errors.file}</p>}
                    {image && !form.data.file && (
                        <p className="text-xs text-ink-400">
                            {image.width && `${image.width} × ${image.height} px · `}
                            {SOURCE_LABELS[image.sourceKind] ?? image.sourceKind}
                        </p>
                    )}
                    {canManage && form.data.file && (
                        <SourceSelect
                            id={`${kind}-source`}
                            value={form.data.source_kind}
                            onChange={(v) => form.setData('source_kind', v)}
                            sources={imageSources}
                            error={form.errors.source_kind}
                        />
                    )}
                    {canManage && (
                        <div className="flex flex-wrap gap-2">
                            {form.data.file && (
                                <Button type="submit" size="sm" disabled={form.processing}>
                                    Save {kind}
                                </Button>
                            )}
                            {image && !form.data.file && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        confirm(`Remove the ${kind}?`) &&
                                        router.delete(route('admin.developers.images.destroy', [developerId, kind]), { preserveScroll: true })
                                    }
                                >
                                    <Trash2 /> Remove
                                </Button>
                            )}
                        </div>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}

function GalleryCard({
    developerId,
    gallery,
    imageSources,
    canManage,
}: {
    developerId: number;
    gallery: DeveloperImage[];
    imageSources: string[];
    canManage: boolean;
}) {
    const form = useForm<{ files: File[]; source_kind: string; caption: string }>({ files: [], source_kind: imageSources[0], caption: '' });
    const fileError = Object.entries(form.errors).find(([key]) => key.startsWith('files'))?.[1];

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.developers.gallery.store', developerId), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gallery</CardTitle>
                <CardDescription>Office, completed projects, team events. At least 600 × 400 px each, up to 20 at a time.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
                {gallery.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {gallery.map((image) => (
                            <GalleryItem key={image.id} developerId={developerId} image={image} canManage={canManage} />
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-ink-400">No gallery images yet.</p>
                )}

                {canManage && (
                    <form onSubmit={submit} className="grid gap-3 rounded-xl border border-dashed border-line p-4 sm:grid-cols-3 sm:items-end">
                        <Field id="gallery-files" label="Images" error={fileError}>
                            <Input
                                id="gallery-files"
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => form.setData('files', Array.from(e.target.files ?? []))}
                            />
                        </Field>
                        <Field id="gallery-caption" label="Caption (optional)" error={form.errors.caption}>
                            <Input id="gallery-caption" value={form.data.caption} onChange={(e) => form.setData('caption', e.target.value)} />
                        </Field>
                        <SourceSelect
                            id="gallery-source"
                            value={form.data.source_kind}
                            onChange={(v) => form.setData('source_kind', v)}
                            sources={imageSources}
                            error={form.errors.source_kind}
                        />
                        <div className="sm:col-span-3">
                            <Button type="submit" size="sm" disabled={form.processing || form.data.files.length === 0}>
                                Upload {form.data.files.length > 0 ? `${form.data.files.length} image(s)` : 'images'}
                            </Button>
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}

function GalleryItem({ developerId, image, canManage }: { developerId: number; image: DeveloperImage; canManage: boolean }) {
    const [caption, setCaption] = useState(image.caption ?? '');

    return (
        <figure className="group overflow-hidden rounded-xl border border-line">
            <div className="relative aspect-[4/3] bg-canvas">
                <img src={image.url} alt={image.caption ?? ''} className="size-full object-cover" loading="lazy" />
                {canManage && (
                    <button
                        type="button"
                        className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-surface/95 text-red-700 shadow"
                        aria-label="Remove image"
                        onClick={() =>
                            confirm('Remove this image?') &&
                            router.delete(route('admin.developers.gallery.destroy', [developerId, image.id]), { preserveScroll: true })
                        }
                    >
                        <Trash2 className="size-4" />
                    </button>
                )}
            </div>
            <figcaption className="p-2">
                <Input
                    value={caption}
                    placeholder="Caption"
                    className="h-8 text-xs"
                    disabled={!canManage}
                    aria-label="Caption"
                    onChange={(e) => setCaption(e.target.value)}
                    onBlur={() =>
                        caption !== (image.caption ?? '') &&
                        router.patch(route('admin.developers.gallery.update', [developerId, image.id]), { caption }, { preserveScroll: true })
                    }
                />
            </figcaption>
        </figure>
    );
}
