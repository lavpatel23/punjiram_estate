import { a as formatMonth, l as statusLabel, n as cn, r as formatDate, s as priceRange, t as bhkLabel } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { t as Cover } from "./cover-D8mDTUBN.js";
import { t as JsonLd } from "./json-ld-CDsv_5us.js";
import { t as AreaPicker } from "./area-picker-DKpXDm0Y.js";
import { Head, Link, router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, ArrowUpRight, CircleCheck, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/pages/public/home.tsx
/** Search intents → the filters /properties understands. PUNJIRAM lists every property type. */
var INTENTS = [
	{
		id: "all",
		label: "All property",
		params: {}
	},
	{
		id: "buy",
		label: "Homes",
		params: { type: "residential" }
	},
	{
		id: "commercial",
		label: "Offices & shops",
		params: { type: "commercial" }
	},
	{
		id: "plots",
		label: "Plots & land",
		params: { type: "plotted" }
	},
	{
		id: "mixed",
		label: "Mixed-use",
		params: { type: "mixed_use" }
	},
	{
		id: "new",
		label: "New launches",
		params: { status: "upcoming" }
	}
];
var BHKS = [
	{
		label: "1",
		values: [1]
	},
	{
		label: "2",
		values: [2]
	},
	{
		label: "3",
		values: [3]
	},
	{
		label: "4+",
		values: [4, 5]
	}
];
var BUDGETS = [
	{
		id: "under-50-lakh",
		label: "Under ₹50 L"
	},
	{
		id: "50-lakh-1-crore",
		label: "₹50 L – 1 Cr"
	},
	{
		id: "1-2-crore",
		label: "₹1 – 2 Cr"
	},
	{
		id: "2-5-crore",
		label: "₹2 – 5 Cr"
	}
];
var PRINCIPLES = [
	{
		title: "Every number has a source",
		body: "Dates, units and approvals come from the Gujarat RERA portal, with a link to the original record beside each one."
	},
	{
		title: "No ratings, no rankings",
		body: "We show what happened — delivered, extended, still under construction — and leave the judgement to you."
	},
	{
		title: "Your enquiry comes to us first",
		body: "We pass it to the builder only when you ask, so your number is not handed to a dozen brokers."
	}
];
var ease = "ease-[var(--ease-out-soft)]";
function Home({ city, suggestions, stats, featuredDevelopers, latestProjects }) {
	const hero = latestProjects.find((p) => p.cover) ?? latestProjects[0] ?? null;
	const spotlight = featuredDevelopers.find((d) => (d.stats?.completed ?? 0) > 0) ?? featuredDevelopers[0] ?? null;
	const mosaic = latestProjects.slice(0, 3);
	const tracked = stats.reraTracked >= 100 ? `${(Math.floor(stats.reraTracked / 100) * 100).toLocaleString("en-IN")}+` : String(stats.reraTracked);
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsxs(Head, {
			title: "Know the builder before you buy",
			children: [/* @__PURE__ */ jsx("meta", {
				name: "description",
				content: "RERA-registered homes, offices, shops and land in Ahmedabad and Gandhinagar, each linked to its official RERA record and to how its builder has delivered before — every fact source-linked."
			}), /* @__PURE__ */ jsx("link", {
				rel: "canonical",
				href: route("home")
			})]
		}),
		/* @__PURE__ */ jsx(JsonLd, { data: {
			"@type": "WebSite",
			name: "PUNJIRAM",
			url: route("home")
		} }),
		/* @__PURE__ */ jsxs("section", {
			className: "relative mx-auto max-w-[1320px] px-6 pt-10 md:pt-14",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-12 lg:flex-row lg:items-start",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 lg:flex-[7] lg:pt-10",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "mb-7 inline-flex animate-rise items-center gap-2.5 rounded-full bg-brand-700/[0.07] py-2 pl-2.5 pr-3.5 text-sm font-medium text-brand-700 [animation-delay:.08s]",
							children: [/* @__PURE__ */ jsx(ShieldCheck, {
								className: "size-[18px]",
								"aria-hidden": true
							}), " Every property tied to its RERA registration"]
						}),
						/* @__PURE__ */ jsxs("h1", {
							className: "animate-rise font-display text-[52px] font-semibold leading-[0.94] tracking-[-0.045em] text-ink-900 [animation-delay:.18s] sm:text-[76px] xl:text-[104px]",
							children: [
								"Know the builder",
								/* @__PURE__ */ jsx("br", {}),
								/* @__PURE__ */ jsx("span", {
									className: "text-brand-700",
									children: "before"
								}),
								" you buy."
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-8 max-w-[520px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.3s] md:text-[19px]",
							children: [
								"Homes, offices, shops and land across ",
								stats.cities.join(" and ") || "Ahmedabad",
								" — each linked to its official RERA record and to how its builder has delivered before: on time, extended, or still waiting."
							]
						}),
						/* @__PURE__ */ jsxs("dl", {
							className: "mt-10 flex animate-rise flex-wrap gap-7 [animation-delay:.44s]",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dd", {
									className: "font-display text-[34px] font-semibold tracking-tight text-ink-900",
									children: tracked
								}), /* @__PURE__ */ jsx("dt", {
									className: "text-sm text-ink-400",
									children: "RERA projects tracked"
								})] }),
								/* @__PURE__ */ jsx("div", {
									className: "hidden w-px bg-ink-900/10 sm:block",
									"aria-hidden": true
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("dd", {
									className: "font-display text-[34px] font-semibold tracking-tight text-ink-900",
									children: [
										stats.cities.length,
										" ",
										stats.cities.length === 1 ? "city" : "cities"
									]
								}), /* @__PURE__ */ jsx("dt", {
									className: "text-sm text-ink-400",
									children: stats.cities.join(" · ")
								})] })
							]
						})
					]
				}), /* @__PURE__ */ jsx(HeroVisual, {
					project: hero,
					spotlight
				})]
			}), /* @__PURE__ */ jsx(SearchPanel, {
				city,
				suggestions
			})]
		}),
		city && city.localities.length > 0 && /* @__PURE__ */ jsx(LocalityTicker, { city }),
		spotlight && /* @__PURE__ */ jsx(BuilderStory, {
			developer: spotlight,
			project: latestProjects[1] ?? null
		}),
		mosaic.length > 0 && /* @__PURE__ */ jsxs("section", {
			className: "mx-auto max-w-[1320px] px-6 pt-32 md:pt-40",
			"aria-labelledby": "featured-title",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "mb-10 flex flex-wrap items-end justify-between gap-6",
				children: [/* @__PURE__ */ jsxs("h2", {
					id: "featured-title",
					className: "reveal-on-scroll font-display text-5xl font-semibold leading-none tracking-[-0.04em] text-ink-900 md:text-[64px]",
					children: [
						"Homes worth",
						/* @__PURE__ */ jsx("br", {}),
						"a second look"
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "max-w-[360px]",
					children: [/* @__PURE__ */ jsx("p", {
						className: "leading-relaxed text-ink-600",
						children: "Recently reviewed projects with a complete RERA record and a published builder profile."
					}), /* @__PURE__ */ jsxs(Link, {
						href: route("properties.index"),
						className: "mt-3 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline",
						children: ["See all property ", /* @__PURE__ */ jsx(ArrowRight, { className: "size-4" })]
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 gap-5 lg:grid-cols-12",
				children: [/* @__PURE__ */ jsx(MosaicTile, {
					project: mosaic[0],
					large: true,
					className: "lg:col-span-7"
				}), mosaic.length > 1 && /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-5 lg:col-span-5",
					children: [/* @__PURE__ */ jsx(MosaicTile, { project: mosaic[1] }), mosaic[2] && /* @__PURE__ */ jsx(MosaicTile, {
						project: mosaic[2],
						dark: true
					})]
				})]
			})]
		}),
		/* @__PURE__ */ jsx("section", {
			className: "mx-auto max-w-[1320px] px-6 pt-32 md:pt-44",
			"aria-labelledby": "principles-title",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-14 lg:flex-row lg:gap-16",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:flex-[6]",
					children: [/* @__PURE__ */ jsxs("h2", {
						id: "principles-title",
						className: "reveal-on-scroll font-display text-[52px] font-semibold leading-[0.98] tracking-[-0.04em] text-ink-900 md:text-[76px]",
						children: [
							"Facts first.",
							/* @__PURE__ */ jsx("br", {}),
							/* @__PURE__ */ jsx("span", {
								className: "text-ink-400",
								children: "Opinions never."
							})
						]
					}), /* @__PURE__ */ jsx(ReraLookup, {})]
				}), /* @__PURE__ */ jsxs("ol", {
					className: "lg:flex-[5]",
					children: [PRINCIPLES.map((p, i) => /* @__PURE__ */ jsxs("li", {
						className: "reveal-on-scroll flex gap-6 border-t border-ink-900/10 py-7",
						children: [/* @__PURE__ */ jsx("span", {
							className: "pt-1 font-display text-[15px] font-semibold text-brand-700",
							children: String(i + 1).padStart(2, "0")
						}), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {
							className: "block font-display text-2xl font-semibold tracking-tight text-ink-900",
							children: p.title
						}), /* @__PURE__ */ jsx("span", {
							className: "mt-2 block leading-relaxed text-ink-600",
							children: p.body
						})] })]
					}, p.title)), /* @__PURE__ */ jsx("li", {
						className: "border-t border-ink-900/10 pt-5",
						children: /* @__PURE__ */ jsxs(Link, {
							href: route("pages.show", "how-we-verify"),
							className: "inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline",
							children: ["How we verify ", /* @__PURE__ */ jsx(ArrowRight, { className: "size-4" })]
						})
					})]
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "mx-auto max-w-[1320px] px-6 pb-8 pt-32 md:pt-44",
			children: /* @__PURE__ */ jsxs("div", {
				className: "relative overflow-hidden rounded-[40px] bg-brand-700 px-8 py-16 text-canvas md:px-16 md:py-22",
				children: [/* @__PURE__ */ jsx("svg", {
					className: "parallax pointer-events-none absolute -right-28 -top-36 size-[560px] opacity-[.14]",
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
					className: "relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "max-w-[720px]",
						children: [/* @__PURE__ */ jsxs("h2", {
							className: "font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-canvas md:text-[80px]",
							children: [
								"Compare two projects.",
								/* @__PURE__ */ jsx("br", {}),
								"Side by side, by the facts."
							]
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-6 max-w-[520px] text-lg leading-relaxed text-canvas/80",
							children: "RERA dates, extensions, units booked, builder record — laid out in one table, with the source next to every number."
						})]
					}), /* @__PURE__ */ jsxs(Link, {
						href: route("properties.index"),
						className: cn("group inline-flex min-h-[60px] shrink-0 items-center gap-2.5 self-start rounded-full bg-canvas px-8 text-[17px] font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)] lg:self-auto", ease),
						children: [
							"Start comparing",
							" ",
							/* @__PURE__ */ jsx(ArrowRight, { className: cn("size-[18px] transition-transform duration-300 group-hover:translate-x-1", ease) })
						]
					})]
				})]
			})
		})
	] });
}
function HeroVisual({ project, spotlight }) {
	const stats = spotlight?.stats;
	const measurable = stats && stats.completed > 0;
	const pct = measurable ? Math.round(stats.onTime / stats.completed * 100) : 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "relative h-[520px] min-w-0 sm:h-[620px] lg:h-[680px] lg:flex-[5]",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "group absolute inset-0 animate-unveil overflow-hidden rounded-[240px_240px_28px_28px] shadow-[var(--shadow-float)]",
				children: [/* @__PURE__ */ jsx("div", {
					className: cn("absolute inset-0 animate-settle transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
					children: /* @__PURE__ */ jsx(Cover, {
						src: project?.cover,
						alt: project?.name ?? "",
						variant: "tower",
						priority: true
					})
				}), project && /* @__PURE__ */ jsxs(Link, {
					href: route("projects.show", project.slug),
					className: "absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-ink-900/55 px-3.5 py-2 text-xs font-medium text-canvas backdrop-blur-md transition-colors hover:bg-ink-900/70",
					children: [
						project.name,
						project.locality && ` · ${project.locality}`,
						" ",
						/* @__PURE__ */ jsx(ArrowUpRight, { className: "size-3.5" })
					]
				})]
			}),
			project?.rera && /* @__PURE__ */ jsx("div", {
				className: "glass absolute -left-4 top-[120px] w-[240px] animate-rise rounded-[20px] p-4 shadow-[0_24px_50px_-24px_rgb(31_31_27/0.4)] [animation-delay:.6s] sm:-left-14",
				children: /* @__PURE__ */ jsxs("div", {
					className: "animate-floaty",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-2 text-[13px] font-semibold text-brand-700",
							children: [
								/* @__PURE__ */ jsx(CircleCheck, {
									className: "size-4",
									"aria-hidden": true
								}),
								" RERA ",
								project.rera.status === "verified" ? "verified" : "registered"
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 break-all font-mono text-[11.5px] leading-normal text-ink-600",
							children: project.rera.number
						}),
						project.rera.checkedAt && /* @__PURE__ */ jsxs("p", {
							className: "mt-2.5 text-xs text-ink-400",
							children: ["Checked against GujRERA · ", formatDate(project.rera.checkedAt)]
						})
					]
				})
			}),
			spotlight && measurable && /* @__PURE__ */ jsx(Link, {
				href: route("developers.show", spotlight.slug),
				className: "absolute -right-2 top-[380px] w-[236px] animate-rise rounded-[22px] bg-brand-700/90 p-[18px] text-canvas shadow-[0_30px_60px_-28px_rgb(18_38_25/0.7)] backdrop-blur-md [animation-delay:.78s] sm:-right-7",
				children: /* @__PURE__ */ jsxs("span", {
					className: "block animate-floaty [animation-delay:1.6s]",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "block text-xs uppercase tracking-[.08em] text-canvas/70",
							children: spotlight.name
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "mt-2 block font-display text-[30px] font-semibold tracking-tight",
							children: [
								stats.onTime,
								" of ",
								stats.completed
							]
						}),
						/* @__PURE__ */ jsx("span", {
							className: "mb-3 block text-[13px] text-canvas/80",
							children: "completed on the RERA date"
						}),
						/* @__PURE__ */ jsx("span", {
							className: "block h-1.5 overflow-hidden rounded-full bg-canvas/20",
							children: /* @__PURE__ */ jsx("span", {
								className: "block h-full rounded-full bg-brand-100",
								style: { width: `${pct}%` }
							})
						})
					]
				})
			})
		]
	});
}
function SearchPanel({ city, suggestions }) {
	const [intent, setIntent] = useState("all");
	const [bhks, setBhks] = useState([]);
	const [budget, setBudget] = useState(null);
	const [trackRecord, setTrackRecord] = useState(false);
	const [area, setArea] = useState("");
	const [where, setWhere] = useState("");
	const [query, setQuery] = useState("");
	const lastQuery = useRef("");
	const chosen = INTENTS.find((i) => i.id === intent);
	const areaName = city?.localities.find((l) => l.slug === area)?.name;
	useEffect(() => {
		if (query.trim() === lastQuery.current) return;
		const timer = setTimeout(() => {
			lastQuery.current = query.trim();
			router.reload({
				only: ["suggestions"],
				data: { q: query.trim() || void 0 }
			});
		}, 250);
		return () => clearTimeout(timer);
	}, [query]);
	const summary = [
		chosen.label,
		areaName ?? (where.trim() ? `“${where.trim()}”` : `All of ${city?.name ?? "the city"}`),
		bhks.length ? `${[...bhks].sort().join(", ")} BHK` : "Any size",
		BUDGETS.find((b) => b.id === budget)?.label ?? "Any budget",
		...trackRecord ? ["best builder record first"] : []
	].join(" · ");
	const submit = (e) => {
		e.preventDefault();
		router.get(route("properties.index"), {
			city: city?.slug,
			...chosen.params,
			locality: area || void 0,
			q: !area && where.trim() ? where.trim() : void 0,
			bhk: bhks.length ? BHKS.filter((b) => bhks.includes(b.label)).flatMap((b) => b.values) : void 0,
			budget: budget ?? void 0,
			sort: trackRecord ? "track_record" : void 0
		});
	};
	const chip = "inline-flex min-h-11 items-center justify-center rounded-full transition-all duration-[400ms] active:scale-[.98] hover:-translate-y-px " + ease;
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "glass relative z-10 mt-8 max-w-[980px] animate-rise rounded-[32px] p-2.5 shadow-[var(--shadow-float)] [animation-delay:.6s] lg:-mt-32",
		"aria-label": "Search property",
		children: [
			/* @__PURE__ */ jsx("div", {
				role: "tablist",
				"aria-label": "What are you looking for",
				className: "flex flex-wrap gap-1 p-1.5",
				children: INTENTS.map((i) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": intent === i.id,
					onClick: () => setIntent(i.id),
					className: cn(chip, "px-5 text-[15px] font-semibold", intent === i.id ? "bg-brand-700 text-canvas shadow-[0_10px_24px_-14px_rgb(18_38_25/0.7)]" : "text-ink-600 hover:text-brand-700"),
					children: i.label
				}, i.id))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2 p-1.5",
				children: [
					/* @__PURE__ */ jsx(AreaPicker, {
						className: "flex-[3_1_300px]",
						inputId: "home-where",
						label: "Where",
						areas: city?.localities ?? [],
						cityName: city?.name,
						value: area,
						onSelect: (a) => setArea(a?.slug ?? ""),
						freeText: where,
						onFreeText: setWhere,
						onQuery: setQuery,
						projects: suggestions.projects,
						developers: suggestions.developers,
						allowFreeText: true,
						placeholder: "Area, project or builder"
					}),
					/* @__PURE__ */ jsxs("fieldset", {
						className: "flex min-w-0 flex-[2_1_220px] flex-col gap-2 rounded-[22px] border border-ink-900/[0.07] bg-surface px-5 py-3.5",
						children: [
							/* @__PURE__ */ jsx("legend", {
								className: "sr-only",
								children: "Bedrooms"
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
								"aria-hidden": true,
								children: "Bedrooms"
							}),
							/* @__PURE__ */ jsx("div", {
								className: "flex gap-1.5",
								children: BHKS.map((b) => {
									const on = bhks.includes(b.label);
									return /* @__PURE__ */ jsx("button", {
										type: "button",
										"aria-pressed": on,
										"aria-label": `${b.label} BHK`,
										onClick: () => setBhks(on ? bhks.filter((x) => x !== b.label) : [...bhks, b.label]),
										className: cn(chip, "min-w-11 border px-3 text-[15px] font-semibold", on ? "border-brand-700 bg-brand-700 text-canvas" : "border-ink-900/10 bg-canvas text-ink-600"),
										children: b.label
									}, b.label);
								})
							})
						]
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "submit",
						className: cn("group inline-flex min-h-16 flex-[0_0_auto] items-center justify-center gap-2.5 rounded-[22px] bg-brand-700 px-8 text-[17px] font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900 hover:shadow-[0_14px_30px_-12px_rgb(18_38_25/0.55)] max-sm:w-full", ease),
						children: ["Search ", /* @__PURE__ */ jsx(ArrowRight, { className: cn("size-[18px] transition-transform duration-300 group-hover:translate-x-1", ease) })]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2 px-3 pb-2.5 pt-2",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "mr-1 text-[13px] text-ink-400",
						children: "Budget"
					}),
					BUDGETS.map((b) => /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-pressed": budget === b.id,
						onClick: () => setBudget(budget === b.id ? null : b.id),
						className: cn(chip, "border px-4 text-sm font-medium", budget === b.id ? "border-brand-700 bg-brand-700/10 text-brand-700" : "border-ink-900/15 text-ink-600"),
						children: b.label
					}, b.id)),
					/* @__PURE__ */ jsx("span", { className: "flex-1" }),
					/* @__PURE__ */ jsxs("span", {
						className: "inline-flex min-h-11 items-center gap-2.5 text-sm text-ink-600",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							role: "switch",
							"aria-checked": trackRecord,
							"aria-labelledby": "track-record-label",
							onClick: () => setTrackRecord(!trackRecord),
							className: cn("relative h-7 w-12 rounded-full transition-colors duration-[400ms]", trackRecord ? "bg-brand-700" : "bg-[#d9d3c6]"),
							children: /* @__PURE__ */ jsx("span", { className: cn("absolute top-[3px] size-[22px] rounded-full bg-surface shadow-[0_2px_6px_rgb(0_0_0/0.18)] transition-[left] duration-[400ms]", ease, trackRecord ? "left-[23px]" : "left-[3px]") })
						}), /* @__PURE__ */ jsx("span", {
							id: "track-record-label",
							children: "Best builder record first"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "border-t border-ink-900/[0.07] px-4 pb-3.5 pt-3 text-sm text-ink-600",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "inline-block animate-rise font-semibold text-brand-700 [animation-duration:.45s]",
						children: summary
					}, summary),
					" ",
					"· only RERA-registered projects are shown"
				]
			})
		]
	});
}
function LocalityTicker({ city }) {
	const list = [...city.localities].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 14);
	return /* @__PURE__ */ jsx("section", {
		"aria-label": `Localities in ${city.name}`,
		className: "mt-24 overflow-hidden border-y border-ink-900/[0.08] py-5",
		children: /* @__PURE__ */ jsx("div", {
			className: "flex w-max animate-ticker gap-14 whitespace-nowrap font-display text-[30px] font-medium tracking-tight text-ink-600 hover:[animation-play-state:paused]",
			children: [...list, ...list].map((l, i) => /* @__PURE__ */ jsxs(Link, {
				href: route("categories.show", [city.slug, l.slug]),
				tabIndex: i >= list.length ? -1 : void 0,
				"aria-hidden": i >= list.length ? true : void 0,
				className: "inline-flex items-center gap-14 transition-colors hover:text-brand-700",
				children: [l.name, /* @__PURE__ */ jsx("span", {
					className: "size-2 rounded-full bg-brand-700/35",
					"aria-hidden": true
				})]
			}, `${l.slug}-${i}`))
		})
	});
}
function BuilderStory({ developer, project }) {
	const s = developer.stats;
	const total = Math.max(1, s?.completed ?? 0, (s?.completed ?? 0) + (s?.currentlyDelayed ?? 0));
	const rows = s ? [
		{
			label: "Completed on the RERA date",
			value: s.onTime,
			color: "bg-brand-700"
		},
		{
			label: "Completed after an extension",
			value: s.late,
			color: "bg-accent-500"
		},
		{
			label: "Ongoing, past its original date",
			value: s.currentlyDelayed,
			color: "bg-ink-400"
		}
	] : [];
	return /* @__PURE__ */ jsx("section", {
		className: "mx-auto max-w-[1320px] px-6 pt-32 md:pt-36",
		"aria-labelledby": "builder-story-title",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-16 lg:flex-row lg:items-center lg:gap-18",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "relative h-[560px] min-w-0 lg:h-[620px] lg:flex-[6]",
				children: [/* @__PURE__ */ jsx("div", {
					className: "group absolute left-0 top-0 h-[86%] w-[86%] overflow-hidden rounded-[28px] sm:w-[78%]",
					children: /* @__PURE__ */ jsx("div", {
						className: cn("parallax absolute inset-x-0 -inset-y-10 transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
						children: /* @__PURE__ */ jsx(Cover, {
							src: project?.cover,
							alt: project?.name ?? "",
							variant: "courtyard"
						})
					})
				}), /* @__PURE__ */ jsxs(Link, {
					href: route("developers.show", developer.slug),
					className: cn("glass absolute bottom-0 right-0 w-[88%] rounded-[26px] p-6 shadow-[var(--shadow-float)] transition-all duration-500 hover:-translate-y-1 sm:w-[60%]", ease),
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "flex items-center gap-3",
							children: [developer.logo ? /* @__PURE__ */ jsx("img", {
								src: developer.logo,
								alt: "",
								className: "size-9 rounded-lg border border-line bg-surface object-contain p-0.5"
							}) : /* @__PURE__ */ jsx("span", {
								className: "grid size-9 place-items-center rounded-lg bg-brand-50 font-display font-bold text-brand-700",
								children: developer.name.charAt(0)
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-[13px] font-semibold text-ink-600",
								children: ["Track record · ", developer.name]
							})]
						}),
						rows.length > 0 && s && s.completed + s.currentlyDelayed > 0 ? /* @__PURE__ */ jsx("span", {
							className: "mt-5 flex flex-col gap-3.5",
							children: rows.map((r) => /* @__PURE__ */ jsxs("span", {
								className: "block",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "flex justify-between text-sm text-ink-900",
									children: [/* @__PURE__ */ jsx("span", { children: r.label }), /* @__PURE__ */ jsx("span", {
										className: "font-semibold",
										children: r.value
									})]
								}), /* @__PURE__ */ jsx("span", {
									className: "mt-1.5 block h-1.5 rounded-full bg-[#ece6da]",
									children: /* @__PURE__ */ jsx("span", {
										className: cn("block h-full rounded-full", r.color),
										style: { width: `${Math.round(r.value / total * 100)}%` }
									})
								})]
							}, r.label))
						}) : /* @__PURE__ */ jsx("span", {
							className: "mt-4 block text-sm text-ink-600",
							children: "No completed RERA projects to measure yet."
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "mt-4 block text-xs text-ink-400",
							children: [
								"Counted from GujRERA filings",
								s?.computedAt ? ` · updated ${formatDate(s.computedAt)}` : "",
								". Never a score, never a ranking."
							]
						})
					]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "reveal-on-scroll min-w-0 lg:flex-[5]",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-sm font-semibold uppercase tracking-[.1em] text-brand-700",
						children: "Look past the brochure"
					}),
					/* @__PURE__ */ jsx("h2", {
						id: "builder-story-title",
						className: "mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.04em] text-ink-900 md:text-[64px]",
						children: "A builder's past is the best brochure."
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-6 text-lg leading-relaxed text-ink-600",
						children: "Behind most projects is a new company formed just for it. We trace each one back to the builder you know, then show what that builder has finished, extended and left waiting — straight from the regulator's records."
					}),
					/* @__PURE__ */ jsxs(Link, {
						href: route("developers.index"),
						className: cn("group mt-8 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-brand-700 px-7 font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900", ease),
						children: ["Browse builders ", /* @__PURE__ */ jsx(ArrowRight, { className: cn("size-[18px] transition-transform duration-300 group-hover:translate-x-1", ease) })]
					})
				]
			})]
		})
	});
}
function MosaicTile({ project, large = false, dark = false, className }) {
	const config = bhkLabel(project.bhk) ?? (project.unitTypes.length ? project.unitTypes.map((t) => t.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())).join(", ") : null);
	const meta = [
		project.locality,
		statusLabel(project.status),
		project.rera?.status === "verified" ? "RERA verified" : null
	].filter(Boolean).join(" · ");
	const tile = cn("group relative block overflow-hidden rounded-[30px] transition-all duration-[600ms] hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", ease, className);
	if (dark && !project.cover) return /* @__PURE__ */ jsxs(Link, {
		href: route("projects.show", project.slug),
		className: cn(tile, "flex min-h-[270px] flex-col justify-between bg-brand-700 p-7 text-canvas"),
		children: [/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {
			className: "block text-[13px] text-canvas/75",
			children: meta
		}), /* @__PURE__ */ jsx("span", {
			className: "mt-2 block font-display text-[30px] font-semibold tracking-tight",
			children: project.name
		})] }), /* @__PURE__ */ jsxs("span", {
			className: "flex items-end justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "max-w-[260px] text-[15px] leading-normal text-canvas/85",
				children: [project.possession ? `RERA completion ${formatMonth(project.possession)}` : config, project.developer && /* @__PURE__ */ jsxs("span", {
					className: "block text-canvas/70",
					children: ["by ", project.developer.name]
				})]
			}), /* @__PURE__ */ jsx("span", {
				className: "grid size-12 shrink-0 place-items-center rounded-full bg-canvas text-brand-700 transition-transform duration-500 group-hover:rotate-45",
				children: /* @__PURE__ */ jsx(ArrowUpRight, {
					className: "size-[18px]",
					"aria-hidden": true
				})
			})]
		})]
	});
	return /* @__PURE__ */ jsxs(Link, {
		href: route("projects.show", project.slug),
		className: cn(tile, large ? "min-h-[460px] lg:min-h-[560px]" : "min-h-[270px] flex-1", "text-canvas"),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: cn("absolute inset-0 transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
				children: /* @__PURE__ */ jsx(Cover, {
					src: project.cover,
					alt: "",
					variant: large ? "row" : "arch"
				})
			}),
			/* @__PURE__ */ jsx("span", {
				className: "absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#141e16]/80 to-transparent",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsxs("span", {
				className: cn("absolute", large ? "inset-x-8 bottom-8" : "inset-x-6 bottom-6"),
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "inline-flex rounded-full bg-canvas/20 px-3 py-1.5 text-[13px] backdrop-blur-md",
						children: meta
					}),
					/* @__PURE__ */ jsx("span", {
						className: cn("mt-3 block font-display font-semibold tracking-tight", large ? "text-[40px] leading-tight" : "text-[28px]"),
						children: project.name
					}),
					/* @__PURE__ */ jsx("span", {
						className: "mt-1 block text-[15px] text-canvas/85",
						children: [
							project.developer && `by ${project.developer.name}`,
							config,
							priceRange(project.priceMin, project.priceMax, project.priceOnRequest)
						].filter(Boolean).join(" · ")
					})
				]
			})
		]
	});
}
function ReraLookup() {
	const [number, setNumber] = useState("");
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: (e) => {
			e.preventDefault();
			router.get(route("rera.search"), { number });
		},
		className: "mt-10 max-w-[520px] rounded-[24px] border border-ink-900/10 bg-surface p-2 pl-5 transition-colors focus-within:border-brand-500",
		children: [/* @__PURE__ */ jsx("label", {
			htmlFor: "rera-number",
			className: "block pt-2 text-xs font-semibold uppercase tracking-wider text-ink-400",
			children: "Check any RERA number"
		}), /* @__PURE__ */ jsxs("span", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx("input", {
				id: "rera-number",
				value: number,
				onChange: (e) => setNumber(e.target.value),
				placeholder: "PR/GJ/AHMEDABAD/…",
				className: "min-w-0 flex-1 bg-transparent py-2 font-mono text-[15px] text-ink-900 outline-none placeholder:text-ink-400"
			}), /* @__PURE__ */ jsx("button", {
				type: "submit",
				disabled: number.trim().length < 6,
				className: "inline-flex min-h-11 items-center rounded-[18px] bg-brand-700 px-5 font-semibold text-canvas transition-colors hover:bg-brand-900 disabled:opacity-40",
				children: "Check"
			})]
		})]
	});
}
//#endregion
export { Home as default };

//# sourceMappingURL=home-OOFtOt5b.js.map