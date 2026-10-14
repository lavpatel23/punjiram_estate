import { Link, usePage } from '@inertiajs/react';
import { FileText, GitCompareArrows, Heart, LayoutDashboard, MessageSquare, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';

import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';

const ITEMS = [
    { label: 'Overview', href: '/account', icon: LayoutDashboard, soon: false },
    { label: 'Saved', href: '/account/saved', icon: Heart, soon: false },
    { label: 'Comparisons', href: '/account/comparisons', icon: GitCompareArrows, soon: false },
    { label: 'Enquiries', href: '/account/enquiries', icon: MessageSquare, soon: false },
    { label: 'Documents', href: '/account/documents', icon: FileText, soon: false },
    { label: 'Your account', href: '/account/profile', icon: UserRound, soon: false },
];

export default function AccountLayout({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
    // usePage().url is identical on server and client, so SSR markup hydrates cleanly.
    const current = usePage().url.split('?')[0];

    return (
        <PublicLayout>
            <div className="mx-auto max-w-[1320px] px-6 pb-16 pt-8 md:pt-12">
                <p className="mb-5 inline-flex animate-rise items-center rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]">
                    My account
                </p>
                <h1 className="animate-rise font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] text-ink-900 [animation-delay:.12s] sm:text-[56px] lg:text-[68px]">
                    {title}
                </h1>
                {description && (
                    <div className="mt-4 max-w-[620px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.2s]">{description}</div>
                )}

                <nav aria-label="Account" className="sticky top-[76px] z-30 -mx-3 mt-8 animate-rise px-3 py-2 [animation-delay:.26s] sm:top-[84px]">
                    <ul className="glass flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5 text-sm shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [scrollbar-width:none]">
                        {ITEMS.map(({ label, href, icon: Icon, soon }) => (
                            <li key={href} className="shrink-0">
                                {soon ? (
                                    <span className="flex min-h-11 items-center gap-2 rounded-full px-4 text-ink-400" title="Coming soon">
                                        <Icon className="size-4" aria-hidden /> {label}
                                    </span>
                                ) : (
                                    <Link
                                        href={href}
                                        aria-current={current === href ? 'page' : undefined}
                                        className={cn(
                                            'flex min-h-11 items-center gap-2 rounded-full px-4 transition-colors duration-300',
                                            current === href ? 'bg-brand-700 font-semibold text-canvas' : 'text-ink-600 hover:text-brand-700',
                                        )}
                                    >
                                        <Icon className="size-4" aria-hidden /> {label}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                <section className="mt-8 animate-rise [animation-delay:.34s]">{children}</section>
            </div>
        </PublicLayout>
    );
}
