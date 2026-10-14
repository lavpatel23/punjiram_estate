import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

import { ArchitectureArt } from '@/components/public/architecture-art';
import { FlashToast } from '@/components/shared/flash-toast';
import { Logo } from '@/components/shared/logo';

export default function AuthLayout({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    return (
        <div className="grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <main className="flex min-w-0 flex-col px-6 py-6 sm:px-10 lg:py-8">
                <Link href={route('home')} aria-label="PUNJIRAM home" className="inline-flex min-h-11 w-fit animate-rise items-center">
                    <Logo />
                </Link>
                <div className="flex flex-1 items-center justify-center py-10">
                    <div className="w-full max-w-[420px]">
                        <h1 className="animate-rise font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] text-ink-900 [animation-delay:.08s] sm:text-[52px]">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-4 animate-rise text-[17px] leading-relaxed text-ink-600 [animation-delay:.16s]">{description}</p>
                        )}
                        <div className="mt-9 animate-rise [animation-delay:.24s] [&_button[type=submit]]:h-12 [&_button[type=submit]]:text-[15px]">
                            {children}
                        </div>
                    </div>
                </div>
                <p className="text-xs text-ink-600">RERA data is sourced from the official GujRERA portal and reviewed before publishing.</p>
            </main>

            <aside className="relative hidden p-4 lg:block">
                <div className="sticky top-4 flex h-[calc(100vh-2rem)] animate-rise flex-col overflow-hidden rounded-[40px] bg-brand-700 text-canvas [animation-delay:.1s]">
                    <div className="relative min-h-0 flex-1 overflow-hidden">
                        <div className="absolute inset-0 animate-settle opacity-90">
                            <ArchitectureArt variant="tower" />
                        </div>
                        <div className="glass absolute left-8 top-8 w-[250px] animate-rise rounded-[20px] p-4 text-ink-900 shadow-[0_24px_50px_-24px_rgb(31_31_27/0.4)] [animation-delay:.6s]">
                            <div className="animate-floaty">
                                <p className="flex items-center gap-2 text-[13px] font-semibold text-brand-700">
                                    <ShieldCheck className="size-4" aria-hidden /> Every home tied to its RERA registration
                                </p>
                                <p className="mt-2 text-xs leading-normal text-ink-600">The source is shown for every fact.</p>
                            </div>
                        </div>
                    </div>
                    <div className="relative px-10 pb-10 pt-9">
                        <p className="font-display text-[44px] font-semibold leading-[0.98] tracking-[-0.04em] text-canvas xl:text-[56px]">
                            Know the builder
                            <br />
                            before the home.
                        </p>
                        <p className="mt-5 max-w-md leading-relaxed text-canvas/85">
                            Every project on PUNJIRAM links to its RERA registration and the developer's full track record — with the source shown for
                            every fact.
                        </p>
                        <p className="mt-6 text-sm text-canvas/75">Ahmedabad · Gujarat</p>
                    </div>
                </div>
            </aside>
            <FlashToast />
        </div>
    );
}
