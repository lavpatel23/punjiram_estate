import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { LinkPicker, type Target, type TargetType } from '@/components/admin/link-picker';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

import { CourtDialog, label, type Court } from './index';

interface Party {
    id: number;
    role: string;
    name: string;
    type: string | null;
    label: string | null;
}

interface Event {
    id: number;
    date: string | null;
    type: string;
    summary: string | null;
}

interface CaseData {
    id: number;
    court_id: number;
    court: string | null;
    case_number: string;
    cnr_number: string | null;
    case_type: string | null;
    title: string | null;
    filed_on: string | null;
    status: string;
    outcome: string;
    disposed_on: string | null;
    next_hearing_on: string | null;
    nature_summary: string | null;
    source_url: string | null;
    reviewState: string;
    isPublished: boolean;
    parties: Party[];
    events: Event[];
}

export default function LegalCaseShow({
    case: legalCase,
    courts,
    courtTypes,
    statuses,
    outcomes,
    partyRoles,
    eventTypes,
    targetTypes,
    targets,
}: {
    case: CaseData;
    courts: Court[];
    courtTypes: string[];
    statuses: string[];
    outcomes: { value: string; label: string }[];
    partyRoles: string[];
    eventTypes: string[];
    targetTypes: TargetType[];
    targets: Target[];
}) {
    const [addingCourt, setAddingCourt] = useState(false);
    const form = useForm({
        court_id: legalCase.court_id,
        case_number: legalCase.case_number,
        cnr_number: legalCase.cnr_number ?? '',
        case_type: legalCase.case_type ?? '',
        title: legalCase.title ?? '',
        filed_on: legalCase.filed_on ?? '',
        status: legalCase.status,
        outcome: legalCase.outcome,
        disposed_on: legalCase.disposed_on ?? '',
        next_hearing_on: legalCase.next_hearing_on ?? '',
        nature_summary: legalCase.nature_summary ?? '',
        source_url: legalCase.source_url ?? '',
    });

    const save = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.legal-cases.update', legalCase.id), { preserveScroll: true });
    };

    const setState = (action: 'publish' | 'unpublish') =>
        router.post(route('admin.legal-cases.publish', legalCase.id), { action }, { preserveScroll: true });

    const remove = () =>
        confirm(`Delete case ${legalCase.case_number}? Its parties and hearings go too.`) &&
        router.delete(route('admin.legal-cases.destroy', legalCase.id));

    return (
        <AdminLayout title={legalCase.case_number}>
            <Head title={legalCase.case_number} />
            <PageHeader
                title={legalCase.case_number}
                description={
                    <>
                        {legalCase.court}
                        {legalCase.title && ` · ${legalCase.title}`}
                    </>
                }
                actions={
                    <>
                        <StatusPill status={legalCase.isPublished ? 'published' : legalCase.reviewState} className="self-center" />
                        {legalCase.isPublished ? (
                            <Button variant="secondary" onClick={() => setState('unpublish')}>
                                Unpublish
                            </Button>
                        ) : (
                            <Button onClick={() => setState('publish')}>Publish</Button>
                        )}
                        <Button variant="ghost" aria-label="Delete case" onClick={remove}>
                            <Trash2 />
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
                <Card>
                    <CardHeader>
                        <CardTitle>Case</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <Field id="lc-court" label="Court" error={form.errors.court_id}>
                                    <div className="flex gap-2">
                                        <Select
                                            id="lc-court"
                                            value={form.data.court_id}
                                            onChange={(e) => form.setData('court_id', Number(e.target.value))}
                                        >
                                            {courts.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </Select>
                                        <Button type="button" variant="secondary" onClick={() => setAddingCourt(true)}>
                                            <Plus /> Court
                                        </Button>
                                    </div>
                                </Field>
                            </div>
                            <Field id="lc-number" label="Case number" error={form.errors.case_number}>
                                <Input id="lc-number" value={form.data.case_number} onChange={(e) => form.setData('case_number', e.target.value)} />
                            </Field>
                            <Field id="lc-cnr" label="CNR number" error={form.errors.cnr_number}>
                                <Input id="lc-cnr" value={form.data.cnr_number} onChange={(e) => form.setData('cnr_number', e.target.value)} />
                            </Field>
                            <Field id="lc-type" label="Case type" error={form.errors.case_type}>
                                <Input id="lc-type" value={form.data.case_type} onChange={(e) => form.setData('case_type', e.target.value)} />
                            </Field>
                            <Field id="lc-title" label="Title" error={form.errors.title}>
                                <Input id="lc-title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                            </Field>
                            <Field id="lc-status" label="Status" error={form.errors.status}>
                                <Select id="lc-status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    {statuses.map((s) => (
                                        <option key={s} value={s}>
                                            {label(s)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field
                                id="lc-outcome"
                                label="Outcome"
                                error={form.errors.outcome}
                                hint="Who the case went against. This is what the PUNJIRAM Score reads — a decided case weighs far more than one still running."
                            >
                                <Select id="lc-outcome" value={form.data.outcome} onChange={(e) => form.setData('outcome', e.target.value)}>
                                    {outcomes.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.label}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field id="lc-filed" label="Filed on" error={form.errors.filed_on}>
                                <Input
                                    id="lc-filed"
                                    type="date"
                                    value={form.data.filed_on}
                                    onChange={(e) => form.setData('filed_on', e.target.value)}
                                />
                            </Field>
                            <Field id="lc-disposed" label="Disposed on" error={form.errors.disposed_on}>
                                <Input
                                    id="lc-disposed"
                                    type="date"
                                    value={form.data.disposed_on}
                                    onChange={(e) => form.setData('disposed_on', e.target.value)}
                                />
                            </Field>
                            <Field id="lc-next" label="Next hearing" error={form.errors.next_hearing_on}>
                                <Input
                                    id="lc-next"
                                    type="date"
                                    value={form.data.next_hearing_on}
                                    onChange={(e) => form.setData('next_hearing_on', e.target.value)}
                                />
                            </Field>
                            <div className="sm:col-span-2">
                                <Field
                                    id="lc-summary"
                                    label="Neutral summary"
                                    error={form.errors.nature_summary}
                                    hint="What the case is about, in one paragraph, without taking sides. Required before publishing."
                                >
                                    <Textarea
                                        id="lc-summary"
                                        value={form.data.nature_summary}
                                        onChange={(e) => form.setData('nature_summary', e.target.value)}
                                    />
                                </Field>
                            </div>
                            <div className="sm:col-span-2">
                                <Field id="lc-source" label="Source URL" error={form.errors.source_url} hint="Court or registry page this came from.">
                                    <Input
                                        id="lc-source"
                                        type="url"
                                        value={form.data.source_url}
                                        onChange={(e) => form.setData('source_url', e.target.value)}
                                    />
                                </Field>
                            </div>
                            <div className="flex items-center justify-between gap-2 sm:col-span-2">
                                {legalCase.source_url ? (
                                    <a
                                        href={legalCase.source_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-sm text-brand-700 hover:underline"
                                    >
                                        Open the source <ExternalLink className="inline size-3" aria-hidden />
                                    </a>
                                ) : (
                                    <span />
                                )}
                                <Button type="submit" disabled={form.processing}>
                                    Save case
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <Parties legalCase={legalCase} partyRoles={partyRoles} targetTypes={targetTypes} targets={targets} />
                    <Events legalCase={legalCase} eventTypes={eventTypes} />
                </div>
            </div>

            <CourtDialog open={addingCourt} courtTypes={courtTypes} onClose={() => setAddingCourt(false)} />
        </AdminLayout>
    );
}

function Parties({
    legalCase,
    partyRoles,
    targetTypes,
    targets,
}: {
    legalCase: CaseData;
    partyRoles: string[];
    targetTypes: TargetType[];
    targets: Target[];
}) {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState(partyRoles[0] ?? 'respondent');
    const [name, setName] = useState('');

    const add = (target?: Target) =>
        router.post(
            route('admin.legal-cases.parties.store', legalCase.id),
            {
                party_role: role,
                party_name_display: target?.label ?? name,
                linkable_type: target?.type ?? '',
                linkable_id: target?.id ?? '',
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setName('');
                    setOpen(false);
                },
            },
        );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Parties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {legalCase.parties.length === 0 ? (
                    <p className="text-sm text-ink-400">No parties yet. A case needs at least one before it can be published.</p>
                ) : (
                    <ul className="divide-y divide-line">
                        {legalCase.parties.map((p) => (
                            <li key={p.id} className="flex items-center gap-2 py-2">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm text-ink-900">{p.name}</p>
                                    <p className="text-xs text-ink-400">
                                        {label(p.role)}
                                        {p.label ? ` · linked to ${p.label}` : ' · not linked'}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`Remove ${p.name}`}
                                    onClick={() =>
                                        router.delete(route('admin.legal-cases.parties.destroy', [legalCase.id, p.id]), { preserveScroll: true })
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
                <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
                    <Plus /> Add party
                </Button>
            </CardContent>

            <Dialog open={open} onOpenChange={(o) => !o && setOpen(false)}>
                <DialogContent
                    title="Add a party"
                    description="Link the party to an entity, person or project where you can — that is what puts the case on their profile."
                >
                    <div className="space-y-4">
                        <Field id="party-role" label="Role">
                            <Select id="party-role" value={role} onChange={(e) => setRole(e.target.value)}>
                                {partyRoles.map((r) => (
                                    <option key={r} value={r}>
                                        {label(r)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <LinkPicker types={targetTypes} targets={targets} onAttach={(t) => add(t)} />
                        <Field
                            id="party-name"
                            label="Or record the name only"
                            hint="Use this for individuals who are not public figures, e.g. “A homebuyer”."
                        >
                            <div className="flex gap-2">
                                <Input id="party-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name as listed" />
                                <Button type="button" variant="secondary" disabled={name.trim() === ''} onClick={() => add()}>
                                    Add
                                </Button>
                            </div>
                        </Field>
                    </div>
                </DialogContent>
            </Dialog>
        </Card>
    );
}

function Events({ legalCase, eventTypes }: { legalCase: CaseData; eventTypes: string[] }) {
    const form = useForm({ event_date: '', event_type: eventTypes[0] ?? 'hearing', summary: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.legal-cases.events.store', legalCase.id), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>What happened</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {legalCase.events.length === 0 ? (
                    <p className="text-sm text-ink-400">No filings, hearings or orders recorded yet.</p>
                ) : (
                    <ul className="divide-y divide-line">
                        {legalCase.events.map((ev) => (
                            <li key={ev.id} className="flex items-start gap-2 py-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm text-ink-900">
                                        {formatDate(ev.date)} · {label(ev.type)}
                                    </p>
                                    {ev.summary && <p className="text-xs text-ink-600">{ev.summary}</p>}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label="Remove entry"
                                    onClick={() =>
                                        router.delete(route('admin.legal-cases.events.destroy', [legalCase.id, ev.id]), { preserveScroll: true })
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}

                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
                    <Field id="ev-date" label="Date" error={form.errors.event_date}>
                        <Input
                            id="ev-date"
                            type="date"
                            value={form.data.event_date}
                            onChange={(e) => form.setData('event_date', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="ev-type" label="Entry" error={form.errors.event_type}>
                        <Select id="ev-type" value={form.data.event_type} onChange={(e) => form.setData('event_type', e.target.value)}>
                            {eventTypes.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <div className="sm:col-span-2">
                        <Field id="ev-summary" label="Summary" error={form.errors.summary} hint="Neutral, factual — what the court did.">
                            <Textarea
                                id="ev-summary"
                                className="min-h-20"
                                value={form.data.summary}
                                onChange={(e) => form.setData('summary', e.target.value)}
                            />
                        </Field>
                    </div>
                    <div className="sm:col-span-2">
                        <Button type="submit" variant="secondary" size="sm" disabled={form.processing}>
                            <Plus /> Add entry
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
