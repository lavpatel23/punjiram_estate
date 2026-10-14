import { jsx, jsxs } from "react/jsx-runtime";
import { CircleAlert, CircleCheck } from "lucide-react";
//#region resources/js/components/admin/blockers.tsx
/** What still stops a record from being published. */
function Blockers({ blockers, readyText = "Ready to publish." }) {
	if (blockers.length === 0) return /* @__PURE__ */ jsxs("p", {
		className: "flex items-center gap-2 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800",
		children: [
			/* @__PURE__ */ jsx(CircleCheck, {
				className: "size-4 shrink-0",
				"aria-hidden": true
			}),
			" ",
			readyText
		]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-md bg-amber-50 p-3 text-sm text-amber-900",
		children: [/* @__PURE__ */ jsxs("p", {
			className: "mb-1 flex items-center gap-2 font-semibold",
			children: [/* @__PURE__ */ jsx(CircleAlert, {
				className: "size-4 shrink-0",
				"aria-hidden": true
			}), " Before publishing:"]
		}), /* @__PURE__ */ jsx("ul", {
			className: "ml-6 list-disc space-y-0.5",
			children: blockers.map((b) => /* @__PURE__ */ jsx("li", { children: b }, b))
		})]
	});
}
//#endregion
export { Blockers as t };

//# sourceMappingURL=blockers-lOlRFolx.js.map