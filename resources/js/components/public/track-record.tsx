import type { DeveloperStats } from '@/types/public';

/**
 * Factual delivery summary — counts, never a score or colour judgement on the developer.
 * On time = completed by the ORIGINAL RERA completion date.
 */
export function TrackRecordLine({ stats }: { stats: DeveloperStats | null }) {
    if (!stats || stats.total === 0) {
        return <span className="text-ink-400">Track record building up</span>;
    }

    // On-time is only measurable when the original RERA date is known; never imply "late" from missing data.
    const measured = stats.onTime + stats.late;

    return (
        <span>
            {stats.total} project{stats.total === 1 ? '' : 's'} · {stats.completed} completed
            {measured > 0 && ` · ${stats.onTime} of ${measured} on time`}
        </span>
    );
}

export function TrackRecordMeter({ stats }: { stats: DeveloperStats }) {
    const rows = [
        { label: 'Completed on time', value: stats.onTime, hint: 'by the original RERA date' },
        { label: 'Completed after original date', value: stats.late },
        { label: 'Projects ever extended', value: stats.everExtended },
        { label: 'Currently past original date', value: stats.currentlyDelayed },
    ];

    return (
        <div className="space-y-3">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {rows.map((r) => (
                    <div key={r.label} className="rounded-[22px] border border-ink-900/[0.07] bg-surface p-5">
                        <dt className="text-xs text-ink-400">{r.label}</dt>
                        <dd className="mt-2 font-display text-[40px] font-semibold leading-none tracking-tight text-ink-900">{r.value}</dd>
                        {r.hint && <dd className="text-[11px] text-ink-400">{r.hint}</dd>}
                    </div>
                ))}
            </dl>
            <p className="text-xs text-ink-400">
                {stats.avgDelayDays !== null && `Average delay on completed projects: ${Math.round(stats.avgDelayDays)} days. `}
                Calculated from RERA original, revised and actual completion dates of published projects. Projects registered before RERA (2017) count
                in totals only.
            </p>
        </div>
    );
}
