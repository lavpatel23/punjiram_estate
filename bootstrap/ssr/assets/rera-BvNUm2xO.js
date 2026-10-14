import { i as formatMonth, n as cn, r as formatDate } from "./utils-DDbszgiv.js";
import { t as PublicLayout } from "./public-layout-CYCOcfIh.js";
import { n as VerificationBadge } from "./verification-badge-DKjpkWlA.js";
import { t as ArchitectureArt } from "./architecture-art-BI0-TOSY.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { Head, Link, router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, ArrowUpRight, CircleCheck, ExternalLink, SearchX, ShieldCheck } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/public/rera.tsx
var ease = "ease-[var(--ease-out-soft)]";
function Rera({ number, searched, result, suggestions, portalUrl }) {
	const [value, setValue] = useState(number);
	const search = (n) => router.get(route("rera.search"), { number: n }, { preserveScroll: true });
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [/* @__PURE__ */ jsxs(Head, {
		title: "Check a RERA registration number",
		children: [/* @__PURE__ */ jsx("meta", {
			name: "description",
			content: "Look up a Gujarat RERA project registration number and see its dates, extensions and verification status."
		}), /* @__PURE__ */ jsx("meta", {
			name: "robots",
			content: searched ? "noindex" : "index"
		})]
	}), /* @__PURE__ */ jsxs("section", {
		className: "mx-auto max-w-[1320px] px-6 pb-16 pt-6",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: [{
				label: "RERA check",
				href: null
			}] }),
			/* @__PURE__ */ jsxs("div", {
				className: "relative mt-8 md:mt-12",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "mb-6 inline-flex animate-rise items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700 [animation-delay:.05s]",
						children: [/* @__PURE__ */ jsx(ShieldCheck, {
							className: "size-4",
							"aria-hidden": true
						}), " Gujarat RERA lookup"]
					}),
					/* @__PURE__ */ jsxs("h1", {
						className: "max-w-[980px] animate-rise font-display text-[48px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 [animation-delay:.12s] sm:text-[72px] lg:text-[96px]",
						children: [
							"Check a ",
							/* @__PURE__ */ jsx("span", {
								className: "text-brand-700",
								children: "RERA"
							}),
							" number."
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-6 max-w-[560px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.22s]",
						children: "Paste a Gujarat RERA project registration number to see what we hold on record."
					}),
					/* @__PURE__ */ jsx("form", {
						onSubmit: (e) => {
							e.preventDefault();
							search(value);
						},
						className: "glass mt-10 max-w-[920px] animate-rise rounded-[32px] p-2.5 shadow-[var(--shadow-float)] [animation-delay:.34s]",
						children: /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-2 sm:flex-row",
							children: [/* @__PURE__ */ jsxs("label", {
								className: "flex min-w-0 flex-1 flex-col gap-1 rounded-[24px] border border-ink-900/[0.07] bg-surface px-5 py-3.5 transition-colors focus-within:border-brand-500",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
									children: "RERA registration number"
								}), /* @__PURE__ */ jsx("input", {
									value,
									onChange: (e) => setValue(e.target.value),
									placeholder: "PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00645/091117",
									"aria-label": "RERA registration number",
									autoComplete: "off",
									spellCheck: false,
									className: "min-w-0 bg-transparent py-1 font-mono text-[15px] text-ink-900 outline-none placeholder:text-ink-400 sm:text-[17px]"
								})]
							}), /* @__PURE__ */ jsxs("button", {
								type: "submit",
								disabled: value.trim().length < 6,
								className: cn("group inline-flex min-h-16 items-center justify-center gap-2.5 rounded-[24px] bg-brand-700 px-8 text-[17px] font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900 hover:shadow-[0_14px_30px_-12px_rgb(18_38_25/0.55)] disabled:pointer-events-none disabled:opacity-40", ease),
								children: ["Check", /* @__PURE__ */ jsx(ArrowRight, {
									className: cn("size-[18px] transition-transform duration-300 group-hover:translate-x-1", ease),
									"aria-hidden": true
								})]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-12 max-w-[920px]",
				"aria-live": "polite",
				children: [result && /* @__PURE__ */ jsx("article", {
					className: "relative animate-rise overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-float)] [animation-delay:.1s]",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-[1fr_220px]",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 p-6 sm:p-8",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2 text-[13px] font-semibold text-brand-700",
									children: [
										/* @__PURE__ */ jsx(CircleCheck, {
											className: "size-4",
											"aria-hidden": true
										}),
										" RERA",
										" ",
										result.verification === "verified" ? "verified" : "registration"
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-3 flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx("h2", {
											className: "font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900 md:text-[40px] md:leading-[1.05]",
											children: result.projectName
										}), result.promoter && /* @__PURE__ */ jsxs("p", {
											className: "mt-1.5 text-sm text-ink-600",
											children: ["Promoter: ", result.promoter]
										})]
									}), /* @__PURE__ */ jsx(VerificationBadge, {
										status: result.verification,
										source: result.source,
										size: "md"
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-5 break-all rounded-2xl bg-canvas px-4 py-3 font-mono text-sm leading-normal text-ink-900",
									children: result.number
								}),
								/* @__PURE__ */ jsxs("dl", {
									className: "mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3",
									children: [
										/* @__PURE__ */ jsx(Fact, {
											label: "Status",
											value: result.status ?? "—"
										}),
										/* @__PURE__ */ jsx(Fact, {
											label: "Registered",
											value: formatDate(result.registeredOn)
										}),
										/* @__PURE__ */ jsx(Fact, {
											label: "Original completion",
											value: result.originalCompletion ? formatMonth(result.originalCompletion) : "Being confirmed"
										}),
										/* @__PURE__ */ jsx(Fact, {
											label: "Revised completion",
											value: formatMonth(result.revisedCompletion)
										}),
										/* @__PURE__ */ jsx(Fact, {
											label: "Extensions",
											value: String(result.extensions)
										}),
										/* @__PURE__ */ jsx(Fact, {
											label: "Last checked",
											value: formatDate(result.source.checkedAt)
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-8 flex flex-wrap gap-2",
									children: [result.projectSlug && /* @__PURE__ */ jsxs(Link, {
										href: route("projects.show", result.projectSlug),
										className: cn("group inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-700 px-6 font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900", ease),
										children: ["View project and developer", /* @__PURE__ */ jsx(ArrowRight, {
											className: cn("size-4 transition-transform duration-300 group-hover:translate-x-1", ease),
											"aria-hidden": true
										})]
									}), result.source.url && /* @__PURE__ */ jsxs("a", {
										href: result.source.url,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex min-h-12 items-center gap-2 rounded-full border border-ink-900/12 bg-surface px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900/25 hover:bg-canvas",
										children: ["Official GujRERA page ", /* @__PURE__ */ jsx(ExternalLink, {
											className: "size-4",
											"aria-hidden": true
										})]
									})]
								})
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "relative hidden overflow-hidden md:block",
							children: /* @__PURE__ */ jsx("div", {
								className: "absolute inset-0 animate-settle",
								children: /* @__PURE__ */ jsx(ArchitectureArt, { variant: "tower" })
							})
						})]
					})
				}), searched && !result && /* @__PURE__ */ jsxs("div", {
					className: "animate-rise rounded-[32px] border border-ink-900/[0.07] bg-surface p-6 sm:p-8 [animation-delay:.1s]",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-3 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-900",
							children: [/* @__PURE__ */ jsx("span", {
								className: "grid size-11 shrink-0 place-items-center rounded-full bg-canvas text-ink-600",
								children: /* @__PURE__ */ jsx(SearchX, {
									className: "size-5",
									"aria-hidden": true
								})
							}), "Not found in our reviewed records"]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-4 max-w-[620px] leading-relaxed text-ink-600",
							children: "This doesn't mean the project isn't registered — we may not have reviewed it yet. Check the official portal to be sure."
						}),
						suggestions.length > 0 && /* @__PURE__ */ jsxs("div", {
							className: "mt-6",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
								children: "Did you mean:"
							}), /* @__PURE__ */ jsx("ul", {
								className: "mt-2 divide-y divide-ink-900/[0.07] border-y border-ink-900/[0.07]",
								children: suggestions.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => search(s.number),
									className: "group flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-brand-700",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx("span", {
											className: "block font-semibold text-ink-900 group-hover:text-brand-700",
											children: s.projectName
										}), /* @__PURE__ */ jsx("span", {
											className: "block break-all font-mono text-xs text-ink-600",
											children: s.number
										})]
									}), /* @__PURE__ */ jsx(ArrowRight, {
										className: cn("size-4 shrink-0 text-brand-700 transition-transform duration-300 group-hover:translate-x-1", ease),
										"aria-hidden": true
									})]
								}) }, s.number))
							})]
						}),
						/* @__PURE__ */ jsxs("a", {
							href: portalUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 hover:underline",
							children: ["Search on GujRERA ", /* @__PURE__ */ jsx(ArrowUpRight, {
								className: "size-4",
								"aria-hidden": true
							})]
						})
					]
				})]
			})
		]
	})] });
}
function Fact({ label, value }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "text-xs uppercase tracking-wider text-ink-400",
			children: label
		}), /* @__PURE__ */ jsx("dd", {
			className: "mt-1 font-display text-lg font-semibold tracking-tight text-ink-900",
			children: value
		})]
	});
}
//#endregion
export { Rera as default };

//# sourceMappingURL=rera-BvNUm2xO.js.map