import { n as cn } from "./utils-DDbszgiv.js";
import { t as AccountLayout } from "./account-layout-DIrYfqz6.js";
import { t as StatTile } from "./stat-tile-DXT1nbo4.js";
import { Head, Link, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, GitCompareArrows, Heart, MessageSquare, Search } from "lucide-react";
//#region resources/js/pages/account/dashboard.tsx
var ease = "ease-[var(--ease-out-soft)]";
function AccountDashboard({ counts }) {
	const { auth } = usePage().props;
	const firstName = auth.user?.name.split(" ")[0];
	const tiles = [
		{
			href: route("account.saved"),
			label: "Saved projects & developers",
			value: counts.saved,
			icon: Heart
		},
		{
			href: route("account.comparisons"),
			label: "Saved comparisons",
			value: counts.comparisons,
			icon: GitCompareArrows
		},
		{
			href: route("account.enquiries"),
			label: "Enquiries sent",
			value: counts.enquiries,
			icon: MessageSquare
		}
	];
	return /* @__PURE__ */ jsxs(AccountLayout, {
		title: `Hello, ${firstName}`,
		children: [
			/* @__PURE__ */ jsx(Head, { title: "My account" }),
			/* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-1 gap-4 sm:grid-cols-3",
				children: tiles.map((t, i) => /* @__PURE__ */ jsx("li", {
					className: "animate-rise",
					style: { animationDelay: `${.4 + i * .08}s` },
					children: /* @__PURE__ */ jsx(Link, {
						href: t.href,
						className: cn("group block h-full rounded-[22px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", ease),
						children: /* @__PURE__ */ jsx(StatTile, {
							label: t.label,
							value: t.value,
							icon: t.icon,
							className: "h-full border-ink-900/[0.07] p-6"
						})
					})
				}, t.href))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative mt-6 overflow-hidden rounded-[32px] bg-brand-700 px-7 py-10 text-canvas md:px-12 md:py-14",
				children: [/* @__PURE__ */ jsx("svg", {
					className: "pointer-events-none absolute -right-24 -top-28 size-[420px] opacity-[.14]",
					viewBox: "0 0 600 600",
					"aria-hidden": "true",
					children: [
						290,
						210,
						130
					].map((r) => /* @__PURE__ */ jsx("circle", {
						cx: "300",
						cy: "300",
						r,
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "1.5"
					}, r))
				}), /* @__PURE__ */ jsxs("div", {
					className: "relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "max-w-[560px]",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "grid size-11 place-items-center rounded-full bg-canvas/15",
								children: /* @__PURE__ */ jsx(Search, {
									className: "size-5",
									"aria-hidden": true
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-canvas md:text-[44px] md:leading-[1.05]",
								children: "Find your next home"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-3 leading-relaxed text-canvas/85",
								children: "Save projects and developers, compare them side by side, and track your enquiries here."
							})
						]
					}), /* @__PURE__ */ jsxs(Link, {
						href: route("properties.index"),
						className: cn("group inline-flex min-h-[52px] shrink-0 items-center gap-2 self-start rounded-full bg-canvas px-7 font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)] md:self-auto", ease),
						children: ["Browse projects", /* @__PURE__ */ jsx(ArrowRight, {
							className: cn("size-4 transition-transform duration-300 group-hover:translate-x-1", ease),
							"aria-hidden": true
						})]
					})]
				})]
			})
		]
	});
}
//#endregion
export { AccountDashboard as default };

//# sourceMappingURL=dashboard-BDXBtsD9.js.map