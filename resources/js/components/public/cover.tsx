import { useState } from 'react';

import { cn } from '@/lib/utils';

/** Shown wherever a project or developer has no photo yet, or its photo fails to load. */
export const PLACEHOLDER_IMAGE = '/images/property-placeholder.jpg';

type Variant = 'tower' | 'courtyard' | 'row' | 'arch';

/** A project / developer photo that falls back to the placeholder illustration when missing or broken. */
export function Cover({
    src,
    alt,
    priority = false,
    className,
}: {
    src?: string | null;
    alt: string;
    /** Kept for callers; the placeholder is one image for every slot. */
    variant?: Variant;
    priority?: boolean;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);
    const real = Boolean(src) && !failed;

    return (
        <img
            src={real ? src! : PLACEHOLDER_IMAGE}
            alt={real ? alt : ''}
            onError={() => setFailed(true)}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            className={cn('size-full object-cover', className)}
        />
    );
}
