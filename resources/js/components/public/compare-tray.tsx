import { Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, GitCompareArrows, Plus, X } from 'lucide-react';

import { cn } from '@/lib/utils';

const ease = 'ease-[var(--ease-out-soft)]';

/** Floating glass pill listing what the visitor picked to compare (DESIGN §6.3). Sits above the mobile bottom bar. */
export function CompareTray() {
    const page = usePage();
    const { compare } = page.props;
    const groups = (['project', 'developer'] as const).filter((k) => compare[k].length > 0);

    // Not needed on the comparison page itself.
    if (groups.length === 0 || page.url.startsWith('/compare')) return null;

    return (
        <div
            className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-6"
            role="region"
            aria-label="Compare tray"
        >
            <div className="mx-auto flex max-w-[920px] flex-col gap-2">
                {groups.map((kind) => {
                    const items = compare[kind];
                    const type = kind === 'project' ? 'projects' : 'developers';
                    return (
                        <div
                            key={kind}
                            className="glass pointer-events-auto flex animate-rise flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[28px] py-2 pl-4 pr-2 shadow-[var(--shadow-float)] [animation-duration:.6s] sm:flex-nowrap sm:rounded-full"
                        >
                            <span className="flex shrink-0 items-center gap-2.5">
                                <span className="grid size-9 place-items-center rounded-full bg-brand-700/[0.08] text-brand-700">
                                    <GitCompareArrows className="size-[18px]" aria-hidden />
                                </span>
                                <span className="text-sm font-semibold text-ink-900" aria-live="polite">
                                    <span key={items.length} className="inline-block animate-rise font-display [animation-duration:.4s]">
                                        {items.length}
                                    </span>{' '}
                                    of {compare.max} {type}
                                </span>
                            </span>

                            <span className="ml-auto flex shrink-0 items-center gap-1 sm:order-last">
                                <button
                                    type="button"
                                    onClick={() => router.post(route('compare.clear', type), {}, { preserveScroll: true, preserveState: true })}
                                    className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold text-ink-600 transition-colors hover:bg-ink-900/[0.05] hover:text-ink-900"
                                >
                                    Clear
                                </button>
                                {items.length >= 2 ? (
                                    <Link
                                        href={route('compare.show', type)}
                                        className={cn(
                                            'group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-700 px-5 text-sm font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900',
                                            ease,
                                        )}
                                    >
                                        Compare now
                                        <ArrowRight
                                            className={cn('size-4 transition-transform duration-300 group-hover:translate-x-0.5', ease)}
                                            aria-hidden
                                        />
                                    </Link>
                                ) : (
                                    // One item is not a comparison yet — send them to the page where they can pick the rest.
                                    <Link
                                        href={route('compare.show', type)}
                                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/12 px-4 text-sm font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700"
                                    >
                                        <Plus className="size-4" aria-hidden /> Add another
                                    </Link>
                                )}
                            </span>

                            <ul className="flex w-full min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none] sm:w-auto sm:flex-1">
                                {items.map((i) => (
                                    <li
                                        key={i.slug}
                                        className="flex shrink-0 animate-rise items-center gap-0.5 rounded-full border border-ink-900/[0.07] bg-surface py-0.5 pl-3 text-xs font-medium text-ink-900 [animation-duration:.45s]"
                                    >
                                        <span className="max-w-[10rem] truncate">{i.name}</span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post(
                                                    route('compare.toggle', [type, i.slug]),
                                                    {},
                                                    { preserveScroll: true, preserveState: true },
                                                )
                                            }
                                            aria-label={`Remove ${i.name}`}
                                            className="-my-1.5 grid size-11 place-items-center rounded-full text-ink-600 transition-colors hover:text-ink-900"
                                        >
                                            <span className="grid size-6 place-items-center rounded-full transition-colors hover:bg-ink-900/[0.06]">
                                                <X className="size-3.5" />
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
