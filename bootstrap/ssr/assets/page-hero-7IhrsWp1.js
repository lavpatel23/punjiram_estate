import { n as cn } from "./utils-DDbszgiv.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/public/page-hero.tsx
/**
* Opening block of a public page in the homepage language: an eyebrow chip, oversized display title,
* a calm description and actions — entering one after another.
*/
function PageHero({ eyebrow, title, description, actions, aside, children, className }) {
	return /* @__PURE__ */ jsx("section", {
		className: cn("mx-auto max-w-[1320px] px-6 pb-10 pt-8 md:pt-12", className),
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 lg:max-w-[820px]",
				children: [
					eyebrow && /* @__PURE__ */ jsx("p", {
						className: "mb-6 inline-flex animate-rise items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]",
						children: eyebrow
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "animate-rise font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.04em] [overflow-wrap:anywhere] text-ink-900 [animation-delay:.12s] sm:text-[60px] lg:text-[76px]",
						children: title
					}),
					description && /* @__PURE__ */ jsx("div", {
						className: "mt-6 max-w-[620px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.22s]",
						children: description
					}),
					actions && /* @__PURE__ */ jsx("div", {
						className: "mt-8 flex animate-rise flex-wrap items-center gap-3 [animation-delay:.32s]",
						children: actions
					}),
					children
				]
			}), aside && /* @__PURE__ */ jsx("div", {
				className: "min-w-0 animate-rise [animation-delay:.3s] lg:w-[420px] lg:shrink-0",
				children: aside
			})]
		})
	});
}
/** Fades and slides content in as it scrolls into view (falls back to visible where unsupported). */
function Reveal({ children, className, as: As = "div" }) {
	return /* @__PURE__ */ jsx(As, {
		className: cn("reveal-on-scroll", className),
		children
	});
}
//#endregion
export { Reveal as n, PageHero as t };

//# sourceMappingURL=page-hero-7IhrsWp1.js.map