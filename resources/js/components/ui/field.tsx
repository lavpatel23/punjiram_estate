import type { ReactNode } from 'react';

import { Label } from '@/components/ui/label';

/** Label + control + validation message, wired for accessibility. */
export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="text-xs text-red-600" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
