import { router } from '@inertiajs/react';
import { Link2, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export interface Target {
    type: string;
    id: number;
    label: string;
    hint: string | null;
}

export interface TargetType {
    value: string;
    label: string;
}

/**
 * Attach a record to a brand, legal entity, project or person. The lists are far too long
 * to ship to the browser, so matches are fetched with a partial reload of the `targets` prop.
 */
export function LinkPicker({
    types,
    targets,
    onAttach,
    extra,
    processing,
}: {
    types: TargetType[];
    targets: Target[];
    onAttach: (target: Target) => void;
    /** Extra control shown next to the search box, e.g. a relevance select. */
    extra?: React.ReactNode;
    processing?: boolean;
}) {
    const [type, setType] = useState(types[0]?.value ?? '');
    const [q, setQ] = useState('');

    useEffect(() => {
        if (q.trim() === '') return;
        const timer = setTimeout(() => router.reload({ only: ['targets'], data: { target_type: type, target_q: q } }), 300);
        return () => clearTimeout(timer);
    }, [type, q]);

    return (
        <div className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
                <Select className="sm:w-48" value={type} onChange={(e) => setType(e.target.value)} aria-label="What to link to">
                    {types.map((t) => (
                        <option key={t.value} value={t.value}>
                            {t.label}
                        </option>
                    ))}
                </Select>
                <label className="relative flex-1">
                    <span className="sr-only">Search</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name to search" className="pl-9" />
                </label>
                {extra}
            </div>

            {q.trim() !== '' && (
                <div className="max-h-56 overflow-y-auto rounded-[var(--radius-field)] border border-line">
                    {targets.filter((t) => t.type === type).length === 0 ? (
                        <p className="p-3 text-sm text-ink-400">No match.</p>
                    ) : (
                        <ul className="divide-y divide-line">
                            {targets
                                .filter((t) => t.type === type)
                                .map((t) => (
                                    <li key={`${t.type}-${t.id}`} className="flex items-center gap-2 p-2">
                                        <span className="min-w-0 flex-1 truncate text-sm text-ink-900">
                                            {t.label}
                                            {t.hint && <span className="text-ink-400"> · {t.hint}</span>}
                                        </span>
                                        <Button type="button" variant="ghost" size="sm" disabled={processing} onClick={() => onAttach(t)}>
                                            <Link2 /> Link
                                        </Button>
                                    </li>
                                ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

/** The links already attached, with a remove button. */
export function LinkList({
    links,
    typeLabels,
    onRemove,
}: {
    links: { id: number; type: string; label: string; relevance?: string }[];
    typeLabels: Record<string, string>;
    onRemove: (id: number) => void;
}) {
    if (links.length === 0) {
        return <p className="text-sm text-ink-400">Not linked to anything yet.</p>;
    }

    return (
        <ul className="flex flex-wrap gap-2">
            {links.map((l) => (
                <li key={l.id} className="flex items-center gap-1.5 rounded-full border border-line bg-canvas py-1 pl-3 pr-1 text-sm">
                    <span className="text-ink-900">{l.label}</span>
                    <span className="text-xs text-ink-400">
                        {typeLabels[l.type] ?? l.type}
                        {l.relevance === 'mentioned' && ' · mentioned'}
                    </span>
                    <button
                        type="button"
                        aria-label={`Remove ${l.label}`}
                        className="grid size-7 place-items-center rounded-full text-ink-400 hover:bg-surface hover:text-ink-900"
                        onClick={() => onRemove(l.id)}
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </li>
            ))}
        </ul>
    );
}
