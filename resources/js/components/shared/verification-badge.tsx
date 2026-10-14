import { CircleHelp, Clock, ExternalLink, Landmark, Link2, MessageSquare, ShieldCheck, UserRound, type LucideIcon } from 'lucide-react';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn, formatDate } from '@/lib/utils';
import type { VerificationStatus } from '@/types';

/** One entry per verification_status — icon + label + colour, never colour alone (DESIGN §5.2). */
export const BADGES: Record<VerificationStatus, { label: string; icon: LucideIcon; className: string }> = {
    verified: { label: 'Verified', icon: ShieldCheck, className: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
    source_available: { label: 'Source available', icon: Link2, className: 'bg-sky-50 text-sky-800 ring-sky-200' },
    developer_provided: { label: 'Developer provided', icon: UserRound, className: 'bg-violet-50 text-violet-800 ring-violet-200' },
    under_review: { label: 'Under review', icon: Clock, className: 'bg-amber-50 text-amber-800 ring-amber-200' },
    public_record: { label: 'Public record', icon: Landmark, className: 'bg-slate-100 text-slate-700 ring-slate-200' },
    disputed: { label: 'Developer response on file', icon: MessageSquare, className: 'bg-orange-50 text-orange-800 ring-orange-200' },
    unverified: { label: 'Not verified', icon: CircleHelp, className: 'bg-gray-100 text-gray-600 ring-gray-200' },
    rejected: { label: 'Not verified', icon: CircleHelp, className: 'bg-gray-100 text-gray-600 ring-gray-200' },
};

export interface SourceInfo {
    name: string;
    url?: string | null;
    checkedAt?: string | null;
    verifiedByRole?: string | null;
}

interface Props {
    status: VerificationStatus;
    source?: SourceInfo;
    size?: 'sm' | 'md';
    className?: string;
}

export function VerificationBadge({ status, source, size = 'sm', className }: Props) {
    const badge = BADGES[status];
    const Icon = badge.icon;
    const pill = (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset',
                size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
                badge.className,
                className,
            )}
        >
            <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} aria-hidden />
            {badge.label}
        </span>
    );

    if (!source) return pill;

    return (
        <Popover>
            <PopoverTrigger className="cursor-pointer rounded-full" aria-label={`${badge.label} — show source`}>
                {pill}
            </PopoverTrigger>
            <PopoverContent>
                <SourceDetails status={status} source={source} />
            </PopoverContent>
        </Popover>
    );
}

export function SourceDetails({ status, source }: { status: VerificationStatus; source: SourceInfo }) {
    return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            <dt className="text-ink-400">Status</dt>
            <dd className="font-medium text-ink-900">{BADGES[status].label}</dd>
            <dt className="text-ink-400">Source</dt>
            <dd className="text-ink-900">
                {source.url ? (
                    <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand-500 hover:underline"
                    >
                        {source.name}
                        <ExternalLink className="size-3" aria-hidden />
                    </a>
                ) : (
                    source.name
                )}
            </dd>
            <dt className="text-ink-400">Last checked</dt>
            <dd className="text-ink-900">{formatDate(source.checkedAt)}</dd>
            {source.verifiedByRole && (
                <>
                    <dt className="text-ink-400">Checked by</dt>
                    <dd className="text-ink-900">{source.verifiedByRole}</dd>
                </>
            )}
        </dl>
    );
}
