import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as DeveloperCard } from "./developer-card-BwRq0aVo.js";
import { t as PageHero } from "./page-hero-CMRcjp9E.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { Head, router } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Building2, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/public/developers.tsx
function Developers({ developers, filters, cities }) {
	const [q, setQ] = useState(filters.q);
	const go = (next) => {
		const f = {
			...filters,
			q,
			...next
		};
		router.get(route("developers.index"), {
			q: f.q || void 0,
			city: f.city || void 0,
			verified: f.verified ? 1 : void 0
		}, {
			preserveState: true,
			preserveScroll: true
		});
	};
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsxs(Head, {
			title: "Real estate developers in Gujarat — track records and RERA history",
			children: [/* @__PURE__ */ jsx("meta", {
				name: "description",
				content: "Browse developers with their RERA-registered projects, on-time delivery record, legal entities, key people and public records."
			}), /* @__PURE__ */ jsx("link", {
				rel: "canonical",
				href: route("developers.index")
			})]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "mx-auto max-w-[1320px] px-6 pt-6 md:pt-8",
			children: /* @__PURE__ */ jsx(Breadcrumbs, { items: [{
				label: "Developers",
				href: null
			}] })
		}),
		/* @__PURE__ */ jsx(PageHero, {
			className: "pt-6 md:pt-10",
			eyebrow: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ShieldCheck, {
				className: "size-[18px]",
				"aria-hidden": true
			}), " Builders"] }),
			title: /* @__PURE__ */ jsxs(Fragment, { children: ["Developers", /* @__PURE__ */ jsx("span", {
				className: "text-ink-400",
				children: ", by their record."
			})] }),
			description: "Understand the developer before you choose the project. Every profile rolls up all the legal companies a brand uses on RERA."
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-[1320px] px-6",
			children: [/* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					go({});
				},
				role: "search",
				className: "glass z-20 flex sm:sticky sm:top-[84px] animate-rise flex-col gap-2 rounded-[28px] p-2 shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [animation-delay:.4s] sm:flex-row sm:items-center sm:rounded-full",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "relative min-w-0 sm:flex-1",
						children: [/* @__PURE__ */ jsx(Search, {
							className: "pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400",
							"aria-hidden": true
						}), /* @__PURE__ */ jsx(Input, {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Search developers",
							"aria-label": "Search developers",
							className: "rounded-full pl-11"
						})]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "rounded-full sm:w-52",
						value: filters.city,
						onChange: (e) => go({ city: e.target.value }),
						"aria-label": "City where they build",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "Every city"
						}), cities.map((c) => /* @__PURE__ */ jsx("option", {
							value: c.slug,
							children: c.name
						}, c.slug))]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-4 text-sm font-medium text-ink-900 transition-colors hover:bg-ink-900/[0.05]",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: filters.verified,
							onChange: (e) => go({ verified: e.target.checked }),
							className: "size-4 accent-brand-700"
						}), "Verified only"]
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						className: "shrink-0",
						children: "Search"
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-10",
				children: [developers.total === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					icon: Building2,
					title: "No developers match",
					description: "Developer profiles appear here once our team has reviewed them."
				}) : /* @__PURE__ */ jsx("ul", {
					className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: developers.data.map((d, i) => /* @__PURE__ */ jsx("li", {
						className: "min-w-0 animate-rise",
						style: { animationDelay: `${.45 + Math.min(i, 8) * .07}s` },
						children: /* @__PURE__ */ jsx(DeveloperCard, {
							developer: d,
							description: d.shortDescription,
							city: d.city
						})
					}, d.slug))
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-10",
					children: /* @__PURE__ */ jsx(Pagination, { page: developers })
				})]
			})]
		})
	] });
}
//#endregion
export { Developers as default };

//# sourceMappingURL=developers-D5UC1bMH.js.map