import { n as cn } from "./utils-Dwg57jGR.js";
import { Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/shared/pagination.tsx
function Pagination({ page }) {
	if (page.last_page <= 1) return page.total > 0 ? /* @__PURE__ */ jsxs("p", {
		className: "mt-3 text-sm text-ink-400",
		children: [page.total, " result(s)"]
	}) : null;
	return /* @__PURE__ */ jsxs("nav", {
		className: "mt-4 flex flex-wrap items-center justify-between gap-3 text-sm",
		"aria-label": "Pagination",
		children: [/* @__PURE__ */ jsxs("p", {
			className: "text-ink-400",
			children: [
				page.from,
				"–",
				page.to,
				" of ",
				page.total
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap gap-1",
			children: page.links.map((link, i) => {
				const label = link.label.replace("&laquo;", "‹").replace("&raquo;", "›");
				return link.url ? /* @__PURE__ */ jsx(Link, {
					href: link.url,
					preserveScroll: true,
					className: cn("inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-4 transition-colors duration-300", link.active ? "border-brand-700 bg-brand-700 font-semibold text-canvas" : "border-ink-900/12 bg-surface hover:border-brand-500 hover:text-brand-700"),
					dangerouslySetInnerHTML: { __html: label }
				}, i) : /* @__PURE__ */ jsx("span", {
					className: "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ink-900/[0.07] px-4 text-ink-400",
					dangerouslySetInnerHTML: { __html: label }
				}, i);
			})
		})]
	});
}
//#endregion
export { Pagination as t };

//# sourceMappingURL=pagination-SOEfAOZ_.js.map