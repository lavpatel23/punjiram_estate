import { cn } from '@/lib/utils';

/** Segmented pill tabs for editor screens; keyboard reachable buttons with aria-selected. */
export function Tabs<T extends string>({
    tabs,
    value,
    onChange,
}: {
    tabs: { key: T; label: string; count?: number }[];
    value: T;
    onChange: (key: T) => void;
}) {
    return (
        <div className="mb-5 overflow-x-auto">
            <div role="tablist" className="inline-flex min-w-full gap-1 rounded-xl bg-canvas p-1 sm:min-w-0">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        role="tab"
                        type="button"
                        aria-selected={value === tab.key}
                        onClick={() => onChange(tab.key)}
                        className={cn(
                            'flex shrink-0 items-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-medium transition-colors',
                            value === tab.key ? 'bg-surface text-ink-900 shadow-[0_1px_3px_rgb(11_27_43/0.10)]' : 'text-ink-400 hover:text-ink-900',
                        )}
                    >
                        {tab.label}
                        {tab.count !== undefined && (
                            <span
                                className={cn(
                                    'rounded-full px-1.5 text-xs',
                                    value === tab.key ? 'bg-brand-50 text-brand-700' : 'bg-surface text-ink-600',
                                )}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
