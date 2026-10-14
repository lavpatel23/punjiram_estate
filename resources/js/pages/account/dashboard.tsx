import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, GitCompareArrows, Heart, MessageSquare, Search } from 'lucide-react';

import { StatTile } from '@/components/shared/stat-tile';
import AccountLayout from '@/layouts/account-layout';
import { cn } from '@/lib/utils';

interface Props {
    counts: { saved: number; comparisons: number; enquiries: number };
}

const ease = 'ease-[var(--ease-out-soft)]';

export default function AccountDashboard({ counts }: Props) {
    const { auth } = usePage().props;
    const firstName = auth.user?.name.split(' ')[0];

    const tiles = [
        { href: route('account.saved'), label: 'Saved projects & developers', value: counts.saved, icon: Heart },
        { href: route('account.comparisons'), label: 'Saved comparisons', value: counts.comparisons, icon: GitCompareArrows },
        { href: route('account.enquiries'), label: 'Enquiries sent', value: counts.enquiries, icon: MessageSquare },
    ];

    return (
        <AccountLayout title={`Hello, ${firstName}`}>
            <Head title="My account" />
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {tiles.map((t, i) => (
                    <li key={t.href} className="animate-rise" style={{ animationDelay: `${0.4 + i * 0.08}s` }}>
                        <Link
                            href={t.href}
                            className={cn(
                                'group block h-full rounded-[22px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
                                ease,
                            )}
                        >
                            <StatTile label={t.label} value={t.value} icon={t.icon} className="h-full border-ink-900/[0.07] p-6" />
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="relative mt-6 overflow-hidden rounded-[32px] bg-brand-700 px-7 py-10 text-canvas md:px-12 md:py-14">
                <svg className="pointer-events-none absolute -right-24 -top-28 size-[420px] opacity-[.14]" viewBox="0 0 600 600" aria-hidden="true">
                    {[290, 210, 130].map((r) => (
                        <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
                    ))}
                </svg>
                <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-[560px]">
                        <span className="grid size-11 place-items-center rounded-full bg-canvas/15">
                            <Search className="size-5" aria-hidden />
                        </span>
                        <p className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-canvas md:text-[44px] md:leading-[1.05]">
                            Find your next home
                        </p>
                        <p className="mt-3 leading-relaxed text-canvas/85">
                            Save projects and developers, compare them side by side, and track your enquiries here.
                        </p>
                    </div>
                    <Link
                        href={route('properties.index')}
                        className={cn(
                            'group inline-flex min-h-[52px] shrink-0 items-center gap-2 self-start rounded-full bg-canvas px-7 font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)] md:self-auto',
                            ease,
                        )}
                    >
                        Browse projects
                        <ArrowRight className={cn('size-4 transition-transform duration-300 group-hover:translate-x-1', ease)} aria-hidden />
                    </Link>
                </div>
            </div>
        </AccountLayout>
    );
}
