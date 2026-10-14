import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 ease-[var(--ease-out-soft)] active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                primary: 'bg-brand-700 text-canvas hover:-translate-y-0.5 hover:bg-brand-900 hover:shadow-[0_14px_30px_-14px_rgb(18_38_25/0.55)]',
                secondary: 'border border-ink-900/12 bg-surface text-ink-900 hover:border-ink-900/25 hover:bg-canvas',
                ghost: 'text-ink-600 hover:bg-ink-900/[0.05] hover:text-ink-900',
                accent: 'bg-accent-500 text-ink-900 hover:brightness-95',
                danger: 'bg-red-700 text-white hover:bg-red-800',
                link: 'rounded-none text-brand-700 underline-offset-4 hover:underline',
            },
            size: {
                sm: 'h-9 px-4',
                md: 'h-11 px-5',
                lg: 'h-13 px-7 text-base',
                icon: 'size-11',
            },
        },
        defaultVariants: { variant: 'primary', size: 'md' },
    },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
