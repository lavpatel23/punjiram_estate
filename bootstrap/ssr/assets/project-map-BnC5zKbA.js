import { jsx } from "react/jsx-runtime";
import { Suspense, lazy, useEffect, useState } from "react";
//#region resources/js/components/public/project-map.tsx
var LeafletMap = lazy(() => import("./leaflet-map-Clxt66F8.js"));
/** OpenStreetMap view. Leaflet needs `window`, so it only loads in the browser (SSR renders a placeholder). */
function ProjectMap({ points, boundary, className = "h-80" }) {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	const placeholder = /* @__PURE__ */ jsx("div", {
		className: `${className} animate-pulse rounded-[var(--radius-card)] bg-line`,
		"aria-hidden": true
	});
	if (!mounted || points.length === 0) return points.length === 0 ? null : placeholder;
	return /* @__PURE__ */ jsx(Suspense, {
		fallback: placeholder,
		children: /* @__PURE__ */ jsx(LeafletMap, {
			points,
			boundary,
			className
		})
	});
}
//#endregion
export { ProjectMap as t };

//# sourceMappingURL=project-map-BnC5zKbA.js.map