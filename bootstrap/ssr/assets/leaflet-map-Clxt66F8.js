import { jsx, jsxs } from "react/jsx-runtime";
import { CircleMarker, MapContainer, Polygon, Popup, TileLayer } from "react-leaflet";
//#region resources/js/components/public/leaflet-map.tsx
function LeafletMap({ points, boundary, className }) {
	const center = [points.reduce((s, p) => s + p.lat, 0) / points.length, points.reduce((s, p) => s + p.lng, 0) / points.length];
	return /* @__PURE__ */ jsxs(MapContainer, {
		center,
		zoom: points.length > 1 ? 11 : 16,
		scrollWheelZoom: false,
		className: `${className} z-0 rounded-[var(--radius-card)]`,
		children: [
			/* @__PURE__ */ jsx(TileLayer, {
				attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors",
				url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
			}),
			boundary && boundary.length > 2 && /* @__PURE__ */ jsx(Polygon, {
				positions: boundary.map((p) => [p.lat, p.lng]),
				pathOptions: {
					color: "#1e3b2c",
					weight: 2,
					fillOpacity: .15
				}
			}),
			points.map((p) => /* @__PURE__ */ jsx(CircleMarker, {
				center: [p.lat, p.lng],
				radius: 8,
				pathOptions: {
					color: "#1e3b2c",
					fillColor: "#2d5a43",
					fillOpacity: .9
				},
				children: /* @__PURE__ */ jsx(Popup, { children: p.href ? /* @__PURE__ */ jsx("a", {
					href: p.href,
					children: p.label
				}) : p.label })
			}, `${p.lat}-${p.lng}-${p.label}`))
		]
	});
}
//#endregion
export { LeafletMap as default };

//# sourceMappingURL=leaflet-map-Clxt66F8.js.map