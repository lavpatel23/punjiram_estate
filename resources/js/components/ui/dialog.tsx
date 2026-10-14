import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
    className,
    title,
    description,
    children,
    ...props
}: ComponentProps<typeof DialogPrimitive.Content> & { title: string; description?: string; children: ReactNode }) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink-900/40" />
            <DialogPrimitive.Content
                className={cn(
                    'fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-surface p-6 shadow-xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-card)]',
                    className,
                )}
                {...props}
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                        <DialogPrimitive.Title className="font-display text-lg font-semibold text-ink-900">{title}</DialogPrimitive.Title>
                        {description && (
                            <DialogPrimitive.Description className="mt-1 text-sm text-ink-400">{description}</DialogPrimitive.Description>
                        )}
                    </div>
                    <DialogPrimitive.Close
                        className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-400 transition-colors hover:bg-canvas hover:text-ink-900"
                        aria-label="Close"
                    >
                        <X className="size-5" />
                    </DialogPrimitive.Close>
                </div>
                {children}
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}
