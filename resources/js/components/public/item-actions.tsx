import { Link, router, usePage } from '@inertiajs/react';
import { GitCompareArrows, Heart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Kind = 'project' | 'developer';
const plural = (k: Kind) => (k === 'project' ? 'projects' : 'developers');

/** Add to / remove from the compare tray (session — no account needed). */
export function CompareButton({ kind, slug, compact = false, className }: { kind: Kind; slug: string; compact?: boolean; className?: string }) {
    const { compare } = usePage().props;
    const active = compare[kind].some((i) => i.slug === slug);

    return (
        <Button
            type="button"
            variant={active ? 'secondary' : 'ghost'}
            size={compact ? 'sm' : 'md'}
            aria-pressed={active}
            className={cn(active && 'border-brand-500 text-brand-700', className)}
            onClick={() => router.post(route('compare.toggle', [plural(kind), slug]), {}, { preserveScroll: true, preserveState: true })}
        >
            <GitCompareArrows /> {active ? 'Comparing' : 'Compare'}
        </Button>
    );
}

/** Save to the buyer's account; guests are sent to sign in. */
export function SaveButton({ kind, slug, compact = false, className }: { kind: Kind; slug: string; compact?: boolean; className?: string }) {
    const { auth, saved } = usePage().props;
    const active = !!saved?.[kind].includes(slug);

    if (!auth.user) {
        return (
            <Button asChild variant="ghost" size={compact ? 'sm' : 'md'} className={className}>
                <Link href={route('login')}>
                    <Heart /> Save
                </Link>
            </Button>
        );
    }

    return (
        <Button
            type="button"
            variant="ghost"
            size={compact ? 'sm' : 'md'}
            aria-pressed={active}
            className={className}
            onClick={() => router.post(route('saved.toggle', [plural(kind), slug]), {}, { preserveScroll: true, preserveState: true })}
        >
            <Heart className={cn(active && 'fill-red-500 text-red-500')} /> {active ? 'Saved' : 'Save'}
        </Button>
    );
}
