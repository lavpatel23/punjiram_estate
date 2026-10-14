import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn, r as formatDate } from "./utils-DDbszgiv.js";
import { t as AccountLayout } from "./account-layout-DIrYfqz6.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { CalendarDays, Check, MessageSquare } from "lucide-react";
//#region resources/js/pages/account/enquiries.tsx
var STEPS = [
	"Received by PUNJIRAM",
	"Shared with the developer",
	"Site visit confirmed",
	"Closed"
];
function Enquiries({ enquiries }) {
	return /* @__PURE__ */ jsxs(AccountLayout, {
		title: "Your enquiries",
		children: [/* @__PURE__ */ jsx(Head, { title: "Your enquiries" }), enquiries.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
			icon: MessageSquare,
			title: "No enquiries yet",
			description: "Enquiries and site-visit requests you send while signed in appear here."
		}) : /* @__PURE__ */ jsx("ul", {
			className: "space-y-4",
			children: enquiries.map((e) => {
				const steps = STEPS.filter((s) => e.type === "site_visit" || s !== "Site visit confirmed");
				return /* @__PURE__ */ jsxs("li", {
					className: "reveal-on-scroll rounded-[28px] border border-ink-900/[0.07] bg-surface p-5 sm:p-7",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
									children: e.type === "site_visit" ? "Site visit request" : "Enquiry"
								}),
								e.projectSlug ? /* @__PURE__ */ jsx(Link, {
									href: route("projects.show", e.projectSlug),
									className: "mt-1 inline-block font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900 transition-colors hover:text-brand-700",
									children: e.project
								}) : /* @__PURE__ */ jsx("p", {
									className: "mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900",
									children: e.project
								}),
								e.visit && /* @__PURE__ */ jsxs("p", {
									className: "mt-2 inline-flex items-center gap-2 text-[15px] text-ink-600",
									children: [/* @__PURE__ */ jsx(CalendarDays, {
										className: "size-4 text-brand-700",
										"aria-hidden": true
									}), e.visit.confirmedFor ? `Confirmed for ${new Date(e.visit.confirmedFor).toLocaleString("en-IN", {
										dateStyle: "medium",
										timeStyle: "short"
									})}` : `Requested ${formatDate(e.visit.date)}, ${e.visit.slot}`]
								})
							]
						}), /* @__PURE__ */ jsxs("p", {
							className: "shrink-0 text-sm text-ink-600",
							children: ["Sent ", formatDate(e.sentAt)]
						})]
					}), /* @__PURE__ */ jsx("ol", {
						className: "mt-6 grid gap-3 sm:flex sm:gap-0",
						"aria-label": "Progress",
						children: steps.map((s, i) => {
							const reached = STEPS.indexOf(s) <= STEPS.indexOf(e.progress);
							const current = s === e.progress;
							return /* @__PURE__ */ jsxs("li", {
								className: "flex items-center gap-2.5 sm:flex-1 sm:flex-col sm:items-start",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "flex items-center sm:w-full",
									children: [/* @__PURE__ */ jsx("span", {
										className: cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-500", reached ? "border-brand-700 bg-brand-700 text-canvas" : "border-ink-900/15 bg-surface", current && "ring-4 ring-brand-100"),
										children: reached && /* @__PURE__ */ jsx(Check, {
											className: "size-3.5",
											"aria-hidden": true
										})
									}), i < steps.length - 1 && /* @__PURE__ */ jsx("span", {
										className: cn("mx-2 hidden h-0.5 flex-1 rounded-full sm:block", reached ? "bg-brand-700/40" : "bg-ink-900/10"),
										"aria-hidden": true
									})]
								}), /* @__PURE__ */ jsxs("span", {
									className: cn("text-sm sm:pr-3", reached ? "font-semibold text-ink-900" : "text-ink-600"),
									children: [s, /* @__PURE__ */ jsx("span", {
										className: "sr-only",
										children: reached ? " (done)" : " (not yet)"
									})]
								})]
							}, s);
						})
					})]
				}, e.id);
			})
		})]
	});
}
//#endregion
export { Enquiries as default };

//# sourceMappingURL=enquiries-CnPpsOHh.js.map