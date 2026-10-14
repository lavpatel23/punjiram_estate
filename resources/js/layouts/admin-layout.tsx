import { Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronsUpDown, ExternalLink, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { sectionFor, visibleNav } from '@/components/admin/nav';
import { FlashToast } from '@/components/shared/flash-toast';
import { Logo } from '@/components/shared/logo';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface Crumb {
    label: string;
    href?: string;
}

interface Props {
    title: string;
    /** Defaults to "<section> / <title>" from the nav item the URL belongs to. */
    breadcrumbs?: Crumb[];
    /** Where the round back button goes; defaults to the section index when on a detail page. */
    back?: string | null;
    actions?: ReactNode;
    children: ReactNode;
}

export default function AdminLayout({ title, breadcrumbs, back, actions, children }: Props) {
    const page = usePage();
    const path = page.url.split('?')[0];
    const [open, setOpen] = useState(false);
    const section = sectionFor(path);
    const isDetail = !!section && path !== section.href;

    const crumbs: Crumb[] =
        breadcrumbs ??
        (section && section.label !== title
            ? [{ label: section.label, href: isDetail ? section.href : undefined }, { label: title }]
            : [{ label: title }]);
    const backHref = back === undefined ? (isDetail ? section?.href : null) : back;

    return (
        <div className="min-h-screen bg-[#f1f2f4] p-0 lg:p-3">
            <div className="lg:grid lg:grid-cols-[256px_1fr] lg:gap-3">
                <aside className="hidden lg:sticky lg:top-3 lg:block lg:h-[calc(100vh-1.5rem)]">
                    <Sidebar path={path} />
                </aside>

                {open && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <button className="absolute inset-0 bg-ink-900/40" onClick={() => setOpen(false)} aria-label="Close menu" />
                        <aside className="relative h-full w-72 p-2">
                            <button onClick={() => setOpen(false)} className="absolute right-5 top-6 z-10 text-ink-400" aria-label="Close menu">
                                <X className="size-5" />
                            </button>
                            <Sidebar path={path} onNavigate={() => setOpen(false)} />
                        </aside>
                    </div>
                )}

                <div className="flex min-h-screen min-w-0 flex-col bg-surface lg:min-h-[calc(100vh-1.5rem)] lg:rounded-2xl lg:border lg:border-line">
                    <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:rounded-t-2xl lg:px-6">
                        <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
                            <Menu className="size-5 text-ink-900" />
                        </button>
                        {backHref && (
                            <Link
                                href={backHref}
                                className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink-600 hover:bg-canvas hover:text-ink-900"
                                aria-label="Back"
                            >
                                <ChevronLeft className="size-4" />
                            </Link>
                        )}
                        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
                            <ol className="flex min-w-0 items-center gap-2 text-sm">
                                {crumbs.map((c, i) => {
                                    const last = i === crumbs.length - 1;
                                    return (
                                        <li key={i} className={cn('flex min-w-0 items-center gap-2', !last && 'hidden sm:flex')}>
                                            {c.href && !last ? (
                                                <Link href={c.href} className="truncate text-ink-400 hover:text-ink-900">
                                                    {c.label}
                                                </Link>
                                            ) : (
                                                <span
                                                    className={cn('truncate', last ? 'font-semibold text-ink-900' : 'text-ink-400')}
                                                    aria-current={last ? 'page' : undefined}
                                                >
                                                    {c.label}
                                                </span>
                                            )}
                                            {!last && <span className="text-ink-400">/</span>}
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                        <Link
                            href={route('home')}
                            className="hidden size-9 place-items-center rounded-full border border-line text-ink-400 hover:bg-canvas hover:text-ink-900 sm:grid"
                            title="View site"
                            aria-label="View site"
                        >
                            <ExternalLink className="size-4" />
                        </Link>
                    </header>
                    <main className="w-full flex-1 p-4 md:p-6">{children}</main>
                </div>
            </div>
            <FlashToast />
        </div>
    );
}

function Sidebar({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
    const { auth } = usePage().props;
    const [query, setQuery] = useState('');
    const search = useRef<HTMLInputElement>(null);
    const groups = useMemo(() => visibleNav(auth.user?.permissions ?? [], auth.user?.roles ?? []), [auth.user]);
    const active = sectionFor(path);
    const needle = query.trim().toLowerCase();
    const filtered = needle
        ? groups.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(needle)) })).filter((g) => g.items.length)
        : groups;

    // "/" focuses the menu search, like the reference design.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) && !target.isContentEditable) {
                e.preventDefault();
                search.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const first = filtered.flatMap((g) => g.items).find((i) => !i.soon);
    const initials = (auth.user?.name ?? '?')
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <div className="flex h-full flex-col rounded-2xl border border-line bg-surface">
            <div className="px-5 pb-3 pt-5">
                <Link href={route('admin.dashboard')} onClick={onNavigate}>
                    <Logo />
                </Link>
            </div>
            <div className="px-4 pb-2">
                <label className="flex h-10 items-center gap-2 rounded-[var(--radius-field)] border border-line bg-surface px-3 text-sm focus-within:border-brand-500">
                    <Search className="size-4 text-ink-400" aria-hidden />
                    <input
                        ref={search}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && first) {
                                router.visit(first.href);
                                setQuery('');
                            }
                            if (e.key === 'Escape') setQuery('');
                        }}
                        placeholder="Search now"
                        className="min-w-0 flex-1 bg-transparent text-ink-900 outline-none placeholder:text-ink-400"
                        aria-label="Search the menu"
                    />
                    <kbd className="rounded border border-line px-1.5 text-[11px] text-ink-400">/</kbd>
                </label>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Admin">
                {filtered.map((group, gi) => (
                    <div key={group.label} className={cn('py-2', gi > 0 && 'border-t border-line')}>
                        <p className="px-3 pb-1 pt-1 text-[11px] font-medium uppercase tracking-wider text-ink-400">{group.label}</p>
                        <ul className="space-y-0.5">
                            {group.items.map(({ label, href, icon: Icon, soon }) => (
                                <li key={href}>
                                    {soon ? (
                                        <span
                                            className="flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm text-ink-400/70"
                                            title="Coming in a later stage"
                                        >
                                            <Icon className="size-4" /> {label}
                                            <span className="ml-auto rounded-full bg-canvas px-1.5 text-[10px]">soon</span>
                                        </span>
                                    ) : (
                                        <Link
                                            href={href}
                                            onClick={onNavigate}
                                            className={cn(
                                                'flex items-center gap-3 rounded-[10px] border px-3 py-2 text-sm transition-colors',
                                                active?.href === href
                                                    ? 'border-line bg-surface font-semibold text-ink-900 shadow-[0_1px_3px_rgb(11_27_43/0.08)] [&_svg]:text-brand-500'
                                                    : 'border-transparent text-ink-600 hover:bg-canvas hover:text-ink-900',
                                            )}
                                        >
                                            <Icon className="size-4" /> {label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
                {filtered.length === 0 && <p className="px-3 py-4 text-sm text-ink-400">Nothing matches “{query}”.</p>}
            </nav>

            <div className="p-3">
                <Popover>
                    <PopoverTrigger className="flex w-full items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:bg-canvas">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                            {initials}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink-900">{auth.user?.name}</span>
                            <span className="block truncate text-xs text-ink-400">{auth.user?.email}</span>
                        </span>
                        <ChevronsUpDown className="size-4 text-ink-400" />
                    </PopoverTrigger>
                    <PopoverContent side="top" align="start" className="w-60 p-1.5">
                        <Link href={route('account.profile')} className="flex items-center gap-2 rounded-md px-2.5 py-2 hover:bg-canvas">
                            <UserRound className="size-4" /> Your account & password
                        </Link>
                        <Link href={route('home')} className="flex items-center gap-2 rounded-md px-2.5 py-2 hover:bg-canvas">
                            <ExternalLink className="size-4" /> View public site
                        </Link>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-red-700 hover:bg-red-50"
                        >
                            <LogOut className="size-4" /> Sign out
                        </Link>
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    );
}
