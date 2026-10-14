import { n as cn } from "./utils-DDbszgiv.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/ui/label.tsx
function Label({ className, ...props }) {
	return /* @__PURE__ */ jsx("label", {
		className: cn("text-sm font-medium text-ink-900", className),
		...props
	});
}
//#endregion
//#region resources/js/components/ui/field.tsx
/** Label + control + validation message, wired for accessibility. */
function Field({ id, label, error, hint, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsx(Label, {
				htmlFor: id,
				children: label
			}),
			children,
			hint && !error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-ink-400",
				children: hint
			}),
			error && /* @__PURE__ */ jsx("p", {
				id: `${id}-error`,
				className: "text-xs text-red-600",
				role: "alert",
				children: error
			})
		]
	});
}
//#endregion
export { Field as t };

//# sourceMappingURL=field-DnPLCFvz.js.map