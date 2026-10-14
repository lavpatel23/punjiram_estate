import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Check, MessageSquare } from 'lucide-react';

import { EmptyState } from '@/components/shared/empty-state';
import AccountLayout from '@/layouts/account-layout';
import { cn, formatDate } from '@/lib/utils';

interface Enquiry {
    id: string;
    type: string;
    project: string | null;
    projectSlug: string | null;
    sentAt: string | null;
    progress: string;
    visit: { date: string | null; slot: string; confirmedFor: string | null } | null;
}

const STEPS = ['Received by PUNJIRAM', 'Shared with the developer', 'Site visit confirmed', 'Closed'];

export default function Enquiries({ enquiries }: { enquiries: Enquiry[] }) {
    return (
        <AccountLayout title="Your enquiries">
            <Head title="Your enquiries" />
            {enquiries.length === 0 ? (
                <EmptyState
                    icon={MessageSquare}
                    title="No enquiries yet"
                    description="Enquiries and site-visit requests you send while signed in appear here."
                />
            ) : (
                <ul className="space-y-4">
                    {enquiries.map((e) => {
                        const steps = STEPS.filter((s) => e.type === 'site_visit' || s !== 'Site visit confirmed');
                        return (
                            <li key={e.id} className="reveal-on-scroll rounded-[28px] border border-ink-900/[0.07] bg-surface p-5 sm:p-7">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                                            {e.type === 'site_visit' ? 'Site visit request' : 'Enquiry'}
                                        </p>
                                        {e.projectSlug ? (
                                            <Link
                                                href={route('projects.show', e.projectSlug)}
                                                className="mt-1 inline-block font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900 transition-colors hover:text-brand-700"
                                            >
                                                {e.project}
                                            </Link>
                                        ) : (
                                            <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900">{e.project}</p>
                                        )}
                                        {e.visit && (
                                            <p className="mt-2 inline-flex items-center gap-2 text-[15px] text-ink-600">
                                                <CalendarDays className="size-4 text-brand-700" aria-hidden />
                                                {e.visit.confirmedFor
                                                    ? `Confirmed for ${new Date(e.visit.confirmedFor).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`
                                                    : `Requested ${formatDate(e.visit.date)}, ${e.visit.slot}`}
                                            </p>
                                        )}
                                    </div>
                                    <p className="shrink-0 text-sm text-ink-600">Sent {formatDate(e.sentAt)}</p>
                                </div>
                                <ol className="mt-6 grid gap-3 sm:flex sm:gap-0" aria-label="Progress">
                                    {steps.map((s, i) => {
                                        const reached = STEPS.indexOf(s) <= STEPS.indexOf(e.progress);
                                        const current = s === e.progress;
                                        return (
                                            <li key={s} className="flex items-center gap-2.5 sm:flex-1 sm:flex-col sm:items-start">
                                                <span className="flex items-center sm:w-full">
                                                    <span
                                                        className={cn(
                                                            'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-500',
                                                            reached ? 'border-brand-700 bg-brand-700 text-canvas' : 'border-ink-900/15 bg-surface',
                                                            current && 'ring-4 ring-brand-100',
                                                        )}
                                                    >
                                                        {reached && <Check className="size-3.5" aria-hidden />}
                                                    </span>
                                                    {i < steps.length - 1 && (
                                                        <span
                                                            className={cn(
                                                                'mx-2 hidden h-0.5 flex-1 rounded-full sm:block',
                                                                reached ? 'bg-brand-700/40' : 'bg-ink-900/10',
                                                            )}
                                                            aria-hidden
                                                        />
                                                    )}
                                                </span>
                                                <span className={cn('text-sm sm:pr-3', reached ? 'font-semibold text-ink-900' : 'text-ink-600')}>
                                                    {s}
                                                    <span className="sr-only">{reached ? ' (done)' : ' (not yet)'}</span>
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </li>
                        );
                    })}
                </ul>
            )}
        </AccountLayout>
    );
}
