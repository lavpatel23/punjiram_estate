import { n as sectionFor } from "./admin-layout-BcvMy8TI.js";
import { usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/admin/page-header.tsx
/** Page title with an icon tile (reference design), optional description and actions. */
function PageHeader({ title, description, actions, icon, media, children }) {
	const { url } = usePage();
	const Icon = icon ?? sectionFor(url.split("?")[0])?.icon;
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex min-w-0 items-start gap-4",
			children: [media ?? (Icon && /* @__PURE__ */ jsx("span", {
				className: "grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500",
				"aria-hidden": true,
				children: /* @__PURE__ */ jsx(Icon, { className: "size-6" })
			})), /* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "truncate text-xl font-bold sm:text-2xl",
						children: title
					}),
					description && /* @__PURE__ */ jsx("div", {
						className: "mt-1 text-sm text-ink-400",
						children: description
					}),
					children
				]
			})]
		}), actions && /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap gap-2",
			children: actions
		})]
	});
}
//#endregion
export { PageHeader as t };

//# sourceMappingURL=page-header-CuNkc8jc.js.map