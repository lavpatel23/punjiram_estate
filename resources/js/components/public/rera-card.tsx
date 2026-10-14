import { ExternalLink, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { VerificationBadge } from '@/components/shared/verification-badge';
import { formatDate, formatMonth } from '@/lib/utils';
import type { VerificationStatus } from '@/types';
import type { Source } from '@/types/public';

interface Props {
    number: string;
    status: VerificationStatus;
    source: Source;
    registeredOn: string | null;
    originalCompletion: string | null;
    revisedCompletion: string | null;
    actualCompletion: string | null;
    extensions: number;
    qprFiled: number | null;
    qprRequired: number | null;
}

/** RERA verification card (DESIGN §6.4). The QR code points to the official portal page, not to a file. */
export function ReraCard(props: Props) {
    const rows = [
        ['Registered on', formatDate(props.registeredOn)],
        ['Original completion', props.originalCompletion ? formatMonth(props.originalCompletion) : 'Being confirmed'],
        ...(props.revisedCompletion ? [['Revised completion', formatMonth(props.revisedCompletion)]] : []),
        ...(props.actualCompletion ? [['Completed (BU / OC)', formatMonth(props.actualCompletion)]] : []),
        ['Extensions', String(props.extensions)],
        ...(props.qprRequired ? [['Quarterly reports', `${props.qprFiled ?? 0} of ${props.qprRequired} filed`]] : []),
    ];

    return (
        <div className="overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-card)]">
            <div className="flex items-start justify-between gap-5 bg-brand-50/70 p-6 md:p-8">
                <div className="min-w-0">
                    <p className="flex items-center gap-2.5 text-sm font-semibold text-brand-700">
                        <span className="grid size-8 place-items-center rounded-full bg-brand-700 text-canvas">
                            <ShieldCheck className="size-4" aria-hidden />
                        </span>
                        RERA registration
                    </p>
                    <p className="mt-4 break-all font-mono text-base leading-snug text-ink-900 md:text-lg">{props.number}</p>
                    <div className="mt-3">
                        <VerificationBadge status={props.status} source={props.source} size="md" />
                    </div>
                </div>
                {props.source.url && (
                    <div
                        className="hidden shrink-0 rounded-[18px] bg-white p-2.5 shadow-[var(--shadow-card)] sm:block"
                        title="Scan to open the official GujRERA page"
                    >
                        <QRCodeSVG value={props.source.url} size={88} level="M" />
                    </div>
                )}
            </div>
            <dl className="grid grid-cols-2 gap-x-6 px-6 md:px-8">
                {rows.map(([label, value]) => (
                    <div key={label} className="min-w-0 border-t border-ink-900/[0.07] py-4">
                        <dt className="text-xs text-ink-400">{label}</dt>
                        <dd className="mt-1 break-words font-display text-lg font-semibold tracking-tight text-ink-900 tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>
            <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-ink-900/[0.07] px-6 py-3 text-sm text-ink-400 md:px-8">
                <span>Last checked {formatDate(props.source.checkedAt)}</span>
                {props.source.url && (
                    <a
                        href={props.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline"
                    >
                        View on GujRERA <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                )}
            </p>
        </div>
    );
}
