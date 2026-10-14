import { Link } from '@inertiajs/react';
import { CalendarDays, MapPin } from 'lucide-react';

import { Cover } from '@/components/public/cover';
import { CompareButton, SaveButton } from '@/components/public/item-actions';
import { TrackRecordLine } from '@/components/public/track-record';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { bhkLabel, cn, formatMonth, priceRange, statusLabel } from '@/lib/utils';
import type { ProjectCardData } from '@/types/public';

const ease = 'ease-[var(--ease-out-soft)]';

/** Project card with the builder strip (requirements §4.2: every card shows the builder and their track record). */
export function ProjectCard({ project, className }: { project: ProjectCardData; className?: string }) {
    const config =
        bhkLabel(project.bhk) ??
        (project.unitTypes.length ? project.unitTypes.map((t) => t.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())).join(', ') : null);

    return (
        <article
            className={cn(
                'group flex w-full min-w-0 flex-col overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
                ease,
                className,
            )}
        >
            <Link href={route('projects.show', project.slug)} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden>
                <span className={cn('absolute inset-0 transition-transform duration-[1400ms] group-hover:scale-[1.05]', ease)}>
                    <Cover src={project.cover} alt="" variant="row" />
                </span>
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#141e16]/45 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink-900 backdrop-blur-md">
                    {statusLabel(project.status)}
                </span>
                {project.locality && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink-900/40 px-3 py-1 text-xs text-canvas backdrop-blur-md">
                        <MapPin className="size-3" aria-hidden /> {[project.locality, project.city].filter(Boolean).join(', ')}
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-3.5 p-5">
                <div>
                    <h3 className="font-display text-[22px] font-semibold leading-tight tracking-tight">
                        <Link href={route('projects.show', project.slug)} className="transition-colors hover:text-brand-700">
                            {project.name}
                        </Link>
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <p className="font-semibold text-ink-900">{priceRange(project.priceMin, project.priceMax, project.priceOnRequest)}</p>
                        {config && <p className="text-sm text-ink-600">{config}</p>}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                    {project.rera && (
                        <VerificationBadge
                            status={project.rera.status}
                            source={{ name: 'GujRERA portal', url: project.rera.sourceUrl, checkedAt: project.rera.checkedAt }}
                        />
                    )}
                    {project.possession && (
                        <span className="inline-flex items-center gap-1 text-ink-600">
                            <CalendarDays className="size-3.5" aria-hidden /> RERA completion {formatMonth(project.possession)}
                        </span>
                    )}
                </div>
                {project.rera && (
                    <p className="truncate font-mono text-[11px] text-ink-400" title={project.rera.number}>
                        {project.rera.number}
                    </p>
                )}

                <div className="-mx-2 flex gap-1">
                    <CompareButton kind="project" slug={project.slug} compact />
                    <SaveButton kind="project" slug={project.slug} compact />
                </div>

                {project.developer && (
                    <Link
                        href={route('developers.show', project.developer.slug)}
                        className="mt-auto flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm transition-colors duration-300 hover:bg-brand-50"
                    >
                        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface font-display font-bold text-brand-700">
                            {project.developer.logo ? (
                                <img src={project.developer.logo} alt="" className="size-full object-contain p-0.5" />
                            ) : (
                                project.developer.name.charAt(0)
                            )}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink-900">by {project.developer.name}</span>
                            <span className="block truncate text-xs text-ink-600">
                                <TrackRecordLine stats={project.developer.stats} />
                            </span>
                        </span>
                    </Link>
                )}
            </div>
        </article>
    );
}
