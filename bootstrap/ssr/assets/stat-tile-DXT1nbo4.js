import { n as cn } from "./utils-DDbszgiv.js";
import { t as Card } from "./card-Ci2ngwZu.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/shared/stat-tile.tsx
function StatTile({ label, value, hint, icon: Icon, className }) {
	return /* @__PURE__ */ jsxs(Card, {
		className: cn("flex items-start gap-3 rounded-[22px] p-5", className),
		children: [Icon && /* @__PURE__ */ jsx("span", {
			className: "rounded-lg bg-brand-50 p-2 text-brand-700",
			children: /* @__PURE__ */ jsx(Icon, {
				className: "size-5",
				"aria-hidden": true
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-ink-400",
					children: label
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-1 font-display text-[30px] font-semibold leading-none tracking-tight text-ink-900",
					children: value
				}),
				hint && /* @__PURE__ */ jsx("p", {
					className: "mt-0.5 text-xs text-ink-400",
					children: hint
				})
			]
		})]
	});
}
//#endregion
export { StatTile as t };

//# sourceMappingURL=stat-tile-DXT1nbo4.js.map