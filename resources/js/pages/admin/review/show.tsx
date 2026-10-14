import { Head, Link, router, useForm } from '@inertiajs/react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import type { FormEvent } from 'react';

import { Facts } from '@/components/admin/facts';
import { PageHeader } from '@/components/admin/page-header';
import { ReasonDialog } from '@/components/admin/reason-dialog';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { cn, formatDate } from '@/lib/utils';
import type { Fact } from '@/types/admin';

interface Change {
    id: number;
    field: string;
    old: string | null;
    new: string | null;
    significant: boolean;
    acknowledged: boolean;
    detectedAt: string | null;
}

type Subject =
    | {
          type: 'rera_registration';
          id: number;
          registrationNumber: string;
          sourceUrl: string;
          reviewState: string;
          needsOriginalDate: boolean;
          registrationDate: string | null;
          revisedDate: string | null;
          facts: Fact[];
          project: { id: number; name: string; publishState: string } | null;
          entity: { id: number; legalName: string; brand: string | null } | null;
          changes: Change[];
          counts: Record<string, number>;
      }
    | {
          type: 'developer_entity';
          id: number;
          legalName: string;
          facts: Fact[];
          brand: { id: number; brandName: string } | null;
          suggestedBrandName: string;
          suggestions: { id: number; brandName: string; score: number; reasons: string[] }[];
          developers: { id: number; brandName: string }[];
          promoters: { name: string; ref: string }[];
          projects: { id: number; name: string }[];
          people: { name: string; role: string }[];
      }
    | { type: 'project'; id: number; name: string }
    | null;

interface Props {
    item: {
        id: number;
        queue: string;
        queueLabel: string;
        title: string;
        priority: number;
        status: string;
        isOpen: boolean;
        assignee: { id: number; name: string } | null;
        closedBy: string | null;
        closedAt: string | null;
        decisionReason: string | null;
        meta: { notes?: string[]; fields?: string[]; unmapped_amenities?: string[] } & Record<string, unknown>;
        createdAt: string | null;
    };
    subject: Subject;
    history: { id: number; action: string; comment: string | null; actor: string | null; at: string | null }[];
    staff: { id: number; name: string }[];
    blockedReason: string | null;
}

const fieldLabel = (f: string) => f.replace(/_/g, ' ');

export default function ReviewShow({ item, subject, history, staff, blockedReason }: Props) {
    const approve = useForm({ comment: '' });
    const comment = useForm({ comment: '' });

    const needsMapping = subject?.type === 'developer_entity' && !subject.brand;

    return (
        <AdminLayout title="Review">
            <Head title={`Review · ${item.title}`} />
            <PageHeader
                title={item.title}
                description={
                    <span className="flex flex-wrap items-center gap-2">
                        <Link href={route('admin.review.index', { queue: item.queue })} className="text-brand-500 hover:underline">
                            {item.queueLabel}
                        </Link>
                        · P{item.priority} · opened {formatDate(item.createdAt)} <StatusPill status={item.status} />
                    </span>
                }
            />

            {item.meta.notes && item.meta.notes.length > 0 && (
                <div className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                    {item.meta.notes.map((n) => (
                        <p key={n}>{n}</p>
                    ))}
                </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
                {/* Left: the record under review */}
                <div className="min-w-0 space-y-6">
                    {subject?.type === 'rera_registration' && <RegistrationPanel subject={subject} />}
                    {subject?.type === 'developer_entity' && <EntityPanel subject={subject} canMap={item.isOpen || !subject.brand} />}
                    {subject?.type === 'project' && (
                        <Card>
                            <CardContent>
                                <Link href={route('admin.projects.edit', subject.id)} className="text-brand-500 hover:underline">
                                    Open {subject.name} in the project editor
                                </Link>
                                {item.meta.unmapped_amenities && (
                                    <p className="mt-2 text-sm">Amenities on the portal we couldn't map: {item.meta.unmapped_amenities.join(', ')}</p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right: decision + history */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Decision</CardTitle>
                            {!item.isOpen && (
                                <CardDescription>
                                    Closed by {item.closedBy ?? '—'} on {formatDate(item.closedAt)}
                                    {item.decisionReason && <span className="mt-1 block">“{item.decisionReason}”</span>}
                                </CardDescription>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {item.isOpen ? (
                                <>
                                    <Field id="assignee" label="Assigned to">
                                        <Select
                                            id="assignee"
                                            value={item.assignee?.id ?? ''}
                                            onChange={(e) =>
                                                router.post(
                                                    route('admin.review.assign', item.id),
                                                    { user_id: e.target.value || null },
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            <option value="">Unassigned</option>
                                            {staff.map((s) => (
                                                <option key={s.id} value={s.id}>
                                                    {s.name}
                                                </option>
                                            ))}
                                        </Select>
                                    </Field>

                                    {blockedReason && (
                                        <p className="flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
                                            <ShieldAlert className="size-4 shrink-0" aria-hidden /> {blockedReason}
                                        </p>
                                    )}
                                    {needsMapping && (
                                        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                                            Link the entity to a brand (left) — that closes this item.
                                        </p>
                                    )}

                                    <form
                                        onSubmit={(e: FormEvent) => {
                                            e.preventDefault();
                                            approve.post(route('admin.review.approve', item.id));
                                        }}
                                        className="space-y-2"
                                    >
                                        <Textarea
                                            placeholder="Optional note for the record"
                                            value={approve.data.comment}
                                            onChange={(e) => approve.setData('comment', e.target.value)}
                                            className="min-h-16"
                                        />
                                        {Object.values(approve.errors).map((err) => (
                                            <p key={err} className="text-xs text-red-600">
                                                {err}
                                            </p>
                                        ))}
                                        <Button type="submit" className="w-full" disabled={approve.processing || !!blockedReason || needsMapping}>
                                            Approve
                                        </Button>
                                    </form>
                                    <div className="grid grid-cols-2 gap-2">
                                        <ReasonDialog
                                            url={route('admin.review.request-info', item.id)}
                                            title="Ask for more information"
                                            trigger="Needs info"
                                            submitLabel="Mark as needs info"
                                        />
                                        <ReasonDialog
                                            url={route('admin.review.reject', item.id)}
                                            title="Reject"
                                            description="The reason is kept with the record and shown to other reviewers."
                                            trigger="Reject"
                                            submitLabel="Reject"
                                            variant="danger"
                                        />
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-ink-400">This item is closed.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>History</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={(e: FormEvent) => {
                                    e.preventDefault();
                                    comment.post(route('admin.review.comment', item.id), { preserveScroll: true, onSuccess: () => comment.reset() });
                                }}
                                className="flex gap-2"
                            >
                                <Input
                                    placeholder="Add a comment"
                                    value={comment.data.comment}
                                    onChange={(e) => comment.setData('comment', e.target.value)}
                                    aria-label="Comment"
                                />
                                <Button type="submit" variant="secondary" disabled={comment.processing || !comment.data.comment.trim()}>
                                    Add
                                </Button>
                            </form>
                            <ol className="space-y-3 text-sm">
                                {history.length === 0 && <li className="text-ink-400">No activity yet.</li>}
                                {history.map((h) => (
                                    <li key={h.id} className="border-l-2 border-line pl-3">
                                        <p className="text-ink-900">
                                            <span className="font-medium">{h.actor ?? 'System'}</span> · {h.action.replace(/_/g, ' ')}
                                        </p>
                                        {h.comment && <p className="text-ink-600">{h.comment}</p>}
                                        <p className="text-xs text-ink-400">{formatDate(h.at)}</p>
                                    </li>
                                ))}
                            </ol>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}

function RegistrationPanel({ subject }: { subject: Extract<NonNullable<Subject>, { type: 'rera_registration' }> }) {
    const pending = subject.changes.filter((c) => !c.acknowledged);

    return (
        <>
            {pending.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Changes on the RERA portal</CardTitle>
                        <CardDescription>
                            Approving accepts these values and updates the project status. The original completion date is never changed.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs uppercase text-ink-400">
                                    <tr>
                                        <th className="py-2 pr-4">Field</th>
                                        <th className="py-2 pr-4">Before</th>
                                        <th className="py-2">After</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {pending.map((c) => (
                                        <tr key={c.id} className={cn(c.significant && 'bg-amber-50/60')}>
                                            <td className="py-2 pr-4 font-medium capitalize text-ink-900">
                                                {fieldLabel(c.field)}
                                                {c.significant && <span className="ml-2 text-xs font-semibold text-amber-700">significant</span>}
                                            </td>
                                            <td className="py-2 pr-4 text-red-700 line-through decoration-red-300">{c.old ?? '—'}</td>
                                            <td className="py-2 text-emerald-800">{c.new ?? '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {subject.needsOriginalDate && <OriginalDateForm subject={subject} />}

            <Card>
                <CardHeader>
                    <CardTitle className="flex flex-wrap items-center gap-2">
                        RERA registration <StatusPill status={subject.reviewState} />
                    </CardTitle>
                    <CardDescription>
                        <a
                            href={subject.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-500 hover:underline"
                        >
                            Check against the official GujRERA page <ExternalLink className="size-3" />
                        </a>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Facts facts={subject.facts} />
                    <p className="mt-4 text-xs text-ink-400">
                        {subject.counts.blocks} blocks · {subject.counts.approvals} approvals on record · {subject.counts.quarterlyReports} quarterly
                        reports · {subject.counts.complaints} complaints (need neutral summaries before publishing)
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-ink-400">Draft project</p>
                        {subject.project ? (
                            <Link href={route('admin.projects.edit', subject.project.id)} className="text-brand-500 hover:underline">
                                {subject.project.name}
                            </Link>
                        ) : (
                            <p className="text-sm">Not created (city not set up)</p>
                        )}
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-ink-400">Legal entity → brand</p>
                        {subject.entity ? (
                            <p className="text-sm text-ink-900">
                                {subject.entity.legalName} → {subject.entity.brand ?? <span className="text-amber-700">not mapped yet</span>}
                            </p>
                        ) : (
                            <p className="text-sm">—</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </>
    );
}

function OriginalDateForm({ subject }: { subject: Extract<NonNullable<Subject>, { type: 'rera_registration' }> }) {
    const form = useForm({ original_completion_date: '', evidence: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.registrations.original-completion', subject.id), { preserveScroll: true });
    };

    return (
        <Card className="border-amber-200">
            <CardHeader>
                <CardTitle>Original completion date</CardTitle>
                <CardDescription>
                    The portal only shows the extended date{subject.revisedDate ? ` (${subject.revisedDate})` : ''}. Enter the completion date from
                    the first RERA certificate — it can't be changed later.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[200px_1fr_auto] sm:items-end">
                    <Field id="original_completion_date" label="Original completion" error={form.errors.original_completion_date}>
                        <Input
                            id="original_completion_date"
                            type="date"
                            min={subject.registrationDate ?? undefined}
                            max={subject.revisedDate ?? undefined}
                            value={form.data.original_completion_date}
                            onChange={(e) => form.setData('original_completion_date', e.target.value)}
                        />
                    </Field>
                    <Field id="evidence" label="Evidence" error={form.errors.evidence}>
                        <Input
                            id="evidence"
                            placeholder="e.g. GujRERA certificate dated 19 Jul 2019"
                            value={form.data.evidence}
                            onChange={(e) => form.setData('evidence', e.target.value)}
                        />
                    </Field>
                    <Button type="submit" disabled={form.processing || !form.data.original_completion_date || form.data.evidence.trim().length < 5}>
                        Save
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

function EntityPanel({ subject, canMap }: { subject: Extract<NonNullable<Subject>, { type: 'developer_entity' }>; canMap: boolean }) {
    const form = useForm<{ developer_id: string; new_brand_name: string }>({
        developer_id: subject.suggestions[0] ? String(subject.suggestions[0].id) : '',
        new_brand_name: subject.suggestions.length === 0 ? subject.suggestedBrandName : '',
    });
    const creating = form.data.developer_id === '';

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => (creating ? { new_brand_name: d.new_brand_name } : { developer_id: d.developer_id }));
        form.post(route('admin.entities.brand', subject.id), { preserveScroll: true });
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>{subject.legalName}</CardTitle>
                    <CardDescription>
                        Legal entity imported from RERA. Buyers see the brand; track record rolls up across all of a brand's entities.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                    <Facts facts={subject.facts} />
                    <div className="grid gap-4 text-sm sm:grid-cols-3">
                        <div>
                            <p className="text-xs uppercase tracking-wide text-ink-400">RERA promoter</p>
                            {subject.promoters.map((p) => (
                                <p key={p.ref}>
                                    {p.name} <span className="text-ink-400">#{p.ref}</span>
                                </p>
                            ))}
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-ink-400">Projects</p>
                            {subject.projects.length ? subject.projects.map((p) => <p key={p.id}>{p.name}</p>) : <p className="text-ink-400">—</p>}
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-wide text-ink-400">People</p>
                            {subject.people.map((p) => (
                                <p key={p.name + p.role}>
                                    {p.name} <span className="text-ink-400">· {p.role}</span>
                                </p>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Developer brand</CardTitle>
                    <CardDescription>
                        {subject.brand ? (
                            <>
                                Currently linked to <strong>{subject.brand.brandName}</strong>. Choose another brand to move it.
                            </>
                        ) : (
                            'Pick the brand buyers know this company as, or create a new one.'
                        )}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {canMap && (
                        <form onSubmit={submit} className="space-y-4">
                            {subject.suggestions.length > 0 && (
                                <div className="text-sm text-ink-600">
                                    <p>Possible brands:</p>
                                    <ul className="mt-1 space-y-1">
                                        {subject.suggestions.map((s) => (
                                            <li key={s.id}>
                                                <strong className="text-ink-900">{s.brandName}</strong> ({Math.round(s.score * 100)}%)
                                                <span className="text-ink-400"> — {s.reasons.join(' · ')}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <Field id="developer_id" label="Brand" error={form.errors.developer_id}>
                                <Select
                                    id="developer_id"
                                    value={form.data.developer_id}
                                    onChange={(e) => form.setData('developer_id', e.target.value)}
                                >
                                    <option value="">+ Create a new brand</option>
                                    {subject.developers.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.brandName}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            {creating && (
                                <Field
                                    id="new_brand_name"
                                    label="New brand name"
                                    error={form.errors.new_brand_name}
                                    hint="As buyers know it, e.g. “Shivalik Group”."
                                >
                                    <Input
                                        id="new_brand_name"
                                        value={form.data.new_brand_name}
                                        onChange={(e) => form.setData('new_brand_name', e.target.value)}
                                    />
                                </Field>
                            )}
                            <Button type="submit" disabled={form.processing || (creating && form.data.new_brand_name.trim().length < 2)}>
                                {creating ? 'Create brand and link' : 'Link to brand'}
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
