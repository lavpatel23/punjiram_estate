import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, DatabaseZap, ExternalLink, Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { cn, formatDate } from '@/lib/utils';

type Lookup =
    | { state: 'imported'; registrationNumber: string; projectId: number; projectName: string; publishState: string }
    | {
          state: 'staged';
          id: number;
          registrationNumber: string | null;
          projectName: string | null;
          promoter: string | null;
          district: string | null;
          type: string | null;
          status: string | null;
          units: number | null;
          sourceUrl: string | null;
          importedAt: string | null;
          importError: string | null;
      }
    | { state: 'unknown'; registrationNumber: string }
    | null;

interface Props {
    city: number;
    cities: { id: number; name: string }[];
    localities: { id: number; name: string }[];
    developers: { value: string; label: string }[];
    types: string[];
    statuses: string[];
    lookup: Lookup;
    addedToday: { id: number; name: string; at: string | null }[];
}

const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const STEPS = ['RERA number', 'Project', 'Where', 'Size'] as const;

/** Which step a field lives on, so a rejected save lands back where the problem is. */
const FIELD_STEP: Record<string, number> = {
    name: 1,
    developer_id: 1,
    new_developer: 1,
    project_type: 1,
    status: 1,
    city_id: 2,
    locality_id: 2,
    address_line: 2,
    pincode: 2,
    total_units: 3,
    total_towers: 3,
};

export default function NewProject({ city, cities, localities, developers, types, statuses, lookup, addedToday }: Props) {
    const { errors } = usePage().props;
    const [step, setStep] = useState(0);
    const [rera, setRera] = useState('');
    const [addingDeveloper, setAddingDeveloper] = useState(false);
    const lastLookup = useRef('');

    const problems = Object.entries(errors).filter(([, message]) => !!message);

    const form = useForm({
        name: '',
        developer_id: '',
        new_developer: '',
        project_type: types[0] ?? 'residential',
        status: 'upcoming',
        city_id: city,
        locality_id: '',
        address_line: '',
        pincode: '',
        total_units: '',
        total_towers: '',
        registration_number: '',
        again: false as boolean,
    });

    // The RERA box searches as you type: we would rather import than retype.
    useEffect(() => {
        if (rera.trim() === lastLookup.current) return;
        const timer = setTimeout(() => {
            lastLookup.current = rera.trim();
            router.reload({ only: ['lookup'], data: { rera: rera.trim() || undefined } });
        }, 350);
        return () => clearTimeout(timer);
    }, [rera]);

    // Localities belong to a city, so the list follows the one chosen on step 3.
    const chooseCity = (id: number) => {
        form.setData((d) => ({ ...d, city_id: id, locality_id: '' }));
        router.reload({ only: ['localities'], data: { city: id } });
    };

    const submit = (again: boolean) => (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, again, registration_number: rera.trim() }));
        form.post(route('admin.projects.store'), {
            // A rejected save lands back on the step that holds the problem, not on a silent step 4.
            onError: (failed) => {
                const first = Object.keys(failed)
                    .map((field) => FIELD_STEP[field])
                    .filter((n) => n !== undefined)
                    .sort()[0];
                if (first !== undefined) setStep(first);
            },
        });
    };

    const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
    const back = () => setStep((s) => Math.max(0, s - 1));
    const canContinue = step === 0 || (step === 1 ? form.data.name.trim().length > 1 : true);

    return (
        <AdminLayout title="Add a project">
            <Head title="Add a project" />
            <PageHeader
                title="Add a project"
                description="Start with the RERA number — if GujRERA has it we import the record instead of typing it again."
                actions={
                    <Button variant="ghost" asChild>
                        <Link href={route('admin.data-entry.index')}>Data entry desk</Link>
                    </Button>
                }
            />

            <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
                <div className="min-w-0">
                    <ol className="mb-5 flex flex-wrap gap-1.5" aria-label="Steps">
                        {STEPS.map((s, i) => (
                            <li key={s}>
                                <button
                                    type="button"
                                    onClick={() => i <= step && setStep(i)}
                                    aria-current={i === step ? 'step' : undefined}
                                    disabled={i > step}
                                    className={cn(
                                        'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors',
                                        i === step ? 'bg-brand-700 text-canvas' : i < step ? 'bg-brand-50 text-brand-700' : 'text-ink-400',
                                    )}
                                >
                                    <span className="grid size-5 place-items-center rounded-full bg-black/10 text-[11px]">
                                        {i < step ? <Check className="size-3" aria-hidden /> : i + 1}
                                    </span>
                                    {s}
                                </button>
                            </li>
                        ))}
                    </ol>

                    <Card className="p-5 sm:p-6">
                        {step === 0 && (
                            <div className="space-y-4">
                                <Field
                                    id="rera"
                                    label="RERA registration number or GujRERA link"
                                    hint="Paste either. We check what we have already imported, then the scraped GujRERA rows."
                                >
                                    <div className="relative">
                                        <Search
                                            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400"
                                            aria-hidden
                                        />
                                        <Input
                                            id="rera"
                                            autoFocus
                                            value={rera}
                                            onChange={(e) => setRera(e.target.value)}
                                            placeholder="PR/GJ/AHMEDABAD/… or https://gujrera.gujarat.gov.in/…"
                                            className="pl-10"
                                        />
                                    </div>
                                </Field>

                                <LookupResult lookup={lookup} />

                                <div className="flex flex-wrap justify-end gap-2">
                                    <Button type="button" variant="ghost" onClick={next}>
                                        No RERA number yet — type it in
                                    </Button>
                                    {lookup?.state !== 'imported' && (
                                        <Button type="button" onClick={next}>
                                            Continue <ArrowRight />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}

                        {step === 1 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <Field id="name" label="Project name" error={errors.name}>
                                        <Input
                                            id="name"
                                            autoFocus
                                            value={form.data.name}
                                            onChange={(e) => form.setData('name', e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), next())}
                                            required
                                        />
                                    </Field>
                                </div>
                                <div className="sm:col-span-2">
                                    <Field
                                        id="developer_id"
                                        label="Developer brand"
                                        error={errors.developer_id ?? errors.new_developer}
                                        hint="Not listed yet? Add the brand here — a reviewer maps it to the RERA promoter later."
                                    >
                                        {addingDeveloper ? (
                                            <div className="flex gap-2">
                                                <Input
                                                    id="new_developer"
                                                    autoFocus
                                                    value={form.data.new_developer}
                                                    onChange={(e) => form.setData('new_developer', e.target.value)}
                                                    placeholder="New brand name"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setAddingDeveloper(false);
                                                        form.setData('new_developer', '');
                                                    }}
                                                >
                                                    Pick existing
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <Select
                                                    id="developer_id"
                                                    value={form.data.developer_id}
                                                    onChange={(e) => form.setData('developer_id', e.target.value)}
                                                >
                                                    <option value="">— Not known yet —</option>
                                                    {developers.map((d) => (
                                                        <option key={d.value} value={d.value}>
                                                            {d.label}
                                                        </option>
                                                    ))}
                                                </Select>
                                                <Button type="button" variant="secondary" onClick={() => setAddingDeveloper(true)}>
                                                    <Plus /> New
                                                </Button>
                                            </div>
                                        )}
                                    </Field>
                                </div>
                                <Field id="project_type" label="Property type" error={errors.project_type}>
                                    <Select
                                        id="project_type"
                                        value={form.data.project_type}
                                        onChange={(e) => form.setData('project_type', e.target.value)}
                                    >
                                        {types.map((t) => (
                                            <option key={t} value={t}>
                                                {label(t)}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field id="status" label="Construction status" error={errors.status}>
                                    <Select id="status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                        {statuses.map((s) => (
                                            <option key={s} value={s}>
                                                {label(s)}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field id="city_id" label="City" error={errors.city_id}>
                                    <Select id="city_id" autoFocus value={form.data.city_id} onChange={(e) => chooseCity(Number(e.target.value))}>
                                        {cities.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field id="locality_id" label="Area" error={errors.locality_id}>
                                    <Select
                                        id="locality_id"
                                        value={form.data.locality_id}
                                        onChange={(e) => form.setData('locality_id', e.target.value)}
                                    >
                                        <option value="">— Not known yet —</option>
                                        {localities.map((l) => (
                                            <option key={l.id} value={l.id}>
                                                {l.name}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                                <div className="sm:col-span-2">
                                    <Field id="address_line" label="Address" error={errors.address_line}>
                                        <Input
                                            id="address_line"
                                            value={form.data.address_line}
                                            onChange={(e) => form.setData('address_line', e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), next())}
                                        />
                                    </Field>
                                </div>
                                <Field id="pincode" label="Pincode" error={errors.pincode}>
                                    <Input
                                        id="pincode"
                                        inputMode="numeric"
                                        value={form.data.pincode}
                                        onChange={(e) => form.setData('pincode', e.target.value)}
                                    />
                                </Field>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field id="total_units" label="Total units" error={errors.total_units}>
                                    <Input
                                        id="total_units"
                                        type="number"
                                        min={0}
                                        autoFocus
                                        value={form.data.total_units}
                                        onChange={(e) => form.setData('total_units', e.target.value)}
                                    />
                                </Field>
                                <Field id="total_towers" label="Towers / blocks" error={errors.total_towers}>
                                    <Input
                                        id="total_towers"
                                        type="number"
                                        min={0}
                                        value={form.data.total_towers}
                                        onChange={(e) => form.setData('total_towers', e.target.value)}
                                    />
                                </Field>
                                <p className="text-sm text-ink-400 sm:col-span-2">
                                    Everything else — pricing, configurations, amenities, images — is on the project editor. The draft is not
                                    published until a reviewer checks it.
                                </p>
                            </div>
                        )}

                        {problems.length > 0 && (
                            <div className="mt-5 rounded-[var(--radius-field)] border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
                                <p className="font-semibold">This could not be saved:</p>
                                <ul className="mt-1 list-disc pl-5">
                                    {problems.map(([field, message]) => (
                                        <li key={field}>{message}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                            <Button type="button" variant="ghost" onClick={back} disabled={step === 0}>
                                <ArrowLeft /> Back
                            </Button>
                            {step < STEPS.length - 1 ? (
                                <Button type="button" onClick={next} disabled={!canContinue}>
                                    Next <ArrowRight />
                                </Button>
                            ) : (
                                <span className="flex flex-wrap gap-2">
                                    <Button type="button" variant="secondary" disabled={form.processing} onClick={submit(true)}>
                                        Save & add another
                                    </Button>
                                    <Button type="button" disabled={form.processing} onClick={submit(false)}>
                                        Save & open editor
                                    </Button>
                                </span>
                            )}
                        </div>
                    </Card>
                </div>

                <aside className="min-w-0">
                    <Card className="p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Added today</p>
                        {addedToday.length === 0 ? (
                            <p className="mt-2 text-sm text-ink-400">Nothing yet today.</p>
                        ) : (
                            <ul className="mt-2 divide-y divide-line text-sm">
                                {addedToday.map((p) => (
                                    <li key={p.id} className="py-2">
                                        <Link href={route('admin.projects.edit', p.id)} className="font-medium text-brand-700 hover:underline">
                                            {p.name}
                                        </Link>
                                        <span className="block text-xs text-ink-400">{formatDate(p.at)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </aside>
            </div>
        </AdminLayout>
    );
}

/** What the RERA box found: already ours, waiting in the scraped rows, or nowhere. */
function LookupResult({ lookup }: { lookup: Lookup }) {
    if (!lookup) {
        return <p className="text-sm text-ink-400">Type at least four characters of the number.</p>;
    }

    if (lookup.state === 'imported') {
        return (
            <Card className="border-brand-500 bg-brand-50 p-4">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink-900">
                    Already on PUNJIRAM <StatusPill status={lookup.publishState} />
                </p>
                <p className="mt-1 text-sm text-ink-600">
                    {lookup.registrationNumber} is {lookup.projectName}. Don't add it twice — open it and fill in what is missing.
                </p>
                <Button className="mt-3" asChild>
                    <Link href={route('admin.projects.edit', lookup.projectId)}>Open {lookup.projectName}</Link>
                </Button>
            </Card>
        );
    }

    if (lookup.state === 'staged') {
        return (
            <Card className="border-brand-500 p-4">
                <p className="flex items-center gap-2 font-semibold text-ink-900">
                    <DatabaseZap className="size-4 text-brand-700" aria-hidden /> Found in our GujRERA data
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-ink-600 sm:grid-cols-3">
                    {[
                        ['Project', lookup.projectName],
                        ['Promoter', lookup.promoter],
                        ['District', lookup.district],
                        ['Type', lookup.type],
                        ['Status', lookup.status],
                        ['Units', lookup.units?.toString()],
                    ].map(([term, value]) => (
                        <div key={term}>
                            <dt className="text-xs text-ink-400">{term}</dt>
                            <dd className="text-ink-900">{value || '—'}</dd>
                        </div>
                    ))}
                </dl>
                {lookup.importError && (
                    <p className="mt-2 flex items-start gap-1.5 text-sm text-amber-800">
                        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> Last import said: {lookup.importError}
                    </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        onClick={() => router.post(route('admin.projects.import'), { staged: lookup.id }, { preserveScroll: true })}
                    >
                        <DatabaseZap /> Import from GujRERA
                    </Button>
                    {lookup.sourceUrl && (
                        <a
                            href={lookup.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                        >
                            Official page <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                    )}
                </div>
            </Card>
        );
    }

    return (
        <Card className="p-4">
            <p className="font-semibold text-ink-900">Not in our GujRERA data</p>
            <p className="mt-1 text-sm text-ink-600">
                We have nothing for “{lookup.registrationNumber}”. Type the project in — the number is kept on the draft so a reviewer can link the
                official record once it is scraped.
            </p>
        </Card>
    );
}
