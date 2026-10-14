import type { Fact } from '@/types/admin';

export function Facts({ facts, columns = 2 }: { facts: Fact[]; columns?: 1 | 2 }) {
    return (
        <dl className={columns === 2 ? 'grid gap-x-6 gap-y-3 sm:grid-cols-2' : 'grid gap-y-3'}>
            {facts.map((f) => (
                <div key={f.label} className="min-w-0">
                    <dt className="text-xs uppercase tracking-wide text-ink-400">{f.label}</dt>
                    <dd className="break-words text-sm text-ink-900">{f.value ?? '—'}</dd>
                </div>
            ))}
        </dl>
    );
}
