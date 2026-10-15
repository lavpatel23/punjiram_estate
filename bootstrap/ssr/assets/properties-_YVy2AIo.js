import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { t as Button } from "./button-DchFuW0U.js";
import { n as Reveal, t as PageHero } from "./page-hero-CMRcjp9E.js";
import { t as ProjectCard } from "./project-card-DhbeDob-.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { t as JsonLd } from "./json-ld-CDsv_5us.js";
import { t as AreaPicker } from "./area-picker-DKpXDm0Y.js";
import { t as ProjectMap } from "./project-map-BnC5zKbA.js";
import { Head, Link, router } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, List, Map, MapPin, Search, SearchX, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
//#region resources/js/pages/public/properties.tsx
var BUDGET_LABELS = {
	"under-50-lakh": "Under ₹50 L",
	"50-lakh-1-crore": "₹50 L – 1 Cr",
	"1-2-crore": "₹1 – 2 Cr",
	"2-5-crore": "₹2 – 5 Cr",
	"above-5-crore": "Above ₹5 Cr"
};
var STATUSES = [
	{
		value: "ready",
		label: "Ready to move"
	},
	{
		value: "under-construction",
		label: "Under construction"
	},
	{
		value: "upcoming",
		label: "Upcoming"
	}
];
var TYPES = [
	{
		value: "residential",
		label: "Residential"
	},
	{
		value: "commercial",
		label: "Commercial"
	},
	{
		value: "mixed_use",
		label: "Mixed-use"
	},
	{
		value: "plotted",
		label: "Plotted"
	},
	{
		value: "villa",
		label: "Villa"
	}
];
var RERA_TIMELINES = [{
	value: "no-extension",
	label: "No extension so far"
}, {
	value: "extended",
	label: "Extended at least once"
}];
var SORTS = [
	{
		value: "relevance",
		label: "Recommended"
	},
	{
		value: "price_asc",
		label: "Price: low to high"
	},
	{
		value: "price_desc",
		label: "Price: high to low"
	},
	{
		value: "possession",
		label: "RERA completion: soonest"
	},
	{
		value: "track_record",
		label: "Developer on-time record"
	}
];
var thisYear = (/* @__PURE__ */ new Date()).getFullYear();
var ease = "ease-[var(--ease-out-soft)]";
var sameFilters = (a, b) => Object.keys(a).every((k) => k === "bhk" ? a.bhk.join() === b.bhk.join() : a[k] === b[k]);
function Properties({ page, city, filters, options, results }) {
	const [view, setView] = useState("list");
	const [sheetOpen, setSheetOpen] = useState(false);
	const [moreOpen, setMoreOpen] = useState(false);
	const [draft, setDraft] = useState(filters);
	const baseUrl = route("properties.index");
	const apply = (next) => {
		const params = {
			city: city.slug,
			q: next.q || void 0,
			locality: next.locality || void 0,
			developer: next.developer || void 0,
			bhk: next.bhk.length ? next.bhk : void 0,
			type: next.type || void 0,
			status: next.status || void 0,
			budget: next.budget || void 0,
			possession: next.possession || void 0,
			rera: next.rera || void 0,
			sort: next.sort !== "relevance" ? next.sort : void 0
		};
		router.get(baseUrl, params, {
			preserveScroll: true,
			preserveState: true
		});
		setSheetOpen(false);
	};
	/** Apply a change straight away and keep the draft in step (used by the pills and the area picker). */
	const applyNow = (next) => {
		setDraft(next);
		apply(next);
	};
	const set = (key, value) => setDraft((d) => ({
		...d,
		[key]: value
	}));
	const toggle = (key, value) => set(key, draft[key] === value ? "" : value);
	const toggleBhk = (n) => set("bhk", draft.bhk.includes(n) ? draft.bhk.filter((b) => b !== n) : [...draft.bhk, n].sort());
	const activeCount = [
		filters.locality,
		filters.developer,
		filters.type,
		filters.status,
		filters.budget,
		filters.possession,
		filters.rera
	].filter(Boolean).length + filters.bhk.length;
	const dirty = !sameFilters(draft, {
		...filters,
		sort: draft.sort
	});
	const clear = () => {
		const cleared = {
			...filters,
			q: draft.q,
			locality: "",
			developer: "",
			bhk: [],
			type: "",
			status: "",
			budget: "",
			possession: "",
			rera: ""
		};
		setDraft(cleared);
		apply(cleared);
	};
	/** The pill row's "Clear all" drops the search text too — every pill it shows goes. */
	const clearAll = () => applyNow({
		...filters,
		q: "",
		locality: "",
		developer: "",
		bhk: [],
		type: "",
		status: "",
		budget: "",
		possession: "",
		rera: ""
	});
	const submit = (e) => {
		e.preventDefault();
		apply(draft);
	};
	useEffect(() => {
		if (!sheetOpen) return;
		const onKey = (e) => e.key === "Escape" && setSheetOpen(false);
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [sheetOpen]);
	const areaName = options.localities.find((l) => l.slug === filters.locality)?.name;
	const developerName = options.developers.find((d) => d.slug === filters.developer)?.brand_name;
	const applied = [
		...filters.q ? [{
			key: "q",
			label: `“${filters.q}”`,
			remove: () => applyNow({
				...filters,
				q: ""
			})
		}] : [],
		...areaName ? [{
			key: "locality",
			label: areaName,
			remove: () => applyNow({
				...filters,
				locality: ""
			})
		}] : [],
		...filters.bhk.map((n) => ({
			key: `bhk-${n}`,
			label: `${n}${n === 5 ? "+" : ""} BHK`,
			remove: () => applyNow({
				...filters,
				bhk: filters.bhk.filter((b) => b !== n)
			})
		})),
		...filters.budget ? [{
			key: "budget",
			label: BUDGET_LABELS[filters.budget] ?? filters.budget,
			remove: () => applyNow({
				...filters,
				budget: ""
			})
		}] : [],
		...filters.status ? [{
			key: "status",
			label: STATUSES.find((x) => x.value === filters.status)?.label ?? filters.status,
			remove: () => applyNow({
				...filters,
				status: ""
			})
		}] : [],
		...filters.type ? [{
			key: "type",
			label: TYPES.find((x) => x.value === filters.type)?.label ?? filters.type,
			remove: () => applyNow({
				...filters,
				type: ""
			})
		}] : [],
		...filters.possession ? [{
			key: "possession",
			label: `Ready by Dec ${filters.possession}`,
			remove: () => applyNow({
				...filters,
				possession: ""
			})
		}] : [],
		...developerName ? [{
			key: "developer",
			label: developerName,
			remove: () => applyNow({
				...filters,
				developer: ""
			})
		}] : [],
		...filters.rera ? [{
			key: "rera",
			label: RERA_TIMELINES.find((x) => x.value === filters.rera)?.label ?? filters.rera,
			remove: () => applyNow({
				...filters,
				rera: ""
			})
		}] : []
	];
	const bhkChips = [
		1,
		2,
		3,
		4,
		5
	].map((n) => /* @__PURE__ */ jsxs(Chip, {
		active: draft.bhk.includes(n),
		onClick: () => toggleBhk(n),
		children: [
			n,
			n === 5 ? "+" : "",
			" BHK"
		]
	}, n));
	const budgetChips = options.budgets.map((b) => /* @__PURE__ */ jsx(Chip, {
		active: draft.budget === b,
		onClick: () => toggle("budget", b),
		children: BUDGET_LABELS[b] ?? b
	}, b));
	const statusChips = STATUSES.map((s) => /* @__PURE__ */ jsx(Chip, {
		active: draft.status === s.value,
		onClick: () => toggle("status", s.value),
		children: s.label
	}, s.value));
	const typeChips = TYPES.map((t) => /* @__PURE__ */ jsx(Chip, {
		active: draft.type === t.value,
		onClick: () => toggle("type", t.value),
		children: t.label
	}, t.value));
	const reraChips = RERA_TIMELINES.map((r) => /* @__PURE__ */ jsx(Chip, {
		active: draft.rera === r.value,
		onClick: () => toggle("rera", r.value),
		children: r.label
	}, r.value));
	const areaPicker = (id, className) => /* @__PURE__ */ jsx(AreaPicker, {
		inputId: id,
		className,
		areas: options.localities,
		cityName: city.name,
		placeholder: "Any area",
		value: draft.locality,
		onSelect: (a) => applyNow({
			...draft,
			locality: a?.slug ?? ""
		})
	});
	const possessionSelect = (id) => /* @__PURE__ */ jsxs(Select, {
		id,
		value: draft.possession,
		onChange: (e) => set("possession", e.target.value),
		className: "rounded-full",
		children: [/* @__PURE__ */ jsx("option", {
			value: "",
			children: "Any time"
		}), [
			0,
			1,
			2,
			3,
			4,
			5
		].map((i) => /* @__PURE__ */ jsxs("option", {
			value: thisYear + i,
			children: ["Dec ", thisYear + i]
		}, i))]
	});
	const developerSelect = (id) => /* @__PURE__ */ jsxs(Select, {
		id,
		value: draft.developer,
		onChange: (e) => set("developer", e.target.value),
		className: "rounded-full",
		children: [/* @__PURE__ */ jsx("option", {
			value: "",
			children: "Any developer"
		}), options.developers.map((d) => /* @__PURE__ */ jsx("option", {
			value: d.slug,
			children: d.brand_name
		}, d.slug))]
	});
	const actions = (stretch) => /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-2", stretch && "w-full"),
		children: [/* @__PURE__ */ jsx(Button, {
			type: "submit",
			className: cn(stretch ? "flex-1" : "", dirty && "shadow-[0_14px_30px_-14px_rgb(18_38_25/0.6)] ring-4 ring-brand-100/70"),
			children: "Show results"
		}), /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			onClick: clear,
			children: "Clear"
		})]
	});
	const points = results.data.filter((p) => p.latitude && p.longitude).map((p) => ({
		lat: p.latitude,
		lng: p.longitude,
		label: p.name,
		href: route("projects.show", p.slug)
	}));
	const resultKey = `${results.current_page}-${JSON.stringify(filters)}`;
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsxs(Head, {
			title: page.title,
			children: [
				/* @__PURE__ */ jsx("meta", {
					name: "description",
					content: page.metaDescription ?? `${page.heading}. RERA-registered projects with the developer's track record and source-linked facts.`
				}),
				/* @__PURE__ */ jsx("link", {
					rel: "canonical",
					href: page.canonical
				}),
				(page.noindex || results.total === 0) && /* @__PURE__ */ jsx("meta", {
					name: "robots",
					content: "noindex"
				})
			]
		}),
		/* @__PURE__ */ jsx(JsonLd, { data: {
			"@type": "ItemList",
			name: page.heading,
			itemListElement: results.data.map((p, i) => ({
				"@type": "ListItem",
				position: (results.from ?? 1) + i,
				url: route("projects.show", p.slug),
				name: p.name
			}))
		} }),
		/* @__PURE__ */ jsx("div", {
			className: "mx-auto max-w-[1320px] px-6 pt-6",
			children: /* @__PURE__ */ jsx(Breadcrumbs, { items: page.crumbs })
		}),
		/* @__PURE__ */ jsx(PageHero, {
			className: "pb-8 md:pt-8",
			eyebrow: /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(MapPin, {
					className: "size-4",
					"aria-hidden": true
				}),
				" ",
				city.name
			] }),
			title: page.heading,
			description: /* @__PURE__ */ jsxs("p", { children: [/* @__PURE__ */ jsxs("span", {
				className: "inline-block animate-rise font-display font-semibold text-ink-900 [animation-duration:.45s]",
				children: [
					results.total,
					" project",
					results.total === 1 ? "" : "s"
				]
			}, results.total), page.intro && /* @__PURE__ */ jsxs("span", { children: [" · ", page.intro] })] })
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-[1320px] px-3 sm:px-6",
			children: [
				/* @__PURE__ */ jsxs("form", {
					onSubmit: submit,
					"aria-label": "Search and filter projects",
					className: "glass relative z-30 animate-rise rounded-[28px] p-2 shadow-[0_24px_50px_-30px_rgb(31_31_27/0.45)] [animation-delay:.3s] md:sticky md:top-[88px] md:rounded-[32px]",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex min-h-[52px] min-w-0 flex-[1_1_220px] items-center gap-2.5 rounded-full border border-ink-900/[0.07] bg-surface pl-4 pr-1.5 transition-colors focus-within:border-brand-500",
									children: [
										/* @__PURE__ */ jsx(Search, {
											className: "size-[18px] shrink-0 text-brand-700",
											"aria-hidden": true
										}),
										/* @__PURE__ */ jsx("input", {
											value: draft.q,
											onChange: (e) => set("q", e.target.value),
											placeholder: "Project, developer or RERA no.",
											"aria-label": "Search",
											className: "min-w-0 flex-1 bg-transparent py-2 text-[15px] text-ink-900 outline-none placeholder:text-ink-400"
										}),
										/* @__PURE__ */ jsx("button", {
											type: "submit",
											className: cn("inline-flex min-h-11 shrink-0 items-center rounded-full bg-brand-700 px-5 text-sm font-semibold text-canvas transition-all duration-300 hover:bg-brand-900", ease),
											children: "Search"
										})
									]
								}),
								areaPicker("bar-area", "hidden w-[240px] flex-[0_0_auto] lg:block [&>div]:min-h-[52px] [&>div]:rounded-full"),
								/* @__PURE__ */ jsxs("div", {
									className: "flex w-full items-center gap-2 sm:w-auto",
									children: [
										/* @__PURE__ */ jsxs("button", {
											type: "button",
											onClick: () => setSheetOpen(true),
											className: "inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/12 bg-surface px-4 text-sm font-semibold text-ink-900 transition-colors hover:border-ink-900/25 lg:hidden",
											children: [
												/* @__PURE__ */ jsx(SlidersHorizontal, {
													className: "size-4",
													"aria-hidden": true
												}),
												" Filters",
												activeCount > 0 && /* @__PURE__ */ jsxs("span", {
													className: "grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] text-canvas",
													children: [
														/* @__PURE__ */ jsx("span", {
															className: "sr-only",
															children: "("
														}),
														activeCount,
														/* @__PURE__ */ jsx("span", {
															className: "sr-only",
															children: " active)"
														})
													]
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "relative min-w-0 flex-1 sm:flex-none",
											children: [/* @__PURE__ */ jsx(Select, {
												className: "h-11 w-full appearance-none rounded-full pr-9 text-sm sm:w-auto",
												value: filters.sort,
												onChange: (e) => apply({
													...filters,
													sort: e.target.value
												}),
												"aria-label": "Sort by",
												children: SORTS.map((s) => /* @__PURE__ */ jsx("option", {
													value: s.value,
													children: s.label
												}, s.value))
											}), /* @__PURE__ */ jsx(ChevronDown, {
												className: "pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400",
												"aria-hidden": true
											})]
										}),
										/* @__PURE__ */ jsx(ViewToggle, {
											view,
											onChange: setView
										})
									]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "hidden flex-wrap items-center gap-x-3 gap-y-2 px-1.5 pb-1 pt-2.5 lg:flex",
							children: [
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Bedrooms",
									children: bhkChips
								}),
								/* @__PURE__ */ jsx(Divider, {}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Budget",
									children: budgetChips
								}),
								/* @__PURE__ */ jsx(Divider, {}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Construction status",
									children: statusChips
								}),
								/* @__PURE__ */ jsx("span", { className: "flex-1" }),
								/* @__PURE__ */ jsxs("button", {
									type: "button",
									"aria-expanded": moreOpen,
									"aria-controls": "more-filters",
									onClick: () => setMoreOpen(!moreOpen),
									className: "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-700/[0.07]",
									children: ["More filters", /* @__PURE__ */ jsx(ChevronDown, {
										className: cn("size-4 transition-transform duration-500", ease, moreOpen && "rotate-180"),
										"aria-hidden": true
									})]
								}),
								actions(false)
							]
						}),
						moreOpen && /* @__PURE__ */ jsxs("div", {
							id: "more-filters",
							className: "hidden animate-rise border-t border-ink-900/[0.07] px-1.5 pb-2 pt-4 [animation-duration:.5s] lg:block",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center gap-x-3 gap-y-2",
								children: [
									/* @__PURE__ */ jsx(ChipGroup, {
										label: "Property type",
										children: typeChips
									}),
									/* @__PURE__ */ jsx(Divider, {}),
									/* @__PURE__ */ jsx(ChipGroup, {
										label: "RERA timeline",
										children: reraChips
									})
								]
							}), /* @__PURE__ */ jsxs("div", {
								className: "mt-4 grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsx(SelectField, {
									id: "bar-possession",
									label: "RERA completion by",
									children: possessionSelect("bar-possession")
								}), /* @__PURE__ */ jsx(SelectField, {
									id: "bar-developer",
									label: "Developer",
									children: developerSelect("bar-developer")
								})]
							})]
						})
					]
				}),
				applied.length > 0 && /* @__PURE__ */ jsxs("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					"aria-label": "Filters in use",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
							children: "Filtering by"
						}),
						applied.map((f) => /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: f.remove,
							className: cn("group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink-900/[0.07] bg-surface py-1 pl-3.5 pr-2 text-sm font-medium text-ink-900 transition-colors hover:border-brand-500", ease),
							children: [
								f.label,
								/* @__PURE__ */ jsx("span", {
									className: "grid size-5 place-items-center rounded-full text-ink-400 transition-colors group-hover:bg-ink-900/[0.06] group-hover:text-ink-900",
									children: /* @__PURE__ */ jsx(X, {
										className: "size-3.5",
										"aria-hidden": true
									})
								}),
								/* @__PURE__ */ jsx("span", {
									className: "sr-only",
									children: "Remove this filter"
								})
							]
						}, f.key)),
						applied.length > 1 && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: clearAll,
							className: "min-h-9 rounded-full px-3 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline",
							children: "Clear all"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-8 min-w-0",
					children: [
						results.total === 0 ? /* @__PURE__ */ jsx("div", {
							className: "animate-rise",
							children: /* @__PURE__ */ jsx(EmptyState, {
								icon: SearchX,
								title: "No published projects match yet",
								description: "We only list RERA-registered projects after our team has reviewed them. Try fewer filters or another locality.",
								action: /* @__PURE__ */ jsx(Button, {
									asChild: true,
									variant: "secondary",
									children: /* @__PURE__ */ jsx(Link, {
										href: route("properties.index"),
										children: "See all projects"
									})
								})
							})
						}) : view === "map" ? /* @__PURE__ */ jsxs("div", {
							className: "animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] shadow-[var(--shadow-float)] [animation-duration:.6s]",
							children: [/* @__PURE__ */ jsx(ProjectMap, {
								points,
								className: "h-[60vh] min-h-[360px]"
							}), points.length === 0 && /* @__PURE__ */ jsx("p", {
								className: "bg-surface px-6 py-10 text-center text-sm text-ink-600",
								children: "None of the projects on this page have a mapped location yet."
							})]
						}) : /* @__PURE__ */ jsx("ul", {
							className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
							children: results.data.map((p, i) => i < 6 ? /* @__PURE__ */ jsx("li", {
								className: "flex animate-rise",
								style: { animationDelay: `${i * 70}ms` },
								children: /* @__PURE__ */ jsx(ProjectCard, {
									project: p,
									className: "w-full"
								})
							}, p.id) : /* @__PURE__ */ jsx(Reveal, {
								as: "li",
								className: "flex",
								children: /* @__PURE__ */ jsx(ProjectCard, {
									project: p,
									className: "w-full"
								})
							}, p.id))
						}, resultKey),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-6 flex items-center gap-2 text-sm text-ink-600",
							children: [/* @__PURE__ */ jsx(ShieldCheck, {
								className: "size-4 shrink-0 text-brand-700",
								"aria-hidden": true
							}), " Only RERA-registered projects are listed."]
						}),
						/* @__PURE__ */ jsx(Pagination, { page: results })
					]
				})
			]
		}),
		sheetOpen && /* @__PURE__ */ jsxs("div", {
			className: "fixed inset-0 z-50 lg:hidden",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "filters-sheet-title",
			children: [/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]",
				onClick: () => setSheetOpen(false),
				"aria-label": "Close filters"
			}), /* @__PURE__ */ jsxs("div", {
				className: "absolute inset-x-0 bottom-0 flex max-h-[90vh] animate-rise flex-col rounded-t-[32px] bg-surface shadow-[var(--shadow-float)] [animation-duration:.5s]",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink-900/15",
						"aria-hidden": true
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between px-5 pb-2 pt-3",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "filters-sheet-title",
							className: "font-display text-2xl font-semibold tracking-[-0.03em]",
							children: "Filters"
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSheetOpen(false),
							"aria-label": "Close",
							className: "grid size-11 place-items-center rounded-full text-ink-600 transition-colors hover:bg-ink-900/[0.05] hover:text-ink-900",
							children: /* @__PURE__ */ jsx(X, { className: "size-5" })
						})]
					}),
					/* @__PURE__ */ jsxs("form", {
						onSubmit: submit,
						className: "flex min-h-0 flex-1 flex-col",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex-1 space-y-6 overflow-y-auto px-5 pb-6 pt-2",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
										children: "Area"
									}), areaPicker("sheet-area")]
								}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "BHK",
									stacked: true,
									children: bhkChips
								}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Budget",
									stacked: true,
									children: budgetChips
								}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Construction status",
									stacked: true,
									children: statusChips
								}),
								/* @__PURE__ */ jsx(SelectField, {
									id: "sheet-possession",
									label: "RERA completion by",
									children: possessionSelect("sheet-possession")
								}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "Property type",
									stacked: true,
									children: typeChips
								}),
								/* @__PURE__ */ jsx(SelectField, {
									id: "sheet-developer",
									label: "Developer",
									children: developerSelect("sheet-developer")
								}),
								/* @__PURE__ */ jsx(ChipGroup, {
									label: "RERA timeline",
									stacked: true,
									children: reraChips
								})
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "border-t border-ink-900/[0.07] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3",
							children: actions(true)
						})]
					})
				]
			})]
		})
	] });
}
function ChipGroup({ label, children, stacked = false }) {
	if (stacked) return /* @__PURE__ */ jsxs("fieldset", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("legend", {
			className: "mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-400",
			children: label
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap gap-2",
			children
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": label,
		className: "flex min-w-0 flex-wrap items-center gap-1.5",
		children: [/* @__PURE__ */ jsx("span", {
			className: "mr-1 text-xs font-semibold uppercase tracking-wider text-ink-400",
			"aria-hidden": true,
			children: label
		}), children]
	});
}
function SelectField({ id, label, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ jsx("label", {
			htmlFor: id,
			className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
			children: label
		}), children]
	});
}
function Divider() {
	return /* @__PURE__ */ jsx("span", {
		className: "h-6 w-px bg-ink-900/10",
		"aria-hidden": true
	});
}
function Chip({ active, onClick, children }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		"aria-pressed": active,
		className: cn("inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-all duration-[400ms] hover:-translate-y-px active:scale-[.98]", ease, active ? "border-brand-700 bg-brand-700 text-canvas shadow-[0_10px_24px_-14px_rgb(18_38_25/0.7)]" : "border-ink-900/12 bg-surface text-ink-600 hover:border-ink-900/25 hover:text-brand-700"),
		children
	});
}
function ViewToggle({ view, onChange }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "relative flex shrink-0 rounded-full border border-ink-900/[0.07] bg-surface p-1",
		role: "group",
		"aria-label": "View",
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: cn("absolute inset-y-1 left-1 w-11 rounded-full bg-brand-700 transition-transform duration-500", ease, view === "map" && "translate-x-11")
		}), [{
			id: "list",
			label: "List view",
			icon: List
		}, {
			id: "map",
			label: "Map view",
			icon: Map
		}].map(({ id, label, icon: Icon }) => /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onChange(id),
			"aria-pressed": view === id,
			"aria-label": label,
			className: cn("relative grid size-11 place-items-center rounded-full transition-colors duration-300", view === id ? "text-canvas" : "text-ink-600 hover:text-brand-700"),
			children: /* @__PURE__ */ jsx(Icon, { className: "size-4" })
		}, id))]
	});
}
//#endregion
export { Properties as default };

//# sourceMappingURL=properties-_YVy2AIo.js.map