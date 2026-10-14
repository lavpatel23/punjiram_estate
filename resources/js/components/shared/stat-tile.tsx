import type { LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function StatTile({
    label,
    value,
    hint,
    icon: Icon,
    className,
}: {
    label: string;
    value: string | number;
    hint?: string;
    icon?: LucideIcon;
    className?: string;
}) {
    return (
        <Card className={cn('flex items-start gap-3 rounded-[22px] p-5', className)}>
            {Icon && (
                <span className="rounded-lg bg-brand-50 p-2 text-brand-700">
                    <Icon className="size-5" aria-hidden />
                </span>
            )}
            <div className="min-w-0">
                <p className="text-sm text-ink-400">{label}</p>
                <p className="mt-1 font-display text-[30px] font-semibold leading-none tracking-tight text-ink-900">{value}</p>
                {hint && <p className="mt-0.5 text-xs text-ink-400">{hint}</p>}
            </div>
        </Card>
    );
}
