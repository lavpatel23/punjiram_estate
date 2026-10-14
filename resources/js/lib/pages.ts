import type { ResolvedComponent } from '@inertiajs/react';

const pages = import.meta.glob<{ default: ResolvedComponent }>('../pages/**/*.tsx');

/** Resolve an Inertia page name such as "public/home" to its lazily-loaded component. */
export async function resolvePage(name: string): Promise<ResolvedComponent> {
    const loader = pages[`../pages/${name}.tsx`];

    if (!loader) {
        throw new Error(`Inertia page not found: ${name}`);
    }

    return (await loader()).default;
}

export function pageTitle(title: string, appName: string): string {
    return title ? `${title} · ${appName}` : appName;
}
