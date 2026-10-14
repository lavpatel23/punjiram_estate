import { Head, router, useForm } from '@inertiajs/react';
import { MapPin, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { applyFilter, FilterBar } from '@/components/admin/filter-bar';
import { PageHeader } from '@/components/admin/page-header';
import { Tabs } from '@/components/admin/tabs';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

interface City {
    id: number;
    name: string;
    slug: string;
    stateId: number;
    districtId: number | null;
    tier: number | null;
    latitude: string | null;
    longitude: string | null;
    isActive: boolean;
    localities: number;
    projects: number;
}

interface Locality {
    id: number;
    name: string;
    slug: string;
    type: string;
    aliases: string[];
    pincode: string | null;
    latitude: string | null;
    longitude: string | null;
    parentId: number | null;
    parent: string | null;
    isActive: boolean;
    projects: number;
}

interface Option {
    id: number;
    name: string;
}

interface Props {
    cities: City[];
    city: number | null;
    localities: Paginated<Locality> | null;
    unmatched: number;
    parents: Option[];
    states: Option[];
    districts: (Option & { state_id: number })[];
    types: string[];
    filters: { q: string; status: string };
}

type CityForm = {
    name: string;
    slug: string;
    state_id: number | '';
    district_id: number | '';
    tier: number | '';
    latitude: string;
    longitude: string;
    is_active: boolean;
};

type LocalityForm = {
    city_id: number;
    name: string;
    slug: string;
    locality_type: string;
    parent_id: number | '';
    aliases: string[];
    pincode: string;
    latitude: string;
    longitude: string;
    is_active: boolean;
};

const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Payload for a locality row as stored, used by quick actions (activate / deactivate). */
const localityPayload = (l: Locality, cityId: number): LocalityForm => ({
    city_id: cityId,
    name: l.name,
    slug: l.slug,
    locality_type: l.type,
    parent_id: l.parentId ?? '',
    aliases: l.aliases,
    pincode: l.pincode ?? '',
    latitude: l.latitude ?? '',
    longitude: l.longitude ?? '',
    is_active: l.isActive,
});

export default function Localities(props: Props) {
    const { cities, city: cityId, localities, unmatched, filters } = props;
    const city = cities.find((c) => c.id === cityId) ?? null;
    const [cityDialog, setCityDialog] = useState<City | 'new' | null>(null);
    const [localityDialog, setLocalityDialog] = useState<Locality | 'new' | null>(null);
    // Set after a locality is added or its aliases change, so the re-match prompt stands out.
    const [suggestRematch, setSuggestRematch] = useState(false);
    const [rematching, setRematching] = useState(false);

    const params = { city: cityId ?? undefined, status: filters.status || undefined, q: filters.q || undefined };

    const rematch = () => {
        if (!city) return;
        router.post(
            route('admin.cities.rematch', city.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setRematching(true),
                onFinish: () => setRematching(false),
                onSuccess: () => setSuggestRematch(false),
            },
        );
    };

    const toggleLocality = (l: Locality) =>
        city &&
        router.put(route('admin.localities.update', l.id), { ...localityPayload(l, city.id), is_active: !l.isActive }, { preserveScroll: true });

    const deleteLocality = (l: Locality) =>
        confirm(`Delete ${l.name}? This can't be undone.`) && router.delete(route('admin.localities.destroy', l.id), { preserveScroll: true });

    return (
        <AdminLayout title="Cities & localities">
            <Head title="Cities & localities" />
            <PageHeader
                title="Cities & localities"
                description="Where projects are listed. Localities in use can be deactivated but not deleted."
                actions={
                    <>
                        <Button variant="secondary" onClick={() => setCityDialog('new')}>
                            <Plus /> Add city
                        </Button>
                        {city && (
                            <Button onClick={() => setLocalityDialog('new')}>
                                <Plus /> Add locality
                            </Button>
                        )}
                    </>
                }
            />

            {cities.length === 0 ? (
                <EmptyState
                    icon={MapPin}
                    title="No cities yet"
                    description="Add a city first, then its localities."
                    action={<Button onClick={() => setCityDialog('new')}>Add city</Button>}
                />
            ) : (
                <>
                    <Tabs
                        tabs={cities.map((c) => ({ key: String(c.id), label: c.isActive ? c.name : `${c.name} (inactive)`, count: c.localities }))}
                        value={String(cityId ?? '')}
                        onChange={(key) => router.get(route('admin.localities.index'), { city: key }, { preserveScroll: true })}
                    />

                    {city && (
                        <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink-900">
                                    {city.name}
                                    {!city.isActive && <StatusPill status="unpublished" className="normal-case" />}
                                    {city.tier && <span className="text-xs font-normal text-ink-400">Tier {city.tier}</span>}
                                </p>
                                <p className="text-xs text-ink-400">
                                    /{city.slug} · {city.localities} localities · {city.projects} projects
                                </p>
                            </div>
                            <Button variant="secondary" size="sm" onClick={() => setCityDialog(city)}>
                                <Pencil /> Edit city
                            </Button>
                        </Card>
                    )}

                    {city && unmatched > 0 && (
                        <div
                            className={cn(
                                'mb-4 flex flex-col gap-3 rounded-[var(--radius-card)] border p-4 text-sm sm:flex-row sm:items-center',
                                suggestRematch ? 'border-brand-500 bg-brand-50' : 'border-line bg-surface',
                            )}
                        >
                            <p className="flex-1 text-ink-600">
                                <span className="font-semibold text-ink-900">
                                    {unmatched} {unmatched === 1 ? 'project' : 'projects'} in {city.name}
                                </span>{' '}
                                have no locality.
                                {suggestRematch
                                    ? ' Localities changed — re-match to fill them in from their RERA addresses.'
                                    : ' Re-matching compares their RERA address with locality names and aliases. Fields an admin locked are skipped.'}
                            </p>
                            <Button size="sm" variant={suggestRematch ? 'primary' : 'secondary'} onClick={rematch} disabled={rematching}>
                                <RefreshCw className={cn(rematching && 'animate-spin')} /> Re-match projects
                            </Button>
                        </div>
                    )}

                    <FilterBar value={filters.q} params={params} placeholder="Name, alias or pincode">
                        <Select
                            className="sm:w-auto"
                            value={filters.status}
                            onChange={(e) => applyFilter(params, 'status', e.target.value)}
                            aria-label="Status"
                        >
                            <option value="">Active & inactive</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </Select>
                    </FilterBar>

                    {localities && (
                        <>
                            <Card className="divide-y divide-line">
                                {localities.data.length === 0 && <p className="px-4 py-10 text-center text-sm text-ink-400">No localities found.</p>}
                                {localities.data.map((l) => (
                                    <div key={l.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-start">
                                        <div className="min-w-0 flex-1">
                                            <p className="flex flex-wrap items-center gap-2 font-medium text-ink-900">
                                                {l.name}
                                                {!l.isActive && <StatusPill status="unpublished" className="normal-case" />}
                                            </p>
                                            <p className="text-xs text-ink-400">
                                                {label(l.type)}
                                                {l.parent && ` · in ${l.parent}`}
                                                {l.pincode && ` · ${l.pincode}`}
                                            </p>
                                            {l.aliases.length > 0 && (
                                                <ul className="mt-2 flex flex-wrap gap-1" aria-label="Aliases">
                                                    {l.aliases.map((a) => (
                                                        <li key={a} className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-600">
                                                            {a}
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="mr-2 text-sm text-ink-600">
                                                <span className="font-semibold text-ink-900">{l.projects}</span>{' '}
                                                {l.projects === 1 ? 'project' : 'projects'}
                                            </span>
                                            <Button variant="ghost" size="sm" onClick={() => setLocalityDialog(l)}>
                                                <Pencil /> Edit
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => toggleLocality(l)}>
                                                {l.isActive ? 'Deactivate' : 'Activate'}
                                            </Button>
                                            {l.projects === 0 && (
                                                <Button variant="ghost" size="sm" aria-label={`Delete ${l.name}`} onClick={() => deleteLocality(l)}>
                                                    <Trash2 />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </Card>
                            <Pagination page={localities} />
                        </>
                    )}
                </>
            )}

            <CityDialog {...props} key={cityDialog === 'new' ? 'new' : cityDialog?.id} city={cityDialog} onClose={() => setCityDialog(null)} />
            {city && (
                <LocalityDialog
                    {...props}
                    key={localityDialog === 'new' ? 'new' : localityDialog?.id}
                    locality={localityDialog}
                    city={city}
                    onClose={() => setLocalityDialog(null)}
                    onSaved={(aliasesChanged) => aliasesChanged && setSuggestRematch(true)}
                />
            )}
        </AdminLayout>
    );
}

function CityDialog({ city, onClose, states, districts }: Omit<Props, 'city'> & { city: City | 'new' | null; onClose: () => void }) {
    const existing = city && city !== 'new' ? city : null;
    const form = useForm<CityForm>({
        name: existing?.name ?? '',
        slug: existing?.slug ?? '',
        state_id: existing?.stateId ?? states[0]?.id ?? '',
        district_id: existing?.districtId ?? '',
        tier: existing?.tier ?? '',
        latitude: existing?.latitude ?? '',
        longitude: existing?.longitude ?? '',
        is_active: existing?.isActive ?? true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (existing) form.put(route('admin.cities.update', existing.id), options);
        else form.post(route('admin.cities.store'), options);
    };

    const remove = () =>
        existing &&
        confirm(`Delete ${existing.name}? This can't be undone.`) &&
        router.delete(route('admin.cities.destroy', existing.id), { onSuccess: onClose });

    return (
        <Dialog open={city !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={existing ? `Edit ${existing.name}` : 'Add a city'} description="Cities group localities and projects.">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <Field id="city-name" label="Name" error={form.errors.name}>
                        <Input id="city-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="city-slug" label="URL slug" error={form.errors.slug} hint="Leave empty to use the name.">
                        <Input id="city-slug" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} />
                    </Field>
                    <Field id="city-state" label="State" error={form.errors.state_id}>
                        <Select
                            id="city-state"
                            value={form.data.state_id}
                            onChange={(e) => form.setData({ ...form.data, state_id: Number(e.target.value), district_id: '' })}
                        >
                            {states.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="city-district" label="District" error={form.errors.district_id}>
                        <Select
                            id="city-district"
                            value={form.data.district_id}
                            onChange={(e) => form.setData('district_id', e.target.value ? Number(e.target.value) : '')}
                        >
                            <option value="">—</option>
                            {districts
                                .filter((d) => d.state_id === form.data.state_id)
                                .map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                    <Field id="city-tier" label="Tier" error={form.errors.tier}>
                        <Select
                            id="city-tier"
                            value={form.data.tier}
                            onChange={(e) => form.setData('tier', e.target.value ? Number(e.target.value) : '')}
                        >
                            <option value="">—</option>
                            {[1, 2, 3].map((t) => (
                                <option key={t} value={t}>
                                    Tier {t}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <label className="flex items-center gap-2 self-end pb-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData('is_active', e.target.checked)}
                            className="size-4 accent-brand-700"
                        />
                        Active (shown on the site)
                    </label>
                    <Field id="city-lat" label="Latitude" error={form.errors.latitude}>
                        <Input
                            id="city-lat"
                            inputMode="decimal"
                            value={form.data.latitude}
                            onChange={(e) => form.setData('latitude', e.target.value)}
                        />
                    </Field>
                    <Field id="city-lng" label="Longitude" error={form.errors.longitude}>
                        <Input
                            id="city-lng"
                            inputMode="decimal"
                            value={form.data.longitude}
                            onChange={(e) => form.setData('longitude', e.target.value)}
                        />
                    </Field>
                    <div className="flex flex-wrap justify-between gap-2 sm:col-span-2">
                        {existing && existing.localities === 0 && existing.projects === 0 ? (
                            <Button type="button" variant="ghost" onClick={remove}>
                                <Trash2 /> Delete city
                            </Button>
                        ) : (
                            <span />
                        )}
                        <Button type="submit" disabled={form.processing}>
                            {existing ? 'Save city' : 'Add city'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function LocalityDialog({
    locality,
    city,
    onClose,
    onSaved,
    parents,
    types,
}: Omit<Props, 'city'> & { locality: Locality | 'new' | null; city: City; onClose: () => void; onSaved: (aliasesChanged: boolean) => void }) {
    const existing = locality && locality !== 'new' ? locality : null;
    const form = useForm<LocalityForm>(
        existing
            ? localityPayload(existing, city.id)
            : {
                  city_id: city.id,
                  name: '',
                  slug: '',
                  locality_type: 'locality',
                  parent_id: '',
                  aliases: [],
                  pincode: '',
                  latitude: '',
                  longitude: '',
                  is_active: true,
              },
    );
    const [draft, setDraft] = useState('');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const pending = splitAliases(draft);
        const aliases = [...form.data.aliases, ...pending.filter((a) => !form.data.aliases.includes(a))];
        const aliasesChanged = !existing || aliases.join('|') !== existing.aliases.join('|');
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onSaved(aliasesChanged);
                onClose();
            },
        };
        form.transform((data) => ({ ...data, aliases }));
        if (existing) form.put(route('admin.localities.update', existing.id), options);
        else form.post(route('admin.localities.store'), options);
    };

    const aliasError = Object.entries(form.errors).find(([key]) => key.startsWith('aliases'))?.[1];

    return (
        <Dialog open={locality !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={existing ? `Edit ${existing.name}` : `Add a locality to ${city.name}`}>
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <Field id="loc-name" label="Name" error={form.errors.name}>
                        <Input id="loc-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="loc-slug" label="URL slug" error={form.errors.slug} hint="Leave empty to use the name.">
                        <Input id="loc-slug" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} />
                    </Field>
                    <Field id="loc-type" label="Type" error={form.errors.locality_type}>
                        <Select id="loc-type" value={form.data.locality_type} onChange={(e) => form.setData('locality_type', e.target.value)}>
                            {types.map((t) => (
                                <option key={t} value={t}>
                                    {label(t)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="loc-parent" label="Part of (micro-market)" error={form.errors.parent_id}>
                        <Select
                            id="loc-parent"
                            value={form.data.parent_id}
                            onChange={(e) => form.setData('parent_id', e.target.value ? Number(e.target.value) : '')}
                        >
                            <option value="">—</option>
                            {parents
                                .filter((p) => p.id !== existing?.id)
                                .map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                    <div className="sm:col-span-2">
                        <Field
                            id="loc-aliases"
                            label="Aliases"
                            error={aliasError}
                            hint="Other spellings found in RERA addresses (e.g. “S G Highway”, “Prahladnagar”). Projects are matched to this locality when their address contains the name or an alias. Press Enter or comma to add."
                        >
                            <AliasInput
                                id="loc-aliases"
                                value={form.data.aliases}
                                onChange={(aliases) => form.setData('aliases', aliases)}
                                draft={draft}
                                onDraft={setDraft}
                            />
                        </Field>
                    </div>
                    <Field id="loc-pincode" label="Pincode" error={form.errors.pincode}>
                        <Input
                            id="loc-pincode"
                            inputMode="numeric"
                            maxLength={6}
                            value={form.data.pincode}
                            onChange={(e) => form.setData('pincode', e.target.value)}
                        />
                    </Field>
                    <label className="flex items-center gap-2 self-end pb-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData('is_active', e.target.checked)}
                            className="size-4 accent-brand-700"
                        />
                        Active (used for matching and filters)
                    </label>
                    <Field id="loc-lat" label="Latitude" error={form.errors.latitude}>
                        <Input
                            id="loc-lat"
                            inputMode="decimal"
                            value={form.data.latitude}
                            onChange={(e) => form.setData('latitude', e.target.value)}
                        />
                    </Field>
                    <Field id="loc-lng" label="Longitude" error={form.errors.longitude}>
                        <Input
                            id="loc-lng"
                            inputMode="decimal"
                            value={form.data.longitude}
                            onChange={(e) => form.setData('longitude', e.target.value)}
                        />
                    </Field>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {existing ? 'Save locality' : 'Add locality'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

const splitAliases = (text: string) =>
    text
        .split(',')
        .map((a) => a.trim().replace(/\s+/g, ' '))
        .filter(Boolean);

/** Chip input: Enter / comma adds, Backspace on an empty field removes the last chip, pasted lists are split. */
function AliasInput({
    id,
    value,
    onChange,
    draft,
    onDraft,
}: {
    id: string;
    value: string[];
    onChange: (aliases: string[]) => void;
    draft: string;
    onDraft: (text: string) => void;
}) {
    const add = (text: string) => {
        const next = [...value];
        for (const alias of splitAliases(text)) {
            if (!next.some((a) => a.toLowerCase() === alias.toLowerCase())) next.push(alias);
        }
        onChange(next);
        onDraft('');
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add(draft);
        } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
            onChange(value.slice(0, -1));
        }
    };

    return (
        <div className="flex min-h-10 flex-wrap items-center gap-1 rounded-[var(--radius-field)] border border-line bg-surface px-2 py-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
            {value.map((alias) => (
                <span key={alias} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pl-2 pr-1 text-xs text-brand-900">
                    {alias}
                    <button
                        type="button"
                        className="rounded-full p-0.5 hover:bg-brand-100"
                        aria-label={`Remove alias ${alias}`}
                        onClick={() => onChange(value.filter((a) => a !== alias))}
                    >
                        <X className="size-3" />
                    </button>
                </span>
            ))}
            <input
                id={id}
                value={draft}
                onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : onDraft(e.target.value))}
                onKeyDown={onKeyDown}
                onBlur={() => draft.trim() && add(draft)}
                placeholder={value.length ? '' : 'Add an alias…'}
                className="min-w-24 flex-1 bg-transparent px-1 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
            />
        </div>
    );
}
