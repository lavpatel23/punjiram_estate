import { n as cn } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { Link, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { FileText, GitCompareArrows, Heart, LayoutDashboard, MessageSquare, UserRound } from "lucide-react";
//#region resources/js/layouts/account-layout.tsx
var ITEMS = [
	{
		label: "Overview",
		href: "/account",
		icon: LayoutDashboard,
		soon: false
	},
	{
		label: "Saved",
		href: "/account/saved",
		icon: Heart,
		soon: false
	},
	{
		label: "Comparisons",
		href: "/account/comparisons",
		icon: GitCompareArrows,
		soon: false
	},
	{
		label: "Enquiries",
		href: "/account/enquiries",
		icon: MessageSquare,
		soon: false
	},
	{
		label: "Documents",
		href: "/account/documents",
		icon: FileText,
		soon: false
	},
	{
		label: "Your account",
		href: "/account/profile",
		icon: UserRound,
		soon: false
	}
];
function AccountLayout({ title, description, children }) {
	const current = usePage().url.split("?")[0];
	return /* @__PURE__ */ jsx(PublicLayout, { children: /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-[1320px] px-6 pb-16 pt-8 md:pt-12",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "mb-5 inline-flex animate-rise items-center rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]",
				children: "My account"
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "animate-rise font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] text-ink-900 [animation-delay:.12s] sm:text-[56px] lg:text-[68px]",
				children: title
			}),
			description && /* @__PURE__ */ jsx("div", {
				className: "mt-4 max-w-[620px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.2s]",
				children: description
			}),
			/* @__PURE__ */ jsx("nav", {
				"aria-label": "Account",
				className: "sticky top-[76px] z-30 -mx-3 mt-8 animate-rise px-3 py-2 [animation-delay:.26s] sm:top-[84px]",
				children: /* @__PURE__ */ jsx("ul", {
					className: "glass flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5 text-sm shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [scrollbar-width:none]",
					children: ITEMS.map(({ label, href, icon: Icon, soon }) => /* @__PURE__ */ jsx("li", {
						className: "shrink-0",
						children: soon ? /* @__PURE__ */ jsxs("span", {
							className: "flex min-h-11 items-center gap-2 rounded-full px-4 text-ink-400",
							title: "Coming soon",
							children: [
								/* @__PURE__ */ jsx(Icon, {
									className: "size-4",
									"aria-hidden": true
								}),
								" ",
								label
							]
						}) : /* @__PURE__ */ jsxs(Link, {
							href,
							"aria-current": current === href ? "page" : void 0,
							className: cn("flex min-h-11 items-center gap-2 rounded-full px-4 transition-colors duration-300", current === href ? "bg-brand-700 font-semibold text-canvas" : "text-ink-600 hover:text-brand-700"),
							children: [
								/* @__PURE__ */ jsx(Icon, {
									className: "size-4",
									"aria-hidden": true
								}),
								" ",
								label
							]
						})
					}, href))
				})
			}),
			/* @__PURE__ */ jsx("section", {
				className: "mt-8 animate-rise [animation-delay:.34s]",
				children
			})
		]
	}) });
}
//#endregion
export { AccountLayout as t };

//# sourceMappingURL=account-layout-DEShBmbT.js.map