import { n as cn } from "./utils-Dwg57jGR.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/admin/tabs.tsx
/** Segmented pill tabs for editor screens; keyboard reachable buttons with aria-selected. */
function Tabs({ tabs, value, onChange }) {
	return /* @__PURE__ */ jsx("div", {
		className: "mb-5 overflow-x-auto",
		children: /* @__PURE__ */ jsx("div", {
			role: "tablist",
			className: "inline-flex min-w-full gap-1 rounded-xl bg-canvas p-1 sm:min-w-0",
			children: tabs.map((tab) => /* @__PURE__ */ jsxs("button", {
				role: "tab",
				type: "button",
				"aria-selected": value === tab.key,
				onClick: () => onChange(tab.key),
				className: cn("flex shrink-0 items-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-medium transition-colors", value === tab.key ? "bg-surface text-ink-900 shadow-[0_1px_3px_rgb(11_27_43/0.10)]" : "text-ink-400 hover:text-ink-900"),
				children: [tab.label, tab.count !== void 0 && /* @__PURE__ */ jsx("span", {
					className: cn("rounded-full px-1.5 text-xs", value === tab.key ? "bg-brand-50 text-brand-700" : "bg-surface text-ink-600"),
					children: tab.count
				})]
			}, tab.key))
		})
	});
}
//#endregion
export { Tabs as t };

//# sourceMappingURL=tabs-PKLyT5T4.js.map