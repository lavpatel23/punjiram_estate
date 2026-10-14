import { n as cn } from "./utils-DDbszgiv.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
//#region resources/js/components/ui/dialog.tsx
var Dialog = DialogPrimitive.Root;
var DialogTrigger = DialogPrimitive.Trigger;
function DialogContent({ className, title, description, children, ...props }) {
	return /* @__PURE__ */ jsxs(DialogPrimitive.Portal, { children: [/* @__PURE__ */ jsx(DialogPrimitive.Overlay, { className: "fixed inset-0 z-50 bg-ink-900/40" }), /* @__PURE__ */ jsxs(DialogPrimitive.Content, {
		className: cn("fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-surface p-6 shadow-xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-card)]", className),
		...props,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-4 flex items-start justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(DialogPrimitive.Title, {
				className: "font-display text-lg font-semibold text-ink-900",
				children: title
			}), description && /* @__PURE__ */ jsx(DialogPrimitive.Description, {
				className: "mt-1 text-sm text-ink-400",
				children: description
			})] }), /* @__PURE__ */ jsx(DialogPrimitive.Close, {
				className: "-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-400 transition-colors hover:bg-canvas hover:text-ink-900",
				"aria-label": "Close",
				children: /* @__PURE__ */ jsx(X, { className: "size-5" })
			})]
		}), children]
	})] });
}
//#endregion
export { DialogContent as n, DialogTrigger as r, Dialog as t };

//# sourceMappingURL=dialog-CTjJLkOd.js.map