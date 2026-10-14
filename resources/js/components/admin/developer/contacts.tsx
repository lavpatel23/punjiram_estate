import { router, useForm } from '@inertiajs/react';
import { Mail, MessageCircle, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';

import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import { humanize, type Award, type Contact, type Membership } from './types';

const VERIFICATION = ['developer_provided', 'verified', 'under_review', 'unverified'];

interface Props {
    developerId: number;
    contacts: Contact[];
    memberships: Membership[];
    awards: Award[];
    contactTypes: string[];
    projects: { id: number; name: string }[];
    canManage: boolean;
}

type Editing = { kind: 'contact'; record: Contact } | { kind: 'membership'; record: Membership } | { kind: 'award'; record: Award } | null;

/** Contacts (lead hand-over goes to the sales contacts), memberships (CREDAI, GIHED …) and awards. */
export function ContactsTab({ developerId, contacts, memberships, awards, contactTypes, projects, canManage }: Props) {
    const [editing, setEditing] = useState<Editing>(null);
    const remove = (name: string, id: number) =>
        confirm('Remove this entry?') && router.delete(route(`admin.developers.${name}.destroy`, [developerId, id]), { preserveScroll: true });

    return (
        <div className="space-y-4">
            <Section
                title="Contacts"
                description="Sales contacts receive enquiry hand-overs. Private contacts are never shown on the site."
                onAdd={
                    canManage
                        ? () =>
                              setEditing({
                                  kind: 'contact',
                                  record: { contact_type: 'sales', label: '', phone: '', email: '', whatsapp: '', is_public: false },
                              })
                        : undefined
                }
                empty={contacts.length === 0 ? 'No contacts yet.' : null}
            >
                {contacts.map((c) => (
                    <Row
                        key={c.id}
                        title={
                            <>
                                {humanize(c.contact_type)}
                                {c.label && <span className="font-normal text-ink-400"> · {c.label}</span>}
                            </>
                        }
                        meta={
                            <span className="flex flex-wrap gap-x-4 gap-y-1">
                                {c.phone && (
                                    <span className="inline-flex items-center gap-1">
                                        <Phone className="size-3.5" /> {c.phone}
                                    </span>
                                )}
                                {c.whatsapp && (
                                    <span className="inline-flex items-center gap-1">
                                        <MessageCircle className="size-3.5" /> {c.whatsapp}
                                    </span>
                                )}
                                {c.email && (
                                    <span className="inline-flex items-center gap-1">
                                        <Mail className="size-3.5" /> {c.email}
                                    </span>
                                )}
                            </span>
                        }
                        badge={<StatusPill status={c.is_public ? 'published' : 'draft'} className="capitalize" />}
                        onEdit={canManage ? () => setEditing({ kind: 'contact', record: c }) : undefined}
                        onDelete={canManage ? () => remove('contacts', c.id!) : undefined}
                    />
                ))}
            </Section>

            <div className="grid gap-4 lg:grid-cols-2">
                <Section
                    title="Memberships"
                    description="CREDAI, GIHED and similar bodies."
                    onAdd={
                        canManage
                            ? () =>
                                  setEditing({
                                      kind: 'membership',
                                      record: {
                                          organisation: '',
                                          membership_no: '',
                                          valid_from: '',
                                          valid_to: '',
                                          verification_status: 'developer_provided',
                                      },
                                  })
                            : undefined
                    }
                    empty={memberships.length === 0 ? 'No memberships recorded.' : null}
                >
                    {memberships.map((m) => (
                        <Row
                            key={m.id}
                            title={m.organisation}
                            meta={[m.membership_no && `No. ${m.membership_no}`, m.valid_to && `valid to ${m.valid_to}`].filter(Boolean).join(' · ')}
                            badge={<StatusPill status={m.verification_status} />}
                            onEdit={canManage ? () => setEditing({ kind: 'membership', record: m }) : undefined}
                            onDelete={canManage ? () => remove('memberships', m.id!) : undefined}
                        />
                    ))}
                </Section>

                <Section
                    title="Awards"
                    description="Only with a source link or the developer's certificate."
                    onAdd={
                        canManage
                            ? () =>
                                  setEditing({
                                      kind: 'award',
                                      record: {
                                          title: '',
                                          awarded_by: '',
                                          award_year: null,
                                          project_id: null,
                                          source_url: '',
                                          verification_status: 'developer_provided',
                                      },
                                  })
                            : undefined
                    }
                    empty={awards.length === 0 ? 'No awards recorded.' : null}
                >
                    {awards.map((a) => (
                        <Row
                            key={a.id}
                            title={a.title}
                            meta={[a.awarded_by, a.award_year].filter(Boolean).join(' · ')}
                            badge={<StatusPill status={a.verification_status} />}
                            onEdit={canManage ? () => setEditing({ kind: 'award', record: a }) : undefined}
                            onDelete={canManage ? () => remove('awards', a.id!) : undefined}
                        />
                    ))}
                </Section>
            </div>

            {editing?.kind === 'contact' && (
                <ContactDialog developerId={developerId} record={editing.record} types={contactTypes} onClose={() => setEditing(null)} />
            )}
            {editing?.kind === 'membership' && (
                <MembershipDialog developerId={developerId} record={editing.record} onClose={() => setEditing(null)} />
            )}
            {editing?.kind === 'award' && (
                <AwardDialog developerId={developerId} record={editing.record} projects={projects} onClose={() => setEditing(null)} />
            )}
        </div>
    );
}

function Section({
    title,
    description,
    onAdd,
    empty,
    children,
}: {
    title: string;
    description: string;
    onAdd?: () => void;
    empty: string | null;
    children: ReactNode;
}) {
    return (
        <Card>
            <CardHeader className="flex-row items-start justify-between gap-3">
                <div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </div>
                {onAdd && (
                    <Button size="sm" variant="secondary" onClick={onAdd}>
                        <Plus /> Add
                    </Button>
                )}
            </CardHeader>
            <CardContent className="space-y-2">{empty ? <p className="text-sm text-ink-400">{empty}</p> : children}</CardContent>
        </Card>
    );
}

function Row({
    title,
    meta,
    badge,
    onEdit,
    onDelete,
}: {
    title: ReactNode;
    meta: ReactNode;
    badge?: ReactNode;
    onEdit?: () => void;
    onDelete?: () => void;
}) {
    return (
        <div className="flex flex-col gap-2 rounded-xl border border-line p-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
                <p className="font-medium text-ink-900">{title}</p>
                {meta && <div className="mt-0.5 text-xs text-ink-400">{meta}</div>}
            </div>
            <div className="flex items-center gap-1">
                {badge}
                {onEdit && (
                    <Button variant="ghost" size="sm" onClick={onEdit} aria-label="Edit">
                        <Pencil />
                    </Button>
                )}
                {onDelete && (
                    <Button variant="ghost" size="sm" className="text-red-700" onClick={onDelete} aria-label="Remove">
                        <Trash2 />
                    </Button>
                )}
            </div>
        </div>
    );
}

interface Submitter {
    post: (url: string, options: object) => void;
    put: (url: string, options: object) => void;
}

function save(form: Submitter, name: string, developerId: number, record: { id?: number }, onClose: () => void) {
    const opts = { preserveScroll: true, onSuccess: onClose };
    if (record.id) {
        form.put(route(`admin.developers.${name}.update`, [developerId, record.id]), opts);
    } else {
        form.post(route(`admin.developers.${name}.store`, developerId), opts);
    }
}

function VerificationSelect({ id, value, onChange, error }: { id: string; value: string; onChange: (v: string) => void; error?: string }) {
    return (
        <Field id={id} label="Verification" error={error}>
            <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
                {VERIFICATION.map((v) => (
                    <option key={v} value={v}>
                        {humanize(v)}
                    </option>
                ))}
            </Select>
        </Field>
    );
}

function ContactDialog({ developerId, record, types, onClose }: { developerId: number; record: Contact; types: string[]; onClose: () => void }) {
    const form = useForm<Contact>({
        ...record,
        label: record.label ?? '',
        phone: record.phone ?? '',
        email: record.email ?? '',
        whatsapp: record.whatsapp ?? '',
    });
    const text = (key: 'label' | 'phone' | 'email' | 'whatsapp', label: string, type = 'text') => (
        <Field id={`contact-${key}`} label={label} error={form.errors[key]}>
            <Input id={`contact-${key}`} type={type} value={form.data[key] ?? ''} onChange={(e) => form.setData(key, e.target.value)} />
        </Field>
    );

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={record.id ? 'Edit contact' : 'Add contact'}>
                <form
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault();
                        save(form, 'contacts', developerId, record, onClose);
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field id="contact-type" label="Type" error={form.errors.contact_type}>
                        <Select id="contact-type" value={form.data.contact_type} onChange={(e) => form.setData('contact_type', e.target.value)}>
                            {types.map((t) => (
                                <option key={t} value={t}>
                                    {humanize(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    {text('label', 'Label (e.g. Sales head)')}
                    {text('phone', 'Phone', 'tel')}
                    {text('whatsapp', 'WhatsApp', 'tel')}
                    <div className="sm:col-span-2">{text('email', 'Email', 'email')}</div>
                    <label className="flex items-center gap-2 text-sm text-ink-600 sm:col-span-2">
                        <input type="checkbox" checked={form.data.is_public} onChange={(e) => form.setData('is_public', e.target.checked)} /> Show on
                        the public profile
                    </label>
                    <DialogButtons processing={form.processing} onClose={onClose} />
                </form>
            </DialogContent>
        </Dialog>
    );
}

function MembershipDialog({ developerId, record, onClose }: { developerId: number; record: Membership; onClose: () => void }) {
    const form = useForm<Membership>({
        ...record,
        membership_no: record.membership_no ?? '',
        valid_from: record.valid_from ?? '',
        valid_to: record.valid_to ?? '',
    });

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={record.id ? 'Edit membership' : 'Add membership'}>
                <form
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault();
                        save(form, 'memberships', developerId, record, onClose);
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field id="m-org" label="Organisation" error={form.errors.organisation}>
                        <Input
                            id="m-org"
                            placeholder="CREDAI Ahmedabad"
                            value={form.data.organisation}
                            onChange={(e) => form.setData('organisation', e.target.value)}
                        />
                    </Field>
                    <Field id="m-no" label="Membership number" error={form.errors.membership_no}>
                        <Input id="m-no" value={form.data.membership_no ?? ''} onChange={(e) => form.setData('membership_no', e.target.value)} />
                    </Field>
                    <Field id="m-from" label="Valid from" error={form.errors.valid_from}>
                        <Input
                            id="m-from"
                            type="date"
                            value={form.data.valid_from ?? ''}
                            onChange={(e) => form.setData('valid_from', e.target.value)}
                        />
                    </Field>
                    <Field id="m-to" label="Valid to" error={form.errors.valid_to}>
                        <Input id="m-to" type="date" value={form.data.valid_to ?? ''} onChange={(e) => form.setData('valid_to', e.target.value)} />
                    </Field>
                    <VerificationSelect
                        id="m-verification"
                        value={form.data.verification_status}
                        onChange={(v) => form.setData('verification_status', v)}
                        error={form.errors.verification_status}
                    />
                    <DialogButtons processing={form.processing} onClose={onClose} />
                </form>
            </DialogContent>
        </Dialog>
    );
}

function AwardDialog({
    developerId,
    record,
    projects,
    onClose,
}: {
    developerId: number;
    record: Award;
    projects: { id: number; name: string }[];
    onClose: () => void;
}) {
    const form = useForm<Award>({ ...record, awarded_by: record.awarded_by ?? '', source_url: record.source_url ?? '' });

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={record.id ? 'Edit award' : 'Add award'}>
                <form
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault();
                        save(form, 'awards', developerId, record, onClose);
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <div className="sm:col-span-2">
                        <Field id="a-title" label="Award" error={form.errors.title}>
                            <Input id="a-title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                        </Field>
                    </div>
                    <Field id="a-by" label="Awarded by" error={form.errors.awarded_by}>
                        <Input id="a-by" value={form.data.awarded_by ?? ''} onChange={(e) => form.setData('awarded_by', e.target.value)} />
                    </Field>
                    <Field id="a-year" label="Year" error={form.errors.award_year}>
                        <Input
                            id="a-year"
                            type="number"
                            value={form.data.award_year ?? ''}
                            onChange={(e) => form.setData('award_year', e.target.value ? Number(e.target.value) : null)}
                        />
                    </Field>
                    <Field id="a-project" label="For project (optional)" error={form.errors.project_id}>
                        <Select
                            id="a-project"
                            value={form.data.project_id ?? ''}
                            onChange={(e) => form.setData('project_id', e.target.value ? Number(e.target.value) : null)}
                        >
                            <option value="">The developer</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <VerificationSelect
                        id="a-verification"
                        value={form.data.verification_status}
                        onChange={(v) => form.setData('verification_status', v)}
                        error={form.errors.verification_status}
                    />
                    <div className="sm:col-span-2">
                        <Field id="a-source" label="Source link" error={form.errors.source_url}>
                            <Input
                                id="a-source"
                                type="url"
                                value={form.data.source_url ?? ''}
                                onChange={(e) => form.setData('source_url', e.target.value)}
                            />
                        </Field>
                    </div>
                    <DialogButtons processing={form.processing} onClose={onClose} />
                </form>
            </DialogContent>
        </Dialog>
    );
}

function DialogButtons({ processing, onClose }: { processing: boolean; onClose: () => void }) {
    return (
        <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={processing}>
                Save
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
            </Button>
        </div>
    );
}
