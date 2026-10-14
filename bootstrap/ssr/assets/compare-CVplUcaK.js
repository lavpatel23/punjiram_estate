import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn } from "./utils-DDbszgiv.js";
import { t as PublicLayout } from "./public-layout-CYCOcfIh.js";
import { n as VerificationBadge } from "./verification-badge-DKjpkWlA.js";
import { t as PageHero } from "./page-hero-7IhrsWp1.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpRight, Check, Copy, GitCompareArrows, Save } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/public/compare.tsx
/** Side-by-side, factual only — no "winner" highlighting (requirements §2). */
function Compare({ type, items, rows, savedId, shareUrl }) {
	const { auth } = usePage().props;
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
		/* @__PURE__ */ jsx("div", {
			className: "mx-auto max-w-[1320px] px-3 sm:px-6",
			children: items.length < 2 ? /* @__PURE__ */ jsx("div", {
				className: "animate-rise [animation-delay:.3s]",
				children: /* @__PURE__ */ jsx(EmptyState, {
					icon: GitCompareArrows,
					title: `Pick at least two ${plural}`,
					description: `Use the Compare button on any ${type} to add it here — up to four at a time.`,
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
			})
		})
	] });
}
//#endregion
export { Compare as default };

//# sourceMappingURL=compare-CVplUcaK.js.map