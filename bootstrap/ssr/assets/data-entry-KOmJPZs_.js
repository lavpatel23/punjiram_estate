import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as StatTile } from "./stat-tile-BA7cpCUi.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { Head, Link } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Building2, DatabaseZap, FileWarning, Plus } from "lucide-react";
//#region resources/js/pages/admin/data-entry/index.tsx
function DataEntry({ kpis, gaps, recent, developersWithoutProjects }) {
	const gapList = [
		{
			key: "developer",
			label: "Drafts with no developer",
			count: gaps.developer,
			href: route("admin.projects.index", { developer: "none" })
		},
		{
			key: "rera",
			label: "Drafts with no RERA link",
			count: gaps.rera,
			href: route("admin.projects.index", { rera: "missing" })
		},
		{
			key: "locality",
			label: "Drafts with no area",
			count: gaps.locality,
			href: route("admin.projects.index", { state: "draft" })
		},
		{
			key: "images",
			label: "Drafts with no image",
			count: gaps.images,
			href: route("admin.projects.index", { state: "draft" })
		}
	];
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Data entry",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Data entry" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Data entry desk",
				description: "Add developers and projects by hand. Start from the RERA number — anything GujRERA already has is imported, not retyped.",
				actions: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
					asChild: true,
					children: /* @__PURE__ */ jsxs(Link, {
						href: route("admin.projects.create"),
						children: [/* @__PURE__ */ jsx(Plus, {}), " Add project"]
					})
				}), /* @__PURE__ */ jsx(Button, {
					asChild: true,
					variant: "secondary",
					children: /* @__PURE__ */ jsxs(Link, {
						href: route("admin.developers.index"),
						children: [/* @__PURE__ */ jsx(Building2, {}), " Add developer"]
					})
				})] })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ jsx(StatTile, {
						label: "Added today",
						value: kpis.addedToday,
						hint: "by hand"
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Added this week",
						value: kpis.addedThisWeek,
						hint: "by hand"
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Drafts open",
						value: kpis.drafts,
						hint: "waiting for review"
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Waiting in GujRERA data",
						value: kpis.waitingInGujrera,
						hint: "scraped, not imported yet"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-5 lg:grid-cols-[1.4fr_1fr]",
				children: [/* @__PURE__ */ jsxs("section", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400",
						children: "Drafts you added"
					}), recent.length === 0 ? /* @__PURE__ */ jsxs(Card, {
						className: "p-6 text-sm text-ink-600",
						children: [
							"Nothing added by hand yet.",
							" ",
							/* @__PURE__ */ jsx(Link, {
								href: route("admin.projects.create"),
								className: "font-semibold text-brand-700 hover:underline",
								children: "Add the first project"
							}),
							"."
						]
					}) : /* @__PURE__ */ jsx(Card, {
						className: "divide-y divide-line",
						children: recent.map((p) => /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-2 p-4 sm:flex-row sm:items-center",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ jsx(Link, {
									href: route("admin.projects.edit", p.id),
									className: "font-medium text-brand-700 hover:underline",
									children: p.name
								}), /* @__PURE__ */ jsx("p", {
									className: "truncate text-xs text-ink-400",
									children: [
										p.developer ?? "No developer",
										p.city,
										formatDate(p.createdAt)
									].filter(Boolean).join(" · ")
								})]
							}), p.missing.length > 0 && /* @__PURE__ */ jsx("span", {
								className: "flex flex-wrap gap-1.5",
								children: p.missing.map((m) => /* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200",
									children: [
										/* @__PURE__ */ jsx(FileWarning, {
											className: "size-3",
											"aria-hidden": true
										}),
										" ",
										m
									]
								}, m))
							})]
						}, p.id))
					})]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "min-w-0 space-y-5",
					children: [/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
						className: "mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400",
						children: "What drafts still need"
					}), /* @__PURE__ */ jsx(Card, {
						className: "divide-y divide-line",
						children: gapList.map((g) => /* @__PURE__ */ jsxs(Link, {
							href: g.href,
							className: "flex items-center justify-between gap-3 p-4 hover:bg-canvas",
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-sm text-ink-900",
								children: g.label
							}), /* @__PURE__ */ jsx("span", {
								className: "font-display text-lg font-semibold tabular-nums text-ink-900",
								children: g.count
							})]
						}, g.key))
					})] }), developersWithoutProjects.length > 0 && /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
						className: "mb-2 text-sm font-semibold uppercase tracking-wider text-ink-400",
						children: "Brands with no project yet"
					}), /* @__PURE__ */ jsx(Card, {
						className: "divide-y divide-line",
						children: developersWithoutProjects.map((d) => /* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-3 p-3.5",
							children: [/* @__PURE__ */ jsx(Link, {
								href: route("admin.developers.edit", d.id),
								className: "truncate text-sm text-brand-700 hover:underline",
								children: d.name
							}), /* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "ghost",
								asChild: true,
								children: /* @__PURE__ */ jsxs(Link, {
									href: route("admin.projects.create"),
									children: [/* @__PURE__ */ jsx(DatabaseZap, {}), " Add project"]
								})
							})]
						}, d.id))
					})] })]
				})]
			})
		]
	});
}
//#endregion
export { DataEntry as default };

//# sourceMappingURL=data-entry-KOmJPZs_.js.map