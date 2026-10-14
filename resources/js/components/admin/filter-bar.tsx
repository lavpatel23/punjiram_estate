import type { FormDataConvertible } from '@inertiajs/core';
import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Input } from '@/components/ui/input';

/** Search box that updates the query string (debounced) while keeping the page state. */
type Params = Record<string, FormDataConvertible>;

export function FilterBar({
    value = '',
    placeholder = 'Search…',
    params = {},
    children,
}: {
    value?: string;
    placeholder?: string;
    params?: Params;
    children?: ReactNode;
}) {
    const [q, setQ] = useState(value);
    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get(window.location.pathname, { ...params, q: q || undefined }, { preserveState: true, preserveScroll: true, replace: true });
        }, 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only the text should trigger a search
    }, [q]);

    return (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <label className="relative w-full sm:max-w-xs">
                <span className="sr-only">Search</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="pl-9" />
            </label>
            {children}
        </div>
    );
}

/** Applies one filter (e.g. ?state=published) and keeps the others. */
export function applyFilter(params: Params, key: string, value: string) {
    applyFilters(params, { [key]: value });
}

/** Applies several filters at once — e.g. picking a city also clears its locality. */
export function applyFilters(params: Params, changes: Record<string, string>) {
    const next: Params = { ...params, page: undefined };
    for (const [key, value] of Object.entries(changes)) {
        next[key] = value || undefined;
    }
    router.get(window.location.pathname, next, { preserveState: true, preserveScroll: true, replace: true });
}
