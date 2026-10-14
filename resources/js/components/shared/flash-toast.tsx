import { usePage } from '@inertiajs/react';
import { CheckCircle2, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

/** Shows the session flash message (success / error) sent with the page. */
export function FlashToast() {
    const { flash } = usePage().props;
    const message = flash.success ?? flash.error;
    const isError = !flash.success && !!flash.error;
    // Remember which message was dismissed, so a new flash shows again without effect-driven state.
    const [dismissed, setDismissed] = useState<string | null>(null);

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setDismissed(message), 5000);
        return () => clearTimeout(timer);
    }, [message]);

    if (!message || dismissed === message) return null;

    const Icon = isError ? TriangleAlert : CheckCircle2;

    return (
        <div role="status" className="fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6">
            <div
                className={cn(
                    'flex max-w-md items-start gap-3 rounded-[var(--radius-card)] border bg-surface p-4 text-sm shadow-[var(--shadow-card-hover)]',
                    isError ? 'border-red-200' : 'border-emerald-200',
                )}
            >
                <Icon className={cn('size-5 shrink-0', isError ? 'text-red-600' : 'text-emerald-600')} aria-hidden />
                <p className="text-ink-900">{message}</p>
                <button onClick={() => setDismissed(message)} className="text-ink-400 hover:text-ink-900" aria-label="Dismiss">
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}
