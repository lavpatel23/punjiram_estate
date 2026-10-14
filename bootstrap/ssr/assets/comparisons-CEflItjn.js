import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { r as formatDate } from "./utils-DDbszgiv.js";
import { t as AccountLayout } from "./account-layout-DIrYfqz6.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, GitCompareArrows } from "lucide-react";
//#region resources/js/pages/account/comparisons.tsx
function Comparisons({ comparisons }) {
	return /* @__PURE__ */ jsxs(AccountLayout, {
		title: "Saved comparisons",
		children: [/* @__PURE__ */ jsx(Head, { title: "Saved comparisons" }), comparisons.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
			icon: GitCompareArrows,
			title: "No saved comparisons",
			description: "Compare two to four projects or developers, then choose Save comparison."
		}) : /* @__PURE__ */ jsx("ul", {
			className: "overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface",
			children: comparisons.map((c) => /* @__PURE__ */ jsx("li", {
				className: "reveal-on-scroll border-b border-ink-900/[0.07] last:border-0",
				children: /* @__PURE__ */ jsxs(Link, {
					href: route("compare.saved", c.id),
					className: "group flex items-center gap-4 px-5 py-5 transition-colors duration-300 hover:bg-canvas sm:px-7",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid size-11 shrink-0 place-items-center rounded-full bg-brand-700/[0.07] text-brand-700",
							children: /* @__PURE__ */ jsx(GitCompareArrows, {
								className: "size-[18px]",
								"aria-hidden": true
							})
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block font-display text-lg font-semibold tracking-tight text-ink-900 group-hover:text-brand-700",
								children: c.names.join(" vs ")
							}), /* @__PURE__ */ jsxs("span", {
								className: "mt-0.5 block text-sm text-ink-600",
								children: [
									c.type === "project" ? "Projects" : "Developers",
									" · ",
									formatDate(c.createdAt)
								]
							})]
						}),
						/* @__PURE__ */ jsx(ArrowRight, {
							className: "size-4 shrink-0 text-brand-700 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1",
							"aria-hidden": true
						})
					]
				})
			}, c.id))
		})]
	});
}
//#endregion
export { Comparisons as default };

//# sourceMappingURL=comparisons-CEflItjn.js.map