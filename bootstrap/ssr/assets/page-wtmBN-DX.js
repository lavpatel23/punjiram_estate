import { n as cn } from "./utils-DDbszgiv.js";
import { t as PublicLayout } from "./public-layout-CYCOcfIh.js";
import { n as VerificationBadge, t as BADGES } from "./verification-badge-DKjpkWlA.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { Head, Link } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight } from "lucide-react";
//#region resources/js/pages/public/page.tsx
var TITLES = {
	about: "About PUNJIRAM",
	"how-we-verify": "How we verify",
	methodology: "Track record methodology",
	privacy: "Privacy policy",
	terms: "Terms of use"
};
var EYEBROWS = {
	about: "About us",
	"how-we-verify": "Verification",
	methodology: "Methodology",
	privacy: "Legal",
	terms: "Legal"
};
/** Editorial long-form rhythm: a lead paragraph, then calm body copy at a readable measure. */
var prose = cn("max-w-[68ch] space-y-6 text-[17px] leading-[1.75] text-ink-600 md:text-lg", "[&>p:first-child]:font-display [&>p:first-child]:text-[22px] [&>p:first-child]:leading-[1.45] [&>p:first-child]:tracking-[-0.015em] [&>p:first-child]:text-ink-900 md:[&>p:first-child]:text-[26px]", "[&_strong]:font-semibold [&_strong]:text-ink-900");
var ease = "ease-[var(--ease-out-soft)]";
var BADGE_MEANING = {
	verified: "Checked by our team against an official or trusted source.",
	source_available: "Comes from a named source (usually the RERA portal) that we link to, not yet independently checked.",
	developer_provided: "Supplied by the developer — useful, but not independently verified.",
	under_review: "Our team is reviewing it now.",
	public_record: "From a public source such as a RERA order, court record or news report.",
	disputed: "The developer has responded to this record; their response is shown alongside it."
};
function StaticPage({ page }) {
	const title = TITLES[page] ?? "PUNJIRAM";
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [/* @__PURE__ */ jsx(Head, { title }), /* @__PURE__ */ jsxs("article", {
		className: "mx-auto max-w-[1320px] px-6 pb-16 pt-6",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: [{
				label: title,
				href: null
			}] }),
			/* @__PURE__ */ jsxs("header", {
				className: "mt-10 max-w-[900px] md:mt-16",
				children: [/* @__PURE__ */ jsx("p", {
					className: "mb-6 inline-flex animate-rise items-center rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]",
					children: EYEBROWS[page] ?? "PUNJIRAM"
				}), /* @__PURE__ */ jsx("h1", {
					className: "animate-rise font-display text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] text-ink-900 [animation-delay:.12s] sm:text-[64px] lg:text-[84px]",
					children: title
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-12 grid grid-cols-1 gap-12 border-t border-ink-900/[0.08] pt-12 md:mt-16 md:pt-16 lg:grid-cols-[1fr_260px] lg:gap-20",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn(prose, "animate-rise [animation-delay:.24s]"),
					children: [
						page === "about" && /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("p", { children: "PUNJIRAM is a developer-first property discovery and verification platform for the primary market, starting in Ahmedabad." }),
							/* @__PURE__ */ jsx("p", { children: "Most portals start from the property and treat the builder as a name on a card. We do the opposite: every project links to its developer, every developer links to all their past, ongoing and upcoming projects, and every important fact shows where it came from." }),
							/* @__PURE__ */ jsx("p", { children: "We list only RERA-registered new projects. No resale, rental or broker listings." })
						] }),
						page === "how-we-verify" && /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("p", { children: "Project and developer data is imported from the official Gujarat RERA portal. Nothing goes live until a PUNJIRAM reviewer has checked it — and the person who imported data cannot approve it themselves." }),
							/* @__PURE__ */ jsx("p", { children: "Every fact carries a badge. Tap or click a badge to see its source and when it was last checked." }),
							/* @__PURE__ */ jsx("ul", {
								className: "divide-y divide-ink-900/[0.08] overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface",
								children: Object.keys(BADGE_MEANING).map((s) => /* @__PURE__ */ jsxs("li", {
									className: "reveal-on-scroll flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6",
									children: [/* @__PURE__ */ jsx("span", {
										className: "w-48 shrink-0",
										children: /* @__PURE__ */ jsx(VerificationBadge, { status: s })
									}), /* @__PURE__ */ jsx("span", {
										className: "text-[15px] leading-relaxed",
										children: BADGE_MEANING[s]
									})]
								}, s))
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-ink-600",
								children: [Object.keys(BADGES).length, " statuses in total; \"Not verified\" is used when a claim could not be confirmed."]
							}),
							/* @__PURE__ */ jsx("p", { children: "We never host documents downloaded from the RERA portal. We link to the official page instead, so you always see the original." })
						] }),
						page === "methodology" && /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("p", { children: "A developer's track record is calculated from the RERA registrations of their published projects, across every legal company the brand uses." }),
							/* @__PURE__ */ jsxs("ul", {
								className: "space-y-0 border-y border-ink-900/[0.08] [&>li]:relative [&>li]:border-t [&>li]:border-ink-900/[0.08] [&>li]:py-4 [&>li]:pl-7 [&>li:first-child]:border-0 [&>li]:before:absolute [&>li]:before:left-1 [&>li]:before:top-[1.6em] [&>li]:before:size-2 [&>li]:before:rounded-full [&>li]:before:bg-brand-700/40",
								children: [
									/* @__PURE__ */ jsxs("li", { children: [
										/* @__PURE__ */ jsx("strong", { children: "On time" }),
										" — completed (building-use / occupancy certificate for every block) on or before the",
										" ",
										/* @__PURE__ */ jsx("strong", { children: "original" }),
										" RERA completion date."
									] }),
									/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Completed after original date" }), " — completed, but later than the original date (extensions do not reset this)."] }),
									/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Currently past original date" }), " — still under construction after the original date."] }),
									/* @__PURE__ */ jsx("li", { children: "Projects registered before RERA (2017) count in totals but not in on-time figures." })
								]
							}),
							/* @__PURE__ */ jsx("p", { children: "A PUNJIRAM Project Score and Developer Score will follow in a later phase, with their method published here first." })
						] }),
						page === "privacy" && /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("p", { children: "We collect only what we need: your account details, the projects you save and the enquiries you send." }),
							/* @__PURE__ */ jsx("p", { children: "When you send an enquiry, we share your name and contact details with that developer only after you give consent on the form." }),
							/* @__PURE__ */ jsx("p", { children: "We do not publish personal contact details of individuals from RERA records — only names and roles." }),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-ink-600",
								children: "Full policy text to be finalised with legal review before launch."
							})
						] }),
						page === "terms" && /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("p", { children: "PUNJIRAM presents information from public sources and developers, with the source shown. Always confirm details with the official RERA record and the developer before you decide." }),
							/* @__PURE__ */ jsx("p", { children: "Prices are indicative and may exclude taxes and charges." }),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-ink-600",
								children: "Full terms to be finalised with legal review before launch."
							})
						] })
					]
				}), /* @__PURE__ */ jsx("aside", {
					className: "lg:pt-2",
					"aria-label": "More from PUNJIRAM",
					children: /* @__PURE__ */ jsxs("nav", {
						className: "lg:sticky lg:top-[110px]",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
							children: "More from PUNJIRAM"
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-3 border-t border-ink-900/[0.08]",
							children: Object.entries(TITLES).map(([slug, label]) => /* @__PURE__ */ jsx("li", {
								className: "border-b border-ink-900/[0.08]",
								children: /* @__PURE__ */ jsxs(Link, {
									href: route("pages.show", slug),
									"aria-current": slug === page ? "page" : void 0,
									className: cn("group flex min-h-12 items-center justify-between gap-3 py-3 text-[15px] transition-colors duration-300", slug === page ? "font-semibold text-brand-700" : "text-ink-600 hover:text-brand-700"),
									children: [label, /* @__PURE__ */ jsx(ArrowRight, {
										className: cn("size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1", ease),
										"aria-hidden": true
									})]
								})
							}, slug))
						})]
					})
				})]
			})
		]
	})] });
}
//#endregion
export { StaticPage as default };

//# sourceMappingURL=page-wtmBN-DX.js.map