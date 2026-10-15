import { n as cn } from "./utils-Dwg57jGR.js";
import { jsx } from "react/jsx-runtime";
import { useState } from "react";
//#region resources/js/components/public/cover.tsx
/** Shown wherever a project or developer has no photo yet, or its photo fails to load. */
var PLACEHOLDER_IMAGE = "/images/property-placeholder.jpg";
/** A project / developer photo that falls back to the placeholder illustration when missing or broken. */
function Cover({ src, alt, priority = false, className }) {
	const [failed, setFailed] = useState(false);
	const real = Boolean(src) && !failed;
	return /* @__PURE__ */ jsx("img", {
		src: real ? src : PLACEHOLDER_IMAGE,
		alt: real ? alt : "",
		onError: () => setFailed(true),
		loading: priority ? "eager" : "lazy",
		fetchPriority: priority ? "high" : void 0,
		className: cn("size-full object-cover", className)
	});
}
//#endregion
export { Cover as t };

//# sourceMappingURL=cover-D8mDTUBN.js.map