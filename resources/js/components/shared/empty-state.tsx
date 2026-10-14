import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-[28px] border border-ink-900/[0.07] bg-surface px-6 py-16 text-center">
            <span className="rounded-full bg-brand-50 p-3 text-brand-700">
                <Icon className="size-6" aria-hidden />
            </span>
            <div>
                <p className="font-display text-xl font-semibold tracking-tight text-ink-900">{title}</p>
                {description && <p className="mt-1 max-w-sm text-sm text-ink-600">{description}</p>}
            </div>
            {action}
        </div>
    );
}
