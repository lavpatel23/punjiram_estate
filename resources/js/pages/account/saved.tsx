import { Head, Link } from '@inertiajs/react';
import { Heart } from 'lucide-react';

import { DeveloperCard } from '@/components/public/developer-card';
import { Reveal } from '@/components/public/page-hero';
import { ProjectCard } from '@/components/public/project-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import AccountLayout from '@/layouts/account-layout';
import type { DeveloperStrip, ProjectCardData } from '@/types/public';

export default function Saved({
    projects,
    developers,
}: {
    projects: ProjectCardData[];
    developers: (DeveloperStrip & { shortDescription: string | null; city: string | null })[];
}) {
    return (
        <AccountLayout title="Saved">
            <Head title="Saved" />
            {projects.length + developers.length === 0 ? (
                <EmptyState
                    icon={Heart}
                    title="Nothing saved yet"
                    description="Tap Save on any project or developer to keep it here."
                    action={
                        <Button asChild variant="secondary">
                            <Link href={route('properties.index')}>Browse projects</Link>
                        </Button>
                    }
                />
            ) : (
                <div className="space-y-14">
                    {projects.length > 0 && (
                        <section>
                            <h2 className="reveal-on-scroll mb-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900">
                                Projects <span className="text-ink-400">{projects.length}</span>
                            </h2>
                            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {projects.map((p) => (
                                    <Reveal key={p.id} as="li" className="flex">
                                        <ProjectCard project={p} className="w-full" />
                                    </Reveal>
                                ))}
                            </ul>
                        </section>
                    )}
                    {developers.length > 0 && (
                        <section>
                            <h2 className="reveal-on-scroll mb-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900">
                                Developers <span className="text-ink-400">{developers.length}</span>
                            </h2>
                            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {developers.map((d) => (
                                    <Reveal key={d.slug} as="li">
                                        <DeveloperCard developer={d} description={d.shortDescription} city={d.city} />
                                    </Reveal>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            )}
        </AccountLayout>
    );
}
