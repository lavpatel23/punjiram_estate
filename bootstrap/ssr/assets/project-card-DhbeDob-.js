import { a as formatMonth, l as statusLabel, n as cn, s as priceRange, t as bhkLabel } from "./utils-Dwg57jGR.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as TrackRecordLine } from "./track-record-BnYGlDXn.js";
import { t as Cover } from "./cover-D8mDTUBN.js";
import { Link, router, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { CalendarDays, GitCompareArrows, Heart, MapPin } from "lucide-react";
//#region resources/js/components/public/item-actions.tsx
var plural = (k) => k === "project" ? "projects" : "developers";
/** Add to / remove from the compare tray (session — no account needed). */
function CompareButton({ kind, slug, compact = false, className }) {
	const { compare } = usePage().props;
	const active = compare[kind].some((i) => i.slug === slug);
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: active ? "secondary" : "ghost",
		size: compact ? "sm" : "md",
		"aria-pressed": active,
		className: cn(active && "border-brand-500 text-brand-700", className),
		onClick: () => router.post(route("compare.toggle", [plural(kind), slug]), {}, {
			preserveScroll: true,
			preserveState: true
		}),
		children: [
			/* @__PURE__ */ jsx(GitCompareArrows, {}),
			" ",
			active ? "Comparing" : "Compare"
		]
	});
}
/** Save to the buyer's account; guests are sent to sign in. */
function SaveButton({ kind, slug, compact = false, className }) {
	const { auth, saved } = usePage().props;
	const active = !!saved?.[kind].includes(slug);
	if (!auth.user) return /* @__PURE__ */ jsx(Button, {
		asChild: true,
		variant: "ghost",
		size: compact ? "sm" : "md",
		className,
		children: /* @__PURE__ */ jsxs(Link, {
			href: route("login"),
			children: [/* @__PURE__ */ jsx(Heart, {}), " Save"]
		})
	});
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: "ghost",
		size: compact ? "sm" : "md",
		"aria-pressed": active,
		className,
		onClick: () => router.post(route("saved.toggle", [plural(kind), slug]), {}, {
			preserveScroll: true,
			preserveState: true
		}),
		children: [
			/* @__PURE__ */ jsx(Heart, { className: cn(active && "fill-red-500 text-red-500") }),
			" ",
			active ? "Saved" : "Save"
		]
	});
}
//#endregion
//#region resources/js/components/public/project-card.tsx
var ease = "ease-[var(--ease-out-soft)]";
/** Project card with the builder strip (requirements §4.2: every card shows the builder and their track record). */
function ProjectCard({ project, className }) {
	const config = bhkLabel(project.bhk) ?? (project.unitTypes.length ? project.unitTypes.map((t) => t.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())).join(", ") : null);
	return /* @__PURE__ */ jsxs("article", {
		className: cn("group flex w-full min-w-0 flex-col overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", ease, className),
		children: [/* @__PURE__ */ jsxs(Link, {
			href: route("projects.show", project.slug),
			className: "relative block aspect-[4/3] overflow-hidden",
			tabIndex: -1,
			"aria-hidden": true,
			children: [
				/* @__PURE__ */ jsx("span", {
					className: cn("absolute inset-0 transition-transform duration-[1400ms] group-hover:scale-[1.05]", ease),
					children: /* @__PURE__ */ jsx(Cover, {
						src: project.cover,
						alt: "",
						variant: "row"
					})
				}),
				/* @__PURE__ */ jsx("span", { className: "absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#141e16]/45 to-transparent" }),
				/* @__PURE__ */ jsx("span", {
					className: "absolute left-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink-900 backdrop-blur-md",
					children: statusLabel(project.status)
				}),
				project.locality && /* @__PURE__ */ jsxs("span", {
					className: "absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink-900/40 px-3 py-1 text-xs text-canvas backdrop-blur-md",
					children: [
						/* @__PURE__ */ jsx(MapPin, {
							className: "size-3",
							"aria-hidden": true
						}),
						" ",
						[project.locality, project.city].filter(Boolean).join(", ")
					]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-1 flex-col gap-3.5 p-5",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "font-display text-[22px] font-semibold leading-tight tracking-tight",
					children: /* @__PURE__ */ jsx(Link, {
						href: route("projects.show", project.slug),
						className: "transition-colors hover:text-brand-700",
						children: project.name
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1",
					children: [/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-ink-900",
						children: priceRange(project.priceMin, project.priceMax, project.priceOnRequest)
					}), config && /* @__PURE__ */ jsx("p", {
						className: "text-sm text-ink-600",
						children: config
					})]
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2 text-xs",
					children: [project.rera && /* @__PURE__ */ jsx(VerificationBadge, {
						status: project.rera.status,
						source: {
							name: "GujRERA portal",
							url: project.rera.sourceUrl,
							checkedAt: project.rera.checkedAt
						}
					}), project.possession && /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1 text-ink-600",
						children: [
							/* @__PURE__ */ jsx(CalendarDays, {
								className: "size-3.5",
								"aria-hidden": true
							}),
							" RERA completion ",
							formatMonth(project.possession)
						]
					})]
				}),
				project.rera && /* @__PURE__ */ jsx("p", {
					className: "truncate font-mono text-[11px] text-ink-400",
					title: project.rera.number,
					children: project.rera.number
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "-mx-2 flex gap-1",
					children: [/* @__PURE__ */ jsx(CompareButton, {
						kind: "project",
						slug: project.slug,
						compact: true
					}), /* @__PURE__ */ jsx(SaveButton, {
						kind: "project",
						slug: project.slug,
						compact: true
					})]
				}),
				project.developer && /* @__PURE__ */ jsxs(Link, {
					href: route("developers.show", project.developer.slug),
					className: "mt-auto flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm transition-colors duration-300 hover:bg-brand-50",
					children: [/* @__PURE__ */ jsx("span", {
						className: "grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface font-display font-bold text-brand-700",
						children: project.developer.logo ? /* @__PURE__ */ jsx("img", {
							src: project.developer.logo,
							alt: "",
							className: "size-full object-contain p-0.5"
						}) : project.developer.name.charAt(0)
					}), /* @__PURE__ */ jsxs("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsxs("span", {
							className: "block truncate font-semibold text-ink-900",
							children: ["by ", project.developer.name]
						}), /* @__PURE__ */ jsx("span", {
							className: "block truncate text-xs text-ink-600",
							children: /* @__PURE__ */ jsx(TrackRecordLine, { stats: project.developer.stats })
						})]
					})]
				})
			]
		})]
	});
}
//#endregion
export { CompareButton as n, SaveButton as r, ProjectCard as t };

//# sourceMappingURL=project-card-DhbeDob-.js.map