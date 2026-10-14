import { Head } from '@inertiajs/react';

/** Structured data for search engines, rendered into <head> (works with SSR). */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
    return (
        <Head>
            <script type="application/ld+json" head-key="json-ld">
                {JSON.stringify({ '@context': 'https://schema.org', ...data })}
            </script>
        </Head>
    );
}
