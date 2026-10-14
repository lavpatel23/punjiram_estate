import { Award } from 'lucide-react';

import { cn } from '@/lib/utils';

const SIZES = {
    // The small seal drops "out of 100" — the line beside it already says what the number is.
    sm: { box: 'size-[88px]', number: 'text-[32px]', word: 'text-[8px] tracking-[.16em] bottom-[15%]', icon: 'size-3.5 top-2.5', out: null },
    lg: { box: 'size-[150px]', number: 'text-[58px]', word: 'text-[10px] tracking-[.18em] bottom-[13%]', icon: 'size-5 top-5', out: 'text-[11px]' },
};

/**
 * The PUNJIRAM Score as a mark of its own — a stamped seal in ink and gold rather than another
 * green panel, because it is the one thing on the page we put our name to.
 */
export function ScoreSeal({ score, size = 'lg', className }: { score: number; size?: keyof typeof SIZES; className?: string }) {
    const s = SIZES[size];

    return (
        <span
            className={cn(
                'relative grid shrink-0 place-items-center rounded-full bg-ink-900 text-canvas shadow-[0_18px_40px_-18px_rgb(31_31_27/0.65)]',
                s.box,
                className,
            )}
            role="img"
            aria-label={`PUNJIRAM Score ${score} out of 100`}
        >
            {/* The stamped edge: a solid gold rim and a dashed inner ring. */}
            <span className="absolute inset-0 rounded-full ring-1 ring-accent-500/70" aria-hidden />
            <span className="absolute inset-[7px] rounded-full border border-dashed border-accent-500/35" aria-hidden />
            <Award className={cn('absolute text-accent-500', s.icon)} aria-hidden />
            <span className="flex flex-col items-center leading-none">
                <span className={cn('font-display font-semibold tracking-[-0.04em]', s.number)}>{score}</span>
                {s.out && <span className={cn('mt-0.5 text-canvas/55', s.out)}>out of 100</span>}
            </span>
            <span className={cn('absolute font-semibold uppercase text-accent-500', s.word)}>Punjiram</span>
        </span>
    );
}
