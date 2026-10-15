import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as PageHero } from "./page-hero-CMRcjp9E.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpRight, Check, Copy, GitCompareArrows, Plus, Save, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/pages/public/compare.tsx
/** Side-by-side, factual only — no "winner" highlighting (requirements §2). */
function Compare({ type, items, rows, savedId, shareUrl, choices }) {
	const { auth, compare } = usePage().props;
	const [copied, setCopied] = useState(false);
	const plural = type === "project" ? "projects" : "developers";
	const title = `Compare ${plural}`;
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsx(Head, {
			title,
			children: /* @__PURE__ */ jsx("meta", {
				name: "robots",
				content: "noindex"
			})
		}),
		/* @__PURE__ */ jsx("div", {
			className: "mx-auto max-w-[1320px] px-6 pt-6",
			children: /* @__PURE__ */ jsx(Breadcrumbs, { items: [{
				label: title,
				href: null
			}] })
		}),
		/* @__PURE__ */ jsx(PageHero, {
			className: "md:pt-8",
			eyebrow: /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(GitCompareArrows, {
					className: "size-4",
					"aria-hidden": true
				}),
				" ",
				savedId ? "Saved comparison" : "Side by side"
			] }),
			title,
			description: "Facts side by side, each with its source. We don't rank or score them.",
			actions: /* @__PURE__ */ jsxs(Fragment, { children: [items.length >= 2 && (shareUrl ? /* @__PURE__ */ jsxs(Button, {
				variant: "secondary",
				onClick: () => {
					navigator.clipboard?.writeText(shareUrl);
					setCopied(true);
				},
				"aria-live": "polite",
				children: [
					copied ? /* @__PURE__ */ jsx(Check, {}) : /* @__PURE__ */ jsx(Copy, {}),
					" ",
					copied ? "Link copied" : "Copy share link"
				]
			}) : /* @__PURE__ */ jsxs(Button, {
				onClick: () => router.post(route("compare.save", plural)),
				children: [
					/* @__PURE__ */ jsx(Save, {}),
					" ",
					auth.user ? "Save comparison" : "Get share link"
				]
			})), /* @__PURE__ */ jsx(Button, {
				asChild: true,
				variant: "ghost",
				children: /* @__PURE__ */ jsxs(Link, {
					href: route("compare.show", type === "project" ? "developers" : "projects"),
					children: [
						"Compare ",
						type === "project" ? "developers" : "projects",
						" instead"
					]
				})
			})] })
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-[1320px] px-3 sm:px-6",
			children: [!savedId && /* @__PURE__ */ jsx(Picker, {
				type,
				items,
				choices,
				max: compare.max
			}), items.length < 2 ? /* @__PURE__ */ jsx("div", {
				className: "animate-rise [animation-delay:.3s]",
				children: /* @__PURE__ */ jsx(EmptyState, {
					icon: GitCompareArrows,
					title: `Pick at least two ${plural}`,
					description: `Pick them above, or use the Compare button on any ${type} page — up to ${compare.max} at a time.`,
					action: /* @__PURE__ */ jsx(Button, {
						asChild: true,
						variant: "secondary",
						children: /* @__PURE__ */ jsxs(Link, {
							href: type === "project" ? route("properties.index") : route("developers.index"),
							children: ["Browse ", plural]
						})
					})
				})
			}) : /* @__PURE__ */ jsx("div", {
				className: "animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-float)] [animation-delay:.35s]",
				children: /* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					tabIndex: 0,
					role: "region",
					"aria-label": `${title} table`,
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
							className: "sticky left-0 z-10 w-36 border-b border-r border-ink-900/[0.07] bg-surface px-4 py-5 align-bottom text-xs font-semibold uppercase tracking-wider text-ink-400 sm:w-56 sm:px-6",
							scope: "col",
							children: savedId ? "Saved comparison" : /* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Fact"
							})
						}), items.map((item, i) => /* @__PURE__ */ jsx("th", {
							className: "min-w-[180px] border-b border-ink-900/[0.07] px-4 py-5 align-top font-normal sm:px-6",
							scope: "col",
							children: /* @__PURE__ */ jsxs("span", {
								className: "block animate-rise",
								style: { animationDelay: `${.45 + i * .08}s` },
								children: [/* @__PURE__ */ jsxs(Link, {
									href: type === "project" ? route("projects.show", item.slug) : route("developers.show", item.slug),
									className: cn("group inline-flex items-start gap-1.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em] text-ink-900 transition-colors hover:text-brand-700"),
									children: [item.name, /* @__PURE__ */ jsx(ArrowUpRight, {
										className: "mt-1 size-4 shrink-0 text-brand-700 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
										"aria-hidden": true
									})]
								}), /* @__PURE__ */ jsx("span", {
									className: "mt-2 block",
									children: "rera" in item && item.rera ? /* @__PURE__ */ jsx(VerificationBadge, {
										status: item.rera.status,
										source: {
											name: "GujRERA portal",
											url: item.rera.sourceUrl,
											checkedAt: item.rera.checkedAt
										}
									}) : "verificationStatus" in item ? /* @__PURE__ */ jsx(VerificationBadge, { status: item.verificationStatus }) : null
								})]
							})
						}, "slug" in item ? item.slug : ""))] }) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((row, r) => /* @__PURE__ */ jsxs("tr", {
							className: "group/row",
							children: [/* @__PURE__ */ jsxs("th", {
								scope: "row",
								className: cn("sticky left-0 z-10 border-r border-ink-900/[0.07] px-4 py-4 align-top font-semibold text-ink-900 transition-colors group-hover/row:bg-canvas sm:px-6", r % 2 ? "bg-surface" : "bg-[#faf7f0]", r < rows.length - 1 && "border-b"),
								children: [row.label, row.source && /* @__PURE__ */ jsxs("span", {
									className: "mt-1 block text-xs font-normal text-ink-600",
									children: ["Source: ", row.source]
								})]
							}), row.values.map((v, i) => /* @__PURE__ */ jsx("td", {
								className: cn("break-words border-ink-900/[0.07] px-4 py-4 align-top text-[15px] text-ink-900 transition-colors group-hover/row:bg-canvas sm:px-6", r % 2 ? "bg-surface" : "bg-[#faf7f0]", r < rows.length - 1 && "border-b", v === null && "text-ink-400"),
								children: v ?? "—"
							}, i))]
						}, row.label)) })]
					})
				})
			})]
		})
	] });
}
/**
* Pick what to compare without leaving the page: the chosen items as chips, plus a search
* over everything published. Matches come from the server (`choices`) on a partial reload.
*/
function Picker({ type, items, choices, max }) {
	const [q, setQ] = useState("");
	const first = useRef(true);
	const plural = type === "project" ? "projects" : "developers";
	const full = items.length >= max;
	useEffect(() => {
		if (first.current) {
			first.current = false;
			return;
		}
		const timer = setTimeout(() => router.reload({
			only: ["choices"],
			data: { add_q: q || void 0 }
		}), 300);
		return () => clearTimeout(timer);
	}, [q]);
	const toggle = (slug) => router.post(route("compare.toggle", [plural, slug]), {}, {
		preserveScroll: true,
		preserveState: true
	});
	return /* @__PURE__ */ jsxs("section", {
		className: "mb-6 animate-rise rounded-[28px] border border-ink-900/[0.07] bg-surface p-4 shadow-[var(--shadow-card)] [animation-delay:.25s] sm:p-6",
		"aria-label": `Choose ${plural} to compare`,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "text-sm font-semibold text-ink-900",
					children: [
						items.length,
						" of ",
						max,
						" ",
						plural,
						" picked"
					]
				}), items.length > 0 && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => router.post(route("compare.clear", plural), {}, { preserveScroll: true }),
					className: "text-sm font-semibold text-ink-600 underline-offset-4 hover:text-ink-900 hover:underline",
					children: "Clear all"
				})]
			}),
			items.length > 0 && /* @__PURE__ */ jsx("ul", {
				className: "mt-3 flex flex-wrap gap-2",
				children: items.map((item) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-0.5 rounded-full border border-ink-900/[0.07] bg-canvas py-1 pl-3.5 text-sm font-medium text-ink-900",
					children: [/* @__PURE__ */ jsx("span", {
						className: "max-w-[14rem] truncate",
						children: item.name
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => toggle(item.slug),
						"aria-label": `Remove ${item.name}`,
						className: "grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:text-ink-900",
						children: /* @__PURE__ */ jsx("span", {
							className: "grid size-6 place-items-center rounded-full transition-colors hover:bg-ink-900/[0.06]",
							children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
						})
					})]
				}, item.slug))
			}),
			full ? /* @__PURE__ */ jsxs("p", {
				className: "mt-3 text-sm text-ink-600",
				children: [
					"That's the maximum. Remove one to swap in another ",
					type,
					"."
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "relative block sm:max-w-md",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "sr-only",
							children: ["Search ", plural]
						}),
						/* @__PURE__ */ jsx(Search, {
							className: "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400",
							"aria-hidden": true
						}),
						/* @__PURE__ */ jsx(Input, {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: type === "project" ? "Search by project, developer or locality" : "Search developers",
							className: "pl-10"
						})
					]
				}), choices.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-sm text-ink-400",
					children: q.trim() === "" ? `Nothing left to add.` : `No ${plural} match “${q}”.`
				}) : /* @__PURE__ */ jsx("ul", {
					className: "mt-3 flex flex-wrap gap-2",
					children: choices.map((c) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => toggle(c.slug),
						className: "group flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-canvas py-1.5 pl-3 pr-4 text-left text-sm transition-colors hover:border-brand-500 hover:bg-brand-50",
						children: [/* @__PURE__ */ jsx(Plus, {
							className: "size-4 shrink-0 text-brand-700",
							"aria-hidden": true
						}), /* @__PURE__ */ jsxs("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block max-w-[16rem] truncate font-medium text-ink-900",
								children: c.name
							}), c.hint && /* @__PURE__ */ jsx("span", {
								className: "block max-w-[16rem] truncate text-xs text-ink-600",
								children: c.hint
							})]
						})]
					}) }, c.slug))
				})]
			})
		]
	});
}
//#endregion
export { Compare as default };

//# sourceMappingURL=compare-DddrIWQb.js.map