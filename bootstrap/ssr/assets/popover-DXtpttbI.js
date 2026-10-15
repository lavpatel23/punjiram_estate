import { n as cn } from "./utils-Dwg57jGR.js";
import { jsx } from "react/jsx-runtime";
import * as PopoverPrimitive from "@radix-ui/react-popover";
//#region resources/js/components/ui/popover.tsx
var Popover = PopoverPrimitive.Root;
var PopoverTrigger = PopoverPrimitive.Trigger;
function PopoverContent({ className, align = "start", sideOffset = 6, ...props }) {
	return /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(PopoverPrimitive.Content, {
		align,
		sideOffset,
		className: cn("z-50 w-72 rounded-[var(--radius-card)] border border-line bg-surface p-4 text-sm shadow-[var(--shadow-card-hover)]", className),
		...props
	}) });
}
//#endregion
export { PopoverContent as n, PopoverTrigger as r, Popover as t };

//# sourceMappingURL=popover-DXtpttbI.js.map