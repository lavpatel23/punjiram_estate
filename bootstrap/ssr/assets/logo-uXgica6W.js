import { n as cn } from "./utils-Dwg57jGR.js";
import { usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { CheckCircle2, TriangleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
//#region resources/js/components/shared/flash-toast.tsx
/** Shows the session flash message (success / error) sent with the page. */
function FlashToast() {
	const { flash } = usePage().props;
	const message = flash.success ?? flash.error;
	const isError = !flash.success && !!flash.error;
	const [dismissed, setDismissed] = useState(null);
	useEffect(() => {
		if (!message) return;
		const timer = setTimeout(() => setDismissed(message), 5e3);
		return () => clearTimeout(timer);
	}, [message]);
	if (!message || dismissed === message) return null;
	const Icon = isError ? TriangleAlert : CheckCircle2;
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		className: "fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6",
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("flex max-w-md items-start gap-3 rounded-[var(--radius-card)] border bg-surface p-4 text-sm shadow-[var(--shadow-card-hover)]", isError ? "border-red-200" : "border-emerald-200"),
			children: [
				/* @__PURE__ */ jsx(Icon, {
					className: cn("size-5 shrink-0", isError ? "text-red-600" : "text-emerald-600"),
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-ink-900",
					children: message
				}),
				/* @__PURE__ */ jsx("button", {
					onClick: () => setDismissed(message),
					className: "text-ink-400 hover:text-ink-900",
					"aria-label": "Dismiss",
					children: /* @__PURE__ */ jsx(X, { className: "size-4" })
				})
			]
		})
	});
}
//#endregion
//#region resources/js/components/shared/logo.tsx
/**
* PUNJIRAM mark: a rounded forest-green tile with the "P" stroke, and the lower-case wordmark.
* `compact` drops the wordmark on small screens, where the header also carries the city switcher.
*/
function Logo({ className, inverted = false, compact = false }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight", inverted ? "text-canvas" : "text-brand-700", className),
		children: [/* @__PURE__ */ jsxs("svg", {
			width: "30",
			height: "30",
			viewBox: "0 0 30 30",
			"aria-hidden": "true",
			className: "shrink-0",
			children: [/* @__PURE__ */ jsx("rect", {
				width: "30",
				height: "30",
				rx: "9",
				className: inverted ? "fill-canvas" : "fill-brand-700"
			}), /* @__PURE__ */ jsx("path", {
				d: "M9 21V9h7a4.5 4.5 0 0 1 0 9h-3.2",
				fill: "none",
				className: inverted ? "stroke-brand-700" : "stroke-canvas",
				strokeWidth: "2.4",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})]
		}), /* @__PURE__ */ jsx("span", {
			className: cn(compact && "hidden sm:inline"),
			children: "punjiram"
		})]
	});
}
//#endregion
export { FlashToast as n, Logo as t };

//# sourceMappingURL=logo-uXgica6W.js.map