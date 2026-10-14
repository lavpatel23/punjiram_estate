import { router } from '@inertiajs/react';
import { Building2, Check, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface Area {
    name: string;
    slug: string;
    /** Published projects in this area, when the page knows it. */
    count?: number;
}

export interface Suggestion {
    label: string;
    hint: string | null;
    /** Projects and builders are places to go, not filters to set. */
    href: string;
}

type Row =
    | { kind: 'free'; label: string; hint?: string }
    | { kind: 'area'; area: Area }
    | { kind: 'link'; group: 'project' | 'developer'; item: Suggestion };

/**
 * The search box behind "Area, project or builder": a listbox we style, not the browser's
 * `datalist`, so it can group what it finds, show how many projects an area has, send the visitor
 * straight to a project or builder page, and be driven from the keyboard.
 */
export function AreaPicker({
    areas,
    value,
    onSelect,
    onFreeText,
    freeText = '',
    allowFreeText = false,
    projects = [],
    developers = [],
    onQuery,
    cityName,
    placeholder,
    label,
    inputId,
    className,
}: {
    areas: Area[];
    /** Slug of the chosen area, or '' for none. */
    value: string;
    onSelect: (area: Area | null) => void;
    onFreeText?: (text: string) => void;
    freeText?: string;
    allowFreeText?: boolean;
    /** Matching projects and builders, fetched by the page as the visitor types. */
    projects?: Suggestion[];
    developers?: Suggestion[];
    onQuery?: (text: string) => void;
    cityName?: string;
    placeholder?: string;
    label?: string;
    inputId?: string;
    className?: string;
}) {
    const chosen = areas.find((a) => a.slug === value) ?? null;
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const box = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const listId = useId();

    // What the box shows: what is being typed, else the chosen area, else the free text behind it.
    const shown = open ? query : (chosen?.name ?? (allowFreeText ? freeText : ''));
    const typed = query.trim();

    const matchedAreas = useMemo(() => {
        const needle = typed.toLowerCase();
        return (needle ? areas.filter((a) => a.name.toLowerCase().includes(needle)) : areas).slice(0, 60);
    }, [areas, typed]);

    const exact = matchedAreas.some((a) => a.name.toLowerCase() === typed.toLowerCase());
    const rows: Row[] = [
        ...(allowFreeText && typed !== '' && !exact ? [{ kind: 'free' as const, label: typed }] : []),
        ...matchedAreas.map((area) => ({ kind: 'area' as const, area })),
        ...projects.map((item) => ({ kind: 'link' as const, group: 'project' as const, item })),
        ...developers.map((item) => ({ kind: 'link' as const, group: 'developer' as const, item })),
    ];

    useEffect(() => {
        if (!open) return;
        const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [open]);

    const start = () => {
        setQuery('');
        setActive(0);
        setOpen(true);
    };

    const choose = (row: Row) => {
        if (row.kind === 'link') {
            router.visit(row.item.href);
            return;
        }
        onSelect(row.kind === 'area' ? row.area : null);
        onFreeText?.(row.kind === 'area' ? '' : typed);
        setOpen(false);
        setQuery('');
    };

    const keys = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) return start();
            setActive((i) => (rows.length === 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length));
        } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (rows[active]) choose(rows[active]);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    const index = (row: Row) => rows.indexOf(row);

    return (
        <div ref={box} className={cn('relative min-w-0', className)}>
            <div
                className={cn(
                    'flex min-w-0 items-center gap-2.5 rounded-[22px] border border-ink-900/[0.07] bg-surface px-4 py-2.5 transition-colors',
                    open ? 'border-brand-500' : 'focus-within:border-brand-500',
                )}
            >
                <Search className="size-[18px] shrink-0 text-brand-700" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col">
                    {label && (
                        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                            {label}
                        </label>
                    )}
                    <input
                        id={inputId}
                        ref={input}
                        role="combobox"
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-autocomplete="list"
                        autoComplete="off"
                        value={shown}
                        placeholder={placeholder ?? (cityName ? `Any area in ${cityName}` : 'Any area')}
                        onFocus={start}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActive(0);
                            setOpen(true);
                            onQuery?.(e.target.value);
                            if (allowFreeText) onFreeText?.(e.target.value);
                        }}
                        onKeyDown={keys}
                        className="min-w-0 bg-transparent py-0.5 text-[17px] text-ink-900 outline-none placeholder:text-ink-400"
                    />
                </span>
                {chosen || (allowFreeText && freeText) ? (
                    <button
                        type="button"
                        aria-label="Clear"
                        onClick={() => {
                            onSelect(null);
                            onFreeText?.('');
                            onQuery?.('');
                            setQuery('');
                            input.current?.focus();
                        }}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-ink-400 transition-colors hover:bg-ink-900/[0.06] hover:text-ink-900"
                    >
                        <X className="size-4" />
                    </button>
                ) : (
                    <ChevronDown className={cn('size-4 shrink-0 text-ink-400 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
                )}
            </div>

            {open && (
                <ul
                    id={listId}
                    role="listbox"
                    aria-label="Suggestions"
                    className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-80 animate-rise overflow-y-auto overscroll-contain rounded-[22px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-float)] [animation-duration:.25s]"
                >
                    {rows.length === 0 && <li className="px-3 py-4 text-sm text-ink-400">Nothing matches “{typed}”.</li>}

                    {rows.map((row, i) => {
                        if (row.kind !== 'free') return null;
                        return (
                            <li key="free">
                                <Option
                                    active={active === i}
                                    onHover={() => setActive(i)}
                                    onPick={() => choose(row)}
                                    icon={<Search className="size-4 text-brand-700" aria-hidden />}
                                    title={`Search for “${row.label}”`}
                                    hint="all matches"
                                />
                            </li>
                        );
                    })}

                    <Group title={cityName ? `Areas in ${cityName}` : 'Areas'} show={matchedAreas.length > 0}>
                        {matchedAreas.map((area) => {
                            const i = index(rows.find((r) => r.kind === 'area' && r.area.slug === area.slug)!);
                            return (
                                <li key={area.slug}>
                                    <Option
                                        active={active === i}
                                        selected={area.slug === value}
                                        onHover={() => setActive(i)}
                                        onPick={() => choose({ kind: 'area', area })}
                                        icon={<MapPin className="size-4 text-ink-400" aria-hidden />}
                                        title={area.name}
                                        hint={area.count === undefined ? undefined : area.count === 1 ? '1 project' : `${area.count} projects`}
                                    />
                                </li>
                            );
                        })}
                    </Group>

                    <Group title="Projects" show={projects.length > 0}>
                        {projects.map((item) => {
                            const row = rows.find((r) => r.kind === 'link' && r.group === 'project' && r.item === item)!;
                            const i = index(row);
                            return (
                                <li key={item.href}>
                                    <Option
                                        active={active === i}
                                        onHover={() => setActive(i)}
                                        onPick={() => choose(row)}
                                        icon={<Building2 className="size-4 text-ink-400" aria-hidden />}
                                        title={item.label}
                                        hint={item.hint ?? undefined}
                                    />
                                </li>
                            );
                        })}
                    </Group>

                    <Group title="Builders" show={developers.length > 0}>
                        {developers.map((item) => {
                            const row = rows.find((r) => r.kind === 'link' && r.group === 'developer' && r.item === item)!;
                            const i = index(row);
                            return (
                                <li key={item.href}>
                                    <Option
                                        active={active === i}
                                        onHover={() => setActive(i)}
                                        onPick={() => choose(row)}
                                        icon={<Building2 className="size-4 text-ink-400" aria-hidden />}
                                        title={item.label}
                                        hint={item.hint ?? undefined}
                                    />
                                </li>
                            );
                        })}
                    </Group>
                </ul>
            )}
        </div>
    );
}

function Group({ title, show, children }: { title: string; show: boolean; children: ReactNode }) {
    if (!show) return null;

    return (
        <>
            <li className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-ink-400" aria-hidden>
                {title}
            </li>
            {children}
        </>
    );
}

function Option({
    active,
    selected,
    onHover,
    onPick,
    icon,
    title,
    hint,
}: {
    active: boolean;
    selected?: boolean;
    onHover: () => void;
    onPick: () => void;
    icon: ReactNode;
    title: string;
    hint?: string;
}) {
    return (
        <button
            type="button"
            role="option"
            aria-selected={!!selected}
            onMouseEnter={onHover}
            onClick={onPick}
            className={cn(
                'flex min-h-11 w-full items-center gap-2.5 rounded-[14px] px-3 text-left text-[15px] transition-colors',
                active ? 'bg-brand-50 text-ink-900' : 'text-ink-600',
            )}
        >
            {icon}
            <span className="min-w-0 flex-1 truncate font-medium text-ink-900">{title}</span>
            {hint && <span className="shrink-0 text-xs text-ink-400">{hint}</span>}
            {selected && <Check className="size-4 shrink-0 text-brand-700" aria-hidden />}
        </button>
    );
}
