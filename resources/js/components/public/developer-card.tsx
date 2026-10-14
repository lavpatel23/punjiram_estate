import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';

import { TrackRecordLine } from '@/components/public/track-record';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { cn } from '@/lib/utils';
import type { DeveloperStrip } from '@/types/public';

export function DeveloperCard({ developer, description, city }: { developer: DeveloperStrip; description?: string | null; city?: string | null }) {
    return (
        <Link
            href={route('developers.show', developer.slug)}
            className={cn(
                'group flex h-full flex-col gap-4 rounded-[28px] border border-ink-900/[0.07] bg-surface p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
                'ease-[var(--ease-out-soft)]',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-canvas font-display text-xl font-bold text-brand-700">
                    {developer.logo ? <img src={developer.logo} alt="" className="size-full object-contain p-1" /> : developer.name.charAt(0)}
                </span>
                <span className="grid size-10 place-items-center rounded-full bg-canvas text-brand-700 transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="size-4" aria-hidden />
                </span>
            </div>
            <div className="min-w-0">
                <h3 className="font-display text-[22px] font-semibold leading-tight tracking-tight">{developer.name}</h3>
                {city && <p className="mt-0.5 text-sm text-ink-400">{city}</p>}
            </div>
            {description && <p className="line-clamp-2 text-sm leading-relaxed text-ink-600">{description}</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/[0.07] pt-4 text-sm">
                <span className="text-ink-600">
                    <TrackRecordLine stats={developer.stats} />
                </span>
                <VerificationBadge status={developer.verificationStatus} />
            </div>
        </Link>
    );
}
