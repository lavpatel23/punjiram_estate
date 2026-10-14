import { Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/public/breadcrumbs.tsx
function Breadcrumbs({ items }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		className: "animate-rise text-sm text-ink-400",
		children: /* @__PURE__ */ jsxs("ol", {
			className: "flex flex-wrap items-center gap-2",
			children: [/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
				href: route("home"),
				className: "transition-colors hover:text-brand-700",
				children: "Home"
			}) }), items.map((c) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					children: "/"
				}), c.href ? /* @__PURE__ */ jsx(Link, {
					href: c.href,
					className: "transition-colors hover:text-brand-700",
					children: c.label
				}) : /* @__PURE__ */ jsx("span", {
					"aria-current": "page",
					className: "text-ink-900",
					children: c.label
				})]
			}, c.label))]
		})
	});
}
//#endregion
export { Breadcrumbs as t };

//# sourceMappingURL=breadcrumbs-uaxmwD8s.js.map