import { Head, Link, useForm } from '@inertiajs/react';
import { ExternalLink, Send } from 'lucide-react';
import type { FormEvent } from 'react';

import { Facts } from '@/components/admin/facts';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

interface Lead {
    id: number;
    reference: string;
    type: string;
    status: string;
    name: string;
    phone: string;
    email: string | null;
    buyerCity: string | null;
    configurationInterest: string | null;
    message: string | null;
    preferredContact: string | null;
    project: { name: string; slug: string } | null;
    developer: string | null;
    assigneeId: number | null;
    registeredUser: string | null;
    consent: { given: boolean; version: string; at: string | null };
    source: Record<string, string>;
    duplicateOf: number | null;
    deliveredAt: string | null;
    createdAt: string | null;
    visit: { date: string | null; slot: string; visitors: number; status: string; confirmedFor: string | null } | null;
}

interface Props {
    lead: Lead;
    activity: { id: number; type: string; from: string | null; to: string | null; note: string | null; actor: string; at: string | null }[];
    recipients: string[];
    statuses: string[];
    staff: { id: number; name: string }[];
}

const label = (v: string) => v.replace(/_/g, ' ');

export default function LeadShow({ lead, activity, recipients, statuses, staff }: Props) {
    const update = useForm({ status: lead.status, assigned_to: lead.assigneeId as number | null, note: '' });
    const note = useForm({ type: 'call', note: '' });
    const handover = useForm({ email: recipients[0] ?? '', note: '' });
    const visit = useForm({ confirmed_for: '' });

    return (
        <AdminLayout title="Enquiry">
            <Head title={`Lead · ${lead.name}`} />
            <PageHeader
                title={lead.name}
                description={
                    <span className="flex flex-wrap items-center gap-2">
                        <Link href={route('admin.leads.index')} className="text-brand-500 hover:underline">
                            Enquiries
                        </Link>
                        · {lead.type === 'site_visit' ? 'Site visit request' : 'Enquiry'} · received {formatDate(lead.createdAt)}{' '}
                        <StatusPill status={lead.status} />
                    </span>
                }
            />
            {lead.duplicateOf && (
                <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                    Repeat enquiry from the same phone within 24 hours —{' '}
                    <Link href={route('admin.leads.show', lead.duplicateOf)} className="underline">
                        open the original lead #{lead.duplicateOf}
                    </Link>
                    . Nobody was notified again.
                </p>
            )}

            <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
                <div className="min-w-0 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Buyer</CardTitle>
                            <CardDescription>
                                Consent given {formatDate(lead.consent.at)} (text version {lead.consent.version}). Reference {lead.reference}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Facts
                                facts={[
                                    { label: 'Phone', value: lead.phone },
                                    { label: 'Email', value: lead.email },
                                    { label: 'Preferred contact', value: lead.preferredContact },
                                    { label: 'Interested in', value: lead.configurationInterest },
                                    { label: 'City', value: lead.buyerCity },
                                    { label: 'Account', value: lead.registeredUser ?? 'Guest' },
                                    { label: 'Project', value: lead.project?.name ?? null },
                                    { label: 'Developer', value: lead.developer },
                                    {
                                        label: 'Source',
                                        value:
                                            Object.entries(lead.source)
                                                .map(([k, v]) => `${label(k)}: ${v}`)
                                                .join(' · ') || null,
                                    },
                                    { label: 'Sent to developer', value: lead.deliveredAt ? formatDate(lead.deliveredAt) : 'Not yet' },
                                ]}
                            />
                            {lead.message && <p className="mt-4 whitespace-pre-line rounded-md bg-canvas p-3 text-sm">{lead.message}</p>}
                            {lead.project && (
                                <a
                                    href={route('projects.show', lead.project.slug)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-flex items-center gap-1 text-sm text-brand-500 hover:underline"
                                >
                                    View project <ExternalLink className="size-3" />
                                </a>
                            )}
                        </CardContent>
                    </Card>

                    {lead.visit && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    Site visit <StatusPill status={lead.visit.status === 'confirmed' ? 'approved' : lead.visit.status} />
                                </CardTitle>
                                <CardDescription>
                                    Requested {formatDate(lead.visit.date)}, {lead.visit.slot}, {lead.visit.visitors} visitor
                                    {lead.visit.visitors === 1 ? '' : 's'}
                                    {lead.visit.confirmedFor &&
                                        ` · confirmed for ${new Date(lead.visit.confirmedFor).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(e: FormEvent) => {
                                        e.preventDefault();
                                        visit.post(route('admin.leads.confirm-visit', lead.id), { preserveScroll: true });
                                    }}
                                    className="flex flex-col gap-2 sm:flex-row sm:items-end"
                                >
                                    <Field id="confirmed_for" label="Confirmed date & time" error={visit.errors.confirmed_for}>
                                        <Input
                                            id="confirmed_for"
                                            type="datetime-local"
                                            value={visit.data.confirmed_for}
                                            onChange={(e) => visit.setData('confirmed_for', e.target.value)}
                                        />
                                    </Field>
                                    <Button type="submit" variant="secondary" disabled={visit.processing || !visit.data.confirmed_for}>
                                        Confirm visit
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Activity</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={(e: FormEvent) => {
                                    e.preventDefault();
                                    note.post(route('admin.leads.note', lead.id), { preserveScroll: true, onSuccess: () => note.reset('note') });
                                }}
                                className="grid gap-2 sm:grid-cols-[140px_1fr_auto]"
                            >
                                <Select value={note.data.type} onChange={(e) => note.setData('type', e.target.value)} aria-label="Activity type">
                                    <option value="call">Call</option>
                                    <option value="whatsapp">WhatsApp</option>
                                    <option value="email">Email</option>
                                    <option value="note">Note</option>
                                </Select>
                                <Input
                                    placeholder="What happened?"
                                    value={note.data.note}
                                    onChange={(e) => note.setData('note', e.target.value)}
                                    aria-label="Activity note"
                                />
                                <Button type="submit" variant="secondary" disabled={note.processing || !note.data.note.trim()}>
                                    Log
                                </Button>
                            </form>
                            <ol className="space-y-3 text-sm">
                                {activity.map((a) => (
                                    <li key={a.id} className="border-l-2 border-line pl-3">
                                        <p className="text-ink-900">
                                            <span className="font-medium">{a.actor}</span> · {label(a.type)}
                                            {a.from && a.to && a.from !== a.to && ` · ${label(a.from)} → ${label(a.to)}`}
                                        </p>
                                        {a.note && <p className="text-ink-600">{a.note}</p>}
                                        <p className="text-xs text-ink-400">{formatDate(a.at)}</p>
                                    </li>
                                ))}
                            </ol>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={(e: FormEvent) => {
                                    e.preventDefault();
                                    update.put(route('admin.leads.update', lead.id), { preserveScroll: true, onSuccess: () => update.reset('note') });
                                }}
                                className="space-y-3"
                            >
                                <Field id="status" label="Status" error={update.errors.status}>
                                    <Select id="status" value={update.data.status} onChange={(e) => update.setData('status', e.target.value)}>
                                        {statuses.map((s) => (
                                            <option key={s} value={s}>
                                                {label(s)}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field id="assigned_to" label="Assigned to">
                                    <Select
                                        id="assigned_to"
                                        value={update.data.assigned_to ?? ''}
                                        onChange={(e) => update.setData('assigned_to', e.target.value ? Number(e.target.value) : null)}
                                    >
                                        <option value="">Unassigned</option>
                                        {staff.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field
                                    id="update-note"
                                    label="Note"
                                    error={update.errors.note}
                                    hint="Required when closing as lost, invalid or spam."
                                >
                                    <Textarea
                                        id="update-note"
                                        className="min-h-16"
                                        value={update.data.note}
                                        onChange={(e) => update.setData('note', e.target.value)}
                                    />
                                </Field>
                                <Button type="submit" disabled={update.processing || !update.isDirty}>
                                    Save
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Hand over to developer</CardTitle>
                            <CardDescription>
                                Sends the buyer's details to the developer's contact. The buyer agreed to this on the form.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={(e: FormEvent) => {
                                    e.preventDefault();
                                    handover.post(route('admin.leads.handover', lead.id), { preserveScroll: true });
                                }}
                                className="space-y-3"
                            >
                                <Field
                                    id="handover-email"
                                    label="Developer contact email"
                                    error={handover.errors.email}
                                    hint={recipients.length ? undefined : 'No contact on file — enter the developer’s sales email.'}
                                >
                                    <Input
                                        id="handover-email"
                                        type="email"
                                        list="lead-recipients"
                                        value={handover.data.email}
                                        onChange={(e) => handover.setData('email', e.target.value)}
                                    />
                                    <datalist id="lead-recipients">
                                        {recipients.map((r) => (
                                            <option key={r} value={r} />
                                        ))}
                                    </datalist>
                                </Field>
                                <Field id="handover-note" label="Note to developer (optional)">
                                    <Textarea
                                        id="handover-note"
                                        className="min-h-16"
                                        value={handover.data.note}
                                        onChange={(e) => handover.setData('note', e.target.value)}
                                    />
                                </Field>
                                <Button type="submit" disabled={handover.processing || !handover.data.email || !!lead.duplicateOf}>
                                    <Send /> {lead.deliveredAt ? 'Send again' : 'Send to developer'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
