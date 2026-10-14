import { CircleAlert, CircleCheck } from 'lucide-react';

/** What still stops a record from being published. */
export function Blockers({ blockers, readyText = 'Ready to publish.' }: { blockers: string[]; readyText?: string }) {
    if (blockers.length === 0) {
        return (
            <p className="flex items-center gap-2 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
                <CircleCheck className="size-4 shrink-0" aria-hidden /> {readyText}
            </p>
        );
    }

    return (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            <p className="mb-1 flex items-center gap-2 font-semibold">
                <CircleAlert className="size-4 shrink-0" aria-hidden /> Before publishing:
            </p>
            <ul className="ml-6 list-disc space-y-0.5">
                {blockers.map((b) => (
                    <li key={b}>{b}</li>
                ))}
            </ul>
        </div>
    );
}
