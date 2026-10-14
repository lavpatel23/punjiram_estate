import { lazy, Suspense, useEffect, useState } from 'react';

export interface MapPoint {
    lat: number;
    lng: number;
    label: string;
    href?: string;
}

const LeafletMap = lazy(() => import('@/components/public/leaflet-map'));

/** OpenStreetMap view. Leaflet needs `window`, so it only loads in the browser (SSR renders a placeholder). */
export function ProjectMap({
    points,
    boundary,
    className = 'h-80',
}: {
    points: MapPoint[];
    boundary?: { lat: number; lng: number }[];
    className?: string;
}) {
    const [mounted, setMounted] = useState(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client mount flag for a browser-only library
    useEffect(() => setMounted(true), []);

    const placeholder = <div className={`${className} animate-pulse rounded-[var(--radius-card)] bg-line`} aria-hidden />;

    if (!mounted || points.length === 0) {
        return points.length === 0 ? null : placeholder;
    }

    return (
        <Suspense fallback={placeholder}>
            <LeafletMap points={points} boundary={boundary} className={className} />
        </Suspense>
    );
}
