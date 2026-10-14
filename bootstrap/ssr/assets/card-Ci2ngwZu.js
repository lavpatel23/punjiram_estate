import { n as cn } from "./utils-DDbszgiv.js";
import { jsx } from "react/jsx-runtime";
//#region resources/js/components/ui/card.tsx
function Card({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("rounded-[var(--radius-card)] border border-line bg-surface", className),
		...props
	});
}
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-col gap-1 p-5 pb-0", className),
		...props
	});
}
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("h3", {
		className: cn("text-base font-semibold", className),
		...props
	});
}
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		className: cn("text-sm text-ink-400", className),
		...props
	});
}
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("p-5", className),
		...props
	});
}
//#endregion
export { CardTitle as a, CardHeader as i, CardContent as n, CardDescription as r, Card as t };

//# sourceMappingURL=card-Ci2ngwZu.js.map