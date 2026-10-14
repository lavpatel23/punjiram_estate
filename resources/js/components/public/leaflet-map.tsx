import 'leaflet/dist/leaflet.css';

import { CircleMarker, MapContainer, Polygon, Popup, TileLayer } from 'react-leaflet';

import type { MapPoint } from '@/components/public/project-map';

export default function LeafletMap({
    points,
    boundary,
    className,
}: {
    points: MapPoint[];
    boundary?: { lat: number; lng: number }[];
    className: string;
}) {
    const center: [number, number] = [points.reduce((s, p) => s + p.lat, 0) / points.length, points.reduce((s, p) => s + p.lng, 0) / points.length];

    return (
        <MapContainer
            center={center}
            zoom={points.length > 1 ? 11 : 16}
            scrollWheelZoom={false}
            className={`${className} z-0 rounded-[var(--radius-card)]`}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {boundary && boundary.length > 2 && (
                <Polygon positions={boundary.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#1e3b2c', weight: 2, fillOpacity: 0.15 }} />
            )}
            {points.map((p) => (
                <CircleMarker
                    key={`${p.lat}-${p.lng}-${p.label}`}
                    center={[p.lat, p.lng]}
                    radius={8}
                    pathOptions={{ color: '#1e3b2c', fillColor: '#2d5a43', fillOpacity: 0.9 }}
                >
                    <Popup>{p.href ? <a href={p.href}>{p.label}</a> : p.label}</Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
