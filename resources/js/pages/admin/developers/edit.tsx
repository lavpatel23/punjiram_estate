import { Head, Link, router, useForm } from '@inertiajs/react';
import { Building2, Star, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Blockers } from '@/components/admin/blockers';
import { BrandingTab } from '@/components/admin/developer/branding';
import { ContactsTab } from '@/components/admin/developer/contacts';
import { PeopleTab } from '@/components/admin/developer/people';
import type { Award, Contact, DeveloperImage, DeveloperOptions, DeveloperPerson, Membership } from '@/components/admin/developer/types';
import { PageHeader } from '@/components/admin/page-header';
import { Tabs } from '@/components/admin/tabs';
import { StatTile } from '@/components/shared/stat-tile';
import { StatusPill } from '@/components/shared/status-pill';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { VerificationStatus } from '@/types';

interface DeveloperForm {
    brand_name: string;
    slug: string;
    short_description: string | null;
    about: string | null;
    founded_year: number | null;
    hq_city_id: number | null;
    website: string | null;
    market_tier: string | null;
}

interface Check {
    type: string;
    label: string;
    status: string;
    notes: string | null;
    sourceUrl: string | null;
    validUntil: string | null;
    checkedBy: string | null;
    checkedAt: string | null;
}

interface Props {
    activity: { id: number; at: string | null; actor: string; action: string; subject: string | null; fields: string[] }[];
    developer: DeveloperForm & { id: number; publishState: string; isFeatured: boolean; publishedAt: string | null };
    cities: { id: number; name: string }[];
    entities: { id: number; legalName: string; kind: string; identifier: string | null; verificationStatus: VerificationStatus }[];
    people: DeveloperPerson[];
    images: { logo: DeveloperImage | null; cover: DeveloperImage | null; gallery: DeveloperImage[] };
    contacts: Contact[];
    memberships: Membership[];
    awards: Award[];
    options: DeveloperOptions;
    checks: Check[];
    projects: { id: number; name: string; status: string; publishState: string }[];
    stats: Record<string, number | string | null> | null;
    blockers: string[];
    can: { manage: boolean; publish: boolean; verify: boolean };
}

type Tab = 'profile' | 'branding' | 'people' | 'contacts' | 'entities' | 'verification' | 'projects' | 'activity';

export default function DeveloperEdit(props: Props) {
    const { developer, can, blockers } = props;
    const [tab, setTab] = useState<Tab>('profile');
    const published = developer.publishState === 'published';

    return (
        <AdminLayout title={developer.brand_name}>
            <Head title={developer.brand_name} />
            <PageHeader
                title={developer.brand_name}
                media={
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface text-brand-500">
                        {props.images.logo ? (
                            <img src={props.images.logo.url} alt="" className="size-full object-contain p-1" />
                        ) : (
                            <Building2 className="size-6" />
                        )}
                    </span>
                }
                description={
                    <span className="flex flex-wrap items-center gap-2">
                        <Link href={route('admin.developers.index')} className="text-brand-500 hover:underline">
                            Developers
                        </Link>
                        <StatusPill status={developer.publishState} />
                        {developer.publishedAt && <span>published {formatDate(developer.publishedAt)}</span>}
                    </span>
                }
                actions={
                    (can.publish || can.manage) && (
                        <>
                            {can.manage && !published && (
                                <Button
                                    variant="ghost"
                                    className="text-red-700"
                                    onClick={() =>
                                        confirm(
                                            `Delete ${developer.brand_name}? Its legal entities and projects stay and go back to the review queue.`,
                                        ) && router.delete(route('admin.developers.destroy', developer.id))
                                    }
                                >
                                    <Trash2 /> Delete
                                </Button>
                            )}
                            {can.publish && (
                                <Button
                                    variant="ghost"
                                    onClick={() => router.post(route('admin.developers.feature', developer.id), {}, { preserveScroll: true })}
                                >
                                    <Star className={cn(developer.isFeatured && 'fill-accent-500 text-accent-500')} />{' '}
                                    {developer.isFeatured ? 'Featured' : 'Feature'}
                                </Button>
                            )}
                            {can.publish &&
                                (published ? (
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            confirm('Hide this developer and all its projects from the site?') &&
                                            router.post(route('admin.developers.unpublish', developer.id))
                                        }
                                    >
                                        Unpublish
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => router.post(route('admin.developers.publish', developer.id), {}, { preserveScroll: true })}
                                        disabled={blockers.length > 0}
                                    >
                                        Publish
                                    </Button>
                                ))}
                        </>
                    )
                }
            />

            {!published && (
                <div className="mb-6">
                    <Blockers blockers={blockers} />
                </div>
            )}

            {props.stats && (
                <div className="mb-6 grid gap-3 sm:grid-cols-4">
                    <StatTile label="Published projects" value={props.stats.total_projects ?? 0} />
                    <StatTile label="Completed on time" value={`${props.stats.completed_on_time ?? 0} / ${props.stats.completed ?? 0}`} />
                    <StatTile label="Ever extended" value={props.stats.projects_ever_extended ?? 0} />
                    <StatTile
                        label="Currently delayed"
                        value={props.stats.currently_delayed ?? 0}
                        hint={`Computed ${formatDate(String(props.stats.computed_at ?? ''))}`}
                    />
                </div>
            )}

            <Tabs<Tab>
                value={tab}
                onChange={setTab}
                tabs={[
                    { key: 'profile', label: 'Profile' },
                    {
                        key: 'branding',
                        label: 'Logo & images',
                        count: props.images.gallery.length + (props.images.logo ? 1 : 0) + (props.images.cover ? 1 : 0),
                    },
                    { key: 'people', label: 'People', count: props.people.length },
                    { key: 'contacts', label: 'Contacts & awards', count: props.contacts.length + props.memberships.length + props.awards.length },
                    { key: 'entities', label: 'Legal entities', count: props.entities.length },
                    { key: 'verification', label: 'Verification', count: props.checks.filter((c) => c.status === 'verified').length },
                    { key: 'projects', label: 'Projects', count: props.projects.length },
                    { key: 'activity', label: 'Activity', count: props.activity.length },
                ]}
            />

            {tab === 'profile' && <ProfileForm {...props} />}
            {tab === 'entities' && <EntitiesTab {...props} />}
            {tab === 'branding' && (
                <BrandingTab developerId={developer.id} images={props.images} imageSources={props.options.imageSources} canManage={can.manage} />
            )}
            {tab === 'people' && (
                <PeopleTab
                    developerId={developer.id}
                    people={props.people}
                    entities={props.entities}
                    options={props.options}
                    canManage={can.manage}
                />
            )}
            {tab === 'contacts' && (
                <ContactsTab
                    developerId={developer.id}
                    contacts={props.contacts}
                    memberships={props.memberships}
                    awards={props.awards}
                    contactTypes={props.options.contactTypes}
                    projects={props.projects}
                    canManage={can.manage}
                />
            )}
            {tab === 'verification' && <VerificationTab {...props} />}
            {tab === 'projects' && <ProjectsTab {...props} />}
            {tab === 'activity' && <ActivityTab activity={props.activity} />}
        </AdminLayout>
    );
}

function ProfileForm({ developer, cities, can }: Props) {
    const form = useForm<DeveloperForm>({
        brand_name: developer.brand_name,
        slug: developer.slug,
        short_description: developer.short_description ?? '',
        about: developer.about ?? '',
        founded_year: developer.founded_year,
        hq_city_id: developer.hq_city_id,
        website: developer.website ?? '',
        market_tier: developer.market_tier ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(route('admin.developers.update', developer.id), { preserveScroll: true });
    };

    return (
        <Card>
            <CardContent>
                <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                    <Field id="brand_name" label="Brand name" error={form.errors.brand_name}>
                        <Input
                            id="brand_name"
                            value={form.data.brand_name}
                            onChange={(e) => form.setData('brand_name', e.target.value)}
                            disabled={!can.manage}
                        />
                    </Field>
                    <Field id="slug" label="URL slug" error={form.errors.slug} hint={`/developers/${form.data.slug}`}>
                        <Input id="slug" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} disabled={!can.manage} />
                    </Field>
                    <div className="md:col-span-2">
                        <Field
                            id="short_description"
                            label="Short description"
                            error={form.errors.short_description}
                            hint="One factual sentence shown on cards (max 300 characters)."
                        >
                            <Input
                                id="short_description"
                                maxLength={300}
                                value={form.data.short_description ?? ''}
                                onChange={(e) => form.setData('short_description', e.target.value)}
                                disabled={!can.manage}
                            />
                        </Field>
                    </div>
                    <div className="md:col-span-2">
                        <Field id="about" label="About" error={form.errors.about} hint="Neutral and factual — no marketing superlatives.">
                            <Textarea
                                id="about"
                                rows={6}
                                value={form.data.about ?? ''}
                                onChange={(e) => form.setData('about', e.target.value)}
                                disabled={!can.manage}
                            />
                        </Field>
                    </div>
                    <Field id="founded_year" label="Founded (year)" error={form.errors.founded_year}>
                        <Input
                            id="founded_year"
                            type="number"
                            value={form.data.founded_year ?? ''}
                            onChange={(e) => form.setData('founded_year', e.target.value ? Number(e.target.value) : null)}
                            disabled={!can.manage}
                        />
                    </Field>
                    <Field id="hq_city_id" label="Headquarters" error={form.errors.hq_city_id}>
                        <Select
                            id="hq_city_id"
                            value={form.data.hq_city_id ?? ''}
                            onChange={(e) => form.setData('hq_city_id', e.target.value ? Number(e.target.value) : null)}
                            disabled={!can.manage}
                        >
                            <option value="">—</option>
                            {cities.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="website" label="Website" error={form.errors.website}>
                        <Input
                            id="website"
                            type="url"
                            placeholder="https://"
                            value={form.data.website ?? ''}
                            onChange={(e) => form.setData('website', e.target.value)}
                            disabled={!can.manage}
                        />
                    </Field>
                    <Field id="market_tier" label="Market presence" error={form.errors.market_tier}>
                        <Select
                            id="market_tier"
                            value={form.data.market_tier ?? ''}
                            onChange={(e) => form.setData('market_tier', e.target.value)}
                            disabled={!can.manage}
                        >
                            <option value="">—</option>
                            <option value="national">National</option>
                            <option value="tier1_city">Tier-1 cities</option>
                            <option value="regional">Regional</option>
                            <option value="local">Local</option>
                        </Select>
                    </Field>
                    {can.manage && (
                        <div className="md:col-span-2">
                            <Button type="submit" disabled={form.processing || !form.isDirty}>
                                Save profile
                            </Button>
                        </div>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}

function EntitiesTab({ entities }: Props) {
    return (
        <Card className="divide-y divide-line">
            {entities.length === 0 && (
                <p className="p-5 text-sm text-ink-400">No legal entities linked yet. Link them from the review queue (Entity → brand).</p>
            )}
            {entities.map((e) => (
                <div key={e.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-medium text-ink-900">{e.legalName}</p>
                        <p className="text-xs text-ink-400">
                            {e.kind}
                            {e.identifier && ` · ${e.identifier}`}
                        </p>
                    </div>
                    <VerificationBadge status={e.verificationStatus} />
                </div>
            ))}
        </Card>
    );
}

function VerificationTab({ developer, checks, can }: Props) {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            {checks.map((c) => (
                <CheckCard key={c.type} developerId={developer.id} check={c} canVerify={can.verify} />
            ))}
        </div>
    );
}

function CheckCard({ developerId, check, canVerify }: { developerId: number; check: Check; canVerify: boolean }) {
    const form = useForm({ status: check.status, notes: check.notes ?? '', source_url: check.sourceUrl ?? '', valid_until: check.validUntil ?? '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.developers.checks.update', [developerId, check.type]), { preserveScroll: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                    {check.label} <StatusPill status={check.status} />
                </CardTitle>
                <CardDescription>
                    {check.checkedAt ? `Checked by ${check.checkedBy ?? '—'} on ${formatDate(check.checkedAt)}` : 'Not checked yet'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-3">
                    <Select
                        value={form.data.status}
                        onChange={(e) => form.setData('status', e.target.value)}
                        disabled={!canVerify}
                        aria-label="Status"
                    >
                        {['pending', 'verified', 'partially_verified', 'failed', 'not_applicable', 'expired'].map((s) => (
                            <option key={s} value={s}>
                                {s.replace(/_/g, ' ')}
                            </option>
                        ))}
                    </Select>
                    <Field id={`notes-${check.type}`} label="Evidence / notes" error={form.errors.notes}>
                        <Textarea
                            id={`notes-${check.type}`}
                            className="min-h-16"
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            disabled={!canVerify}
                        />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field id={`source-${check.type}`} label="Source link" error={form.errors.source_url}>
                            <Input
                                id={`source-${check.type}`}
                                type="url"
                                value={form.data.source_url}
                                onChange={(e) => form.setData('source_url', e.target.value)}
                                disabled={!canVerify}
                            />
                        </Field>
                        <Field id={`until-${check.type}`} label="Re-check by" error={form.errors.valid_until}>
                            <Input
                                id={`until-${check.type}`}
                                type="date"
                                value={form.data.valid_until}
                                onChange={(e) => form.setData('valid_until', e.target.value)}
                                disabled={!canVerify}
                            />
                        </Field>
                    </div>
                    {canVerify && (
                        <Button type="submit" size="sm" disabled={form.processing || !form.isDirty}>
                            Save check
                        </Button>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}

function ProjectsTab({ projects }: Props) {
    return (
        <Card className="divide-y divide-line">
            {projects.length === 0 && <p className="p-5 text-sm text-ink-400">No projects linked to this brand yet.</p>}
            {projects.map((p) => (
                <Link key={p.id} href={route('admin.projects.edit', p.id)} className="flex items-center justify-between p-4 hover:bg-canvas">
                    <span className="font-medium text-ink-900">{p.name}</span>
                    <span className="flex gap-2">
                        <StatusPill status={p.status} />
                        <StatusPill status={p.publishState} />
                    </span>
                </Link>
            ))}
        </Card>
    );
}

/** Who did what to this brand, its entities, its people and its checks. */
function ActivityTab({ activity }: { activity: Props['activity'] }) {
    if (activity.length === 0) {
        return <Card className="p-6 text-sm text-ink-600">Nothing has been recorded against this developer yet.</Card>;
    }

    return (
        <Card className="divide-y divide-line">
            {activity.map((a) => (
                <div key={a.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-4">
                    <p className="w-44 shrink-0 text-xs text-ink-400">{formatDateTime(a.at)}</p>
                    <p className="min-w-0 flex-1 text-sm text-ink-900">
                        <span className="font-medium">{a.actor}</span> {a.action.replace(/_/g, ' ')}
                        {a.subject && <span className="text-ink-600"> a {a.subject}</span>}
                        {a.fields.length > 0 && <span className="block text-xs text-ink-400">{a.fields.join(', ')}</span>}
                    </p>
                </div>
            ))}
        </Card>
    );
}
