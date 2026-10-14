import { Head } from "@inertiajs/react";
import { jsx } from "react/jsx-runtime";
//#region resources/js/components/public/json-ld.tsx
/** Structured data for search engines, rendered into <head> (works with SSR). */
function JsonLd({ data }) {
	return /* @__PURE__ */ jsx(Head, { children: /* @__PURE__ */ jsx("script", {
		type: "application/ld+json",
		"head-key": "json-ld",
		children: JSON.stringify({
			"@context": "https://schema.org",
			...data
		})
	}) });
}
//#endregion
export { JsonLd as t };

//# sourceMappingURL=json-ld-CDsv_5us.js.map