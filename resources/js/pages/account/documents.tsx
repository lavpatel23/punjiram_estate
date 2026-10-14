import { Head } from '@inertiajs/react';
import { FileText } from 'lucide-react';

import { EmptyState } from '@/components/shared/empty-state';
import { VerificationBadge } from '@/components/shared/verification-badge';
import AccountLayout from '@/layouts/account-layout';
import type { VerificationStatus } from '@/types';

export default function Documents({
    documents,
}: {
    documents: { title: string; type: string | null; project: string | null; url: string | null; verification: VerificationStatus }[];
}) {
    return (
        <AccountLayout title="Documents">
            <Head title="Documents" />
            {documents.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No documents yet"
                    description="Price sheets and other documents for registered buyers appear here for projects you save or enquire about."
                />
            ) : (
                <ul className="overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface">
                    {documents.map((d) => (
                        <li
                            key={d.title + d.project}
                            className="reveal-on-scroll flex flex-col gap-3 border-b border-ink-900/[0.07] px-5 py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:px-7"
                        >
                            <div className="flex min-w-0 items-center gap-4">
                                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-700/[0.07] text-brand-700">
                                    <FileText className="size-[18px]" aria-hidden />
                                </span>
                                <div className="min-w-0">
                                    <p className="font-display text-lg font-semibold tracking-tight text-ink-900">
                                        {d.url ? (
                                            <a href={d.url} className="text-brand-700 underline-offset-4 hover:underline">
                                                {d.title}
                                            </a>
                                        ) : (
                                            d.title
                                        )}
                                    </p>
                                    <p className="mt-0.5 text-sm text-ink-600">
                                        {d.type} · {d.project}
                                    </p>
                                </div>
                            </div>
                            <VerificationBadge status={d.verification} />
                        </li>
                    ))}
                </ul>
            )}
        </AccountLayout>
    );
}
