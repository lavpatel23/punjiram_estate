import { router, useForm } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { ImageInput, SOURCE_LABELS } from '@/components/admin/image-input';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { humanize, type DeveloperOptions, type DeveloperPerson } from './types';

interface Props {
    developerId: number;
    people: DeveloperPerson[];
    entities: { id: number; legalName: string }[];
    options: DeveloperOptions;
    canManage: boolean;
}

/** Promoters, directors and partners: from RERA (name and role locked) or added by the team. Photos come from the developer. */
export function PeopleTab({ developerId, people, entities, options, canManage }: Props) {
    const [editing, setEditing] = useState<DeveloperPerson | 'new' | null>(null);

    return (
        <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-ink-400">Highlighted people appear at the top of the public developer profile, in display order.</p>
                {canManage && (
                    <Button size="sm" onClick={() => setEditing('new')}>
                        <Plus /> Add person
                    </Button>
                )}
            </div>

            <Card className="divide-y divide-line">
                {people.length === 0 && <p className="p-5 text-sm text-ink-400">No people yet. Directors and partners arrive with RERA imports.</p>}
                {people.map((p) => (
                    <div key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <Avatar name={p.name} photo={p.photo} />
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-2 font-medium text-ink-900">
                                    {p.name}
                                    {p.linkedin && (
                                        <a
                                            href={p.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-ink-400 hover:text-brand-500"
                                            aria-label="LinkedIn"
                                        >
                                            <ExternalLink className="size-3.5" />
                                        </a>
                                    )}
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-0.5 text-[11px] font-medium',
                                            p.fromRera ? 'bg-brand-50 text-brand-700' : 'bg-canvas text-ink-600',
                                        )}
                                    >
                                        {p.fromRera ? 'From RERA' : 'Added by team'}
                                    </span>
                                </p>
                                <p className="truncate text-xs text-ink-400">
                                    {p.designation ?? humanize(p.role)}
                                    {p.entity && ` · ${p.entity}`}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <VerificationBadge status={p.verificationStatus} />
                            {canManage && (
                                <>
                                    <Button
                                        variant={p.isHighlighted ? 'secondary' : 'ghost'}
                                        size="sm"
                                        onClick={() =>
                                            router.post(route('admin.developers.people.highlight', [developerId, p.id]), {}, { preserveScroll: true })
                                        }
                                    >
                                        <Star className={cn(p.isHighlighted && 'fill-accent-500 text-accent-500')} />{' '}
                                        {p.isHighlighted ? 'Highlighted' : 'Highlight'}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
                                        <Pencil /> Edit
                                    </Button>
                                    {!p.fromRera && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-red-700"
                                            aria-label={`Remove ${p.name}`}
                                            onClick={() =>
                                                confirm(`Remove ${p.name}?`) &&
                                                router.delete(route('admin.developers.people.destroy', [developerId, p.id]), { preserveScroll: true })
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </Card>

            {editing && (
                <PersonDialog
                    developerId={developerId}
                    person={editing === 'new' ? null : editing}
                    entities={entities}
                    options={options}
                    onClose={() => setEditing(null)}
                />
            )}
        </>
    );
}

export function Avatar({ name, photo, className }: { name: string; photo: string | null; className?: string }) {
    const initials = name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return photo ? (
        <img src={photo} alt="" className={cn('size-11 shrink-0 rounded-full object-cover', className)} />
    ) : (
        <span
            className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700', className)}
            aria-hidden
        >
            {initials}
        </span>
    );
}

interface PersonForm {
    full_name: string;
    role: string;
    designation: string;
    developer_entity_id: number | '';
    bio_short: string;
    din: string;
    linkedin_url: string;
    appointed_on: string;
    is_highlighted: boolean;
    display_order: number;
    photo: File | null;
    photo_source_kind: string;
    remove_photo: boolean;
}

function PersonDialog({
    developerId,
    person,
    entities,
    options,
    onClose,
}: {
    developerId: number;
    person: DeveloperPerson | null;
    entities: { id: number; legalName: string }[];
    options: DeveloperOptions;
    onClose: () => void;
}) {
    const locked = person?.fromRera ?? false;
    const form = useForm<PersonForm>({
        full_name: person?.name ?? '',
        role: person?.role ?? 'director',
        designation: person?.designation ?? '',
        developer_entity_id: person?.entityId ?? '',
        bio_short: person?.bio ?? '',
        din: person?.din ?? '',
        linkedin_url: person?.linkedin ?? '',
        appointed_on: person?.appointedOn ?? '',
        is_highlighted: person?.isHighlighted ?? false,
        display_order: person?.displayOrder ?? 0,
        photo: null,
        photo_source_kind: options.imageSources[0],
        remove_photo: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, developer_entity_id: d.developer_entity_id === '' ? null : d.developer_entity_id }));
        const opts = { forceFormData: true, preserveScroll: true, onSuccess: onClose };
        if (person) {
            form.post(route('admin.developers.people.update', [developerId, person.id]), opts);
        } else {
            form.post(route('admin.developers.people.store', developerId), opts);
        }
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                title={person ? `Edit ${person.name}` : 'Add a person'}
                description={locked ? 'Name and role come from RERA and are kept as filed. Photo, title and bio are yours to add.' : undefined}
                className="sm:max-w-2xl"
            >
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <ImageInput
                            current={form.data.remove_photo ? null : person?.photo}
                            file={form.data.photo}
                            onChange={(f) => form.setData((d) => ({ ...d, photo: f, remove_photo: false }))}
                            shape="round"
                            label="Upload photo"
                        />
                        {form.errors.photo && <p className="mt-1 text-xs text-red-600">{form.errors.photo}</p>}
                        {person?.photo && !form.data.photo && (
                            <label className="mt-2 flex items-center gap-2 text-xs text-ink-600">
                                <input
                                    type="checkbox"
                                    checked={form.data.remove_photo}
                                    onChange={(e) => form.setData('remove_photo', e.target.checked)}
                                />{' '}
                                Remove the current photo
                            </label>
                        )}
                    </div>
                    {form.data.photo && (
                        <div className="sm:col-span-2">
                            <Field id="person-photo-source" label="Photo source" error={form.errors.photo_source_kind}>
                                <Select
                                    id="person-photo-source"
                                    value={form.data.photo_source_kind}
                                    onChange={(e) => form.setData('photo_source_kind', e.target.value)}
                                >
                                    {options.imageSources.map((s) => (
                                        <option key={s} value={s}>
                                            {SOURCE_LABELS[s] ?? s}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                        </div>
                    )}
                    <Field id="person-name" label="Full name" error={form.errors.full_name}>
                        <Input
                            id="person-name"
                            value={form.data.full_name}
                            onChange={(e) => form.setData('full_name', e.target.value)}
                            disabled={locked}
                        />
                    </Field>
                    <Field id="person-role" label="Role" error={form.errors.role}>
                        <Select id="person-role" value={form.data.role} onChange={(e) => form.setData('role', e.target.value)} disabled={locked}>
                            {options.roles.map((r) => (
                                <option key={r} value={r}>
                                    {humanize(r)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="person-designation" label="Title shown publicly" error={form.errors.designation}>
                        <Input
                            id="person-designation"
                            placeholder="e.g. Managing Director"
                            value={form.data.designation}
                            onChange={(e) => form.setData('designation', e.target.value)}
                        />
                    </Field>
                    <Field id="person-entity" label="Legal entity" error={form.errors.developer_entity_id}>
                        <Select
                            id="person-entity"
                            value={form.data.developer_entity_id}
                            onChange={(e) => form.setData('developer_entity_id', e.target.value === '' ? '' : Number(e.target.value))}
                            disabled={locked}
                        >
                            <option value="">The brand (no specific entity)</option>
                            {entities.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.legalName}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <div className="sm:col-span-2">
                        <Field id="person-bio" label="Short bio" error={form.errors.bio_short} hint="Factual, up to 500 characters.">
                            <Textarea
                                id="person-bio"
                                rows={3}
                                maxLength={500}
                                value={form.data.bio_short}
                                onChange={(e) => form.setData('bio_short', e.target.value)}
                            />
                        </Field>
                    </div>
                    <Field id="person-linkedin" label="LinkedIn profile" error={form.errors.linkedin_url}>
                        <Input
                            id="person-linkedin"
                            type="url"
                            placeholder="https://www.linkedin.com/in/…"
                            value={form.data.linkedin_url}
                            onChange={(e) => form.setData('linkedin_url', e.target.value)}
                        />
                    </Field>
                    <Field id="person-din" label="DIN (directors)" error={form.errors.din}>
                        <Input
                            id="person-din"
                            inputMode="numeric"
                            maxLength={8}
                            value={form.data.din}
                            onChange={(e) => form.setData('din', e.target.value)}
                        />
                    </Field>
                    <Field id="person-appointed" label="Appointed on" error={form.errors.appointed_on}>
                        <Input
                            id="person-appointed"
                            type="date"
                            value={form.data.appointed_on}
                            onChange={(e) => form.setData('appointed_on', e.target.value)}
                        />
                    </Field>
                    <Field id="person-order" label="Display order" error={form.errors.display_order}>
                        <Input
                            id="person-order"
                            type="number"
                            min={0}
                            value={form.data.display_order}
                            onChange={(e) => form.setData('display_order', Number(e.target.value))}
                        />
                    </Field>
                    <label className="flex items-center gap-2 text-sm text-ink-600 sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.data.is_highlighted}
                            onChange={(e) => form.setData('is_highlighted', e.target.checked)}
                        />{' '}
                        Show in the profile hero
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                        <Button type="submit" disabled={form.processing}>
                            {person ? 'Save changes' : 'Add person'}
                        </Button>
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
