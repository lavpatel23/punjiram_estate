import { Link, usePage } from '@inertiajs/react';
import { Building2, GitCompareArrows, Heart, Search, ShieldCheck, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';

import { CitySwitcher } from '@/components/public/city-switcher';
import { CompareTray } from '@/components/public/compare-tray';
import { FlashToast } from '@/components/shared/flash-toast';
import { Logo } from '@/components/shared/logo';
import { cn } from '@/lib/utils';

const NAV = [
    { label: 'Explore property', short: 'Explore', href: '/properties', icon: Search, soon: false },
    { label: 'Builders', href: '/developers', icon: Building2, soon: false },
    { label: 'RERA lookup', short: 'RERA', href: '/rera', icon: ShieldCheck, soon: false },
    { label: 'Compare', href: '/compare/projects', icon: GitCompareArrows, soon: false },
];

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { props, url } = usePage();
    const { auth } = props;

    return (
        <div className="flex min-h-screen flex-col pb-16 md:pb-0">
            <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
                <div className="glass mx-auto flex max-w-[1320px] items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 shadow-[0_10px_40px_-24px_rgb(31_31_27/0.35)]">
                    <Link href={route('home')} aria-label="PUNJIRAM home">
                        <Logo compact />
                    </Link>
                    <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                        {NAV.map((item) => {
                            const active = url.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'rounded-full px-4 py-2 text-[15px] transition-colors duration-300',
                                        active ? 'bg-brand-50 font-semibold text-brand-700' : 'text-ink-600 hover:text-brand-700',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="flex items-center gap-1.5">
                        <CitySwitcher />
                        {auth.user ? (
                            <Link
                                href={auth.user.isStaff ? route('admin.dashboard') : route('account.dashboard')}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-700 px-5 text-[15px] font-semibold text-canvas transition-all duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:bg-brand-900"
                            >
                                <UserRound className="size-4" /> {auth.user.isStaff ? 'Admin' : 'My account'}
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="hidden min-h-11 items-center rounded-full px-4 text-[15px] text-ink-600 hover:text-brand-700 sm:inline-flex"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="inline-flex min-h-11 items-center rounded-full bg-brand-700 px-5 text-[15px] font-semibold text-canvas transition-all duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:bg-brand-900"
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="mt-10 border-t border-line">
                <div className="mx-auto grid max-w-[1320px] gap-8 px-6 py-14 text-sm md:grid-cols-[2fr_1fr_1fr]">
                    <div className="space-y-2">
                        <Logo />
                        <p className="max-w-sm text-ink-400">
                            Know the builder before you buy. Every listing — home, office, shop or plot — is tied to its RERA registration and to how
                            its builder has delivered before.
                        </p>
                    </div>
                    <nav className="space-y-2" aria-label="Explore">
                        <p className="font-semibold text-ink-900">Explore</p>
                        <ul className="space-y-1 text-ink-600">
                            <li>
                                <Link href="/properties" className="hover:text-ink-900">
                                    Properties
                                </Link>
                            </li>
                            <li>
                                <Link href="/developers" className="hover:text-ink-900">
                                    Developers
                                </Link>
                            </li>
                            <li>
                                <Link href="/rera" className="hover:text-ink-900">
                                    RERA check
                                </Link>
                            </li>
                            <li>
                                <Link href="/ahmedabad" className="hover:text-ink-900">
                                    Projects in Ahmedabad
                                </Link>
                            </li>
                        </ul>
                    </nav>
                    <nav className="space-y-2" aria-label="PUNJIRAM">
                        <p className="font-semibold text-ink-900">PUNJIRAM</p>
                        <ul className="space-y-1 text-ink-600">
                            <li>
                                <Link href="/pages/about" className="hover:text-ink-900">
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link href="/pages/how-we-verify" className="hover:text-ink-900">
                                    How we verify
                                </Link>
                            </li>
                            <li>
                                <Link href="/pages/methodology" className="hover:text-ink-900">
                                    Track record methodology
                                </Link>
                            </li>
                            <li>
                                <Link href="/pages/privacy" className="hover:text-ink-900">
                                    Privacy
                                </Link>{' '}
                                ·{' '}
                                <Link href="/pages/terms" className="hover:text-ink-900">
                                    Terms
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </div>
                <p className="border-t border-line py-4 text-center text-xs text-ink-400">
                    RERA data is sourced from the official GujRERA portal and reviewed before publishing.
                </p>
            </footer>

            {/* Mobile bottom navigation (DESIGN §6.8) */}
            <nav className="fixed inset-x-0 bottom-0 z-40 glass grid grid-cols-5 border-t border-line md:hidden" aria-label="Mobile">
                {[
                    ...NAV.slice(0, 3),
                    { label: 'Saved', href: auth.user ? '/account/saved' : '/login', icon: Heart, soon: false },
                    { label: 'Account', href: auth.user ? '/account' : '/login', icon: UserRound, soon: false },
                ].map((item) => {
                    const Icon = item.icon;
                    const content = (
                        <>
                            <Icon className="size-5" aria-hidden />
                            <span>{'short' in item && item.short ? item.short : item.label}</span>
                        </>
                    );
                    const cls = cn(
                        'flex h-16 flex-col items-center justify-center gap-0.5 text-[11px]',
                        item.soon ? 'text-ink-400/60' : 'text-ink-600',
                    );
                    return item.soon ? (
                        <span key={item.label} className={cls}>
                            {content}
                        </span>
                    ) : (
                        <Link key={item.label} href={item.href} className={cls}>
                            {content}
                        </Link>
                    );
                })}
            </nav>

            <CompareTray />
            <FlashToast />
        </div>
    );
}
