import { a as formatMonth, n as cn, r as formatDate } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as Cover } from "./cover-D8mDTUBN.js";
import { n as CompareButton, r as SaveButton, t as ProjectCard } from "./project-card-DhbeDob-.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { n as SectionNav, r as EnquiryDialog, t as Section } from "./section-nav-Crv2dehs.js";
import { t as JsonLd } from "./json-ld-CDsv_5us.js";
import { Head, Link } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpRight, Award, ChevronDown, CircleCheck, CircleDashed, CircleX, ExternalLink, Globe, Mail, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/components/public/disclosure.tsx
/**
* A section that stays shut until it is wanted. Built on <details>, so it works without
* JavaScript, is reachable from the keyboard and is searchable by the browser's find-in-page.
*/
function Disclosure({ summary, aside, children, defaultOpen = false, className, tone = "surface" }) {
	return /* @__PURE__ */ jsxs("details", {
		open: defaultOpen,
		className: cn("group overflow-hidden rounded-[28px] border border-ink-900/[0.07]", tone === "surface" ? "bg-surface" : "bg-canvas", className),
		children: [/* @__PURE__ */ jsxs("summary", {
			className: "flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-4 transition-colors hover:bg-ink-900/[0.03] sm:px-6 [&::-webkit-details-marker]:hidden",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "min-w-0 flex-1",
					children: summary
				}),
				aside,
				/* @__PURE__ */ jsx(ChevronDown, {
					className: "size-5 shrink-0 text-ink-400 transition-transform duration-300 group-open:rotate-180",
					"aria-hidden": true
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border-t border-ink-900/[0.07] px-5 py-4 sm:px-6",
			children
		})]
	});
}
//#endregion
//#region resources/js/components/public/score-seal.tsx
var SIZES = {
	sm: {
		box: "size-[88px]",
		number: "text-[32px]",
		word: "text-[8px] tracking-[.16em] bottom-[15%]",
		icon: "size-3.5 top-2.5",
		out: null
	},
	lg: {
		box: "size-[150px]",
		number: "text-[58px]",
		word: "text-[10px] tracking-[.18em] bottom-[13%]",
		icon: "size-5 top-5",
		out: "text-[11px]"
	}
};
/**
* The PUNJIRAM Score as a mark of its own — a stamped seal in ink and gold rather than another
* green panel, because it is the one thing on the page we put our name to.
*/
function ScoreSeal({ score, size = "lg", className }) {
	const s = SIZES[size];
	return /* @__PURE__ */ jsxs("span", {
		className: cn("relative grid shrink-0 place-items-center rounded-full bg-ink-900 text-canvas shadow-[0_18px_40px_-18px_rgb(31_31_27/0.65)]", s.box, className),
		role: "img",
		"aria-label": `PUNJIRAM Score ${score} out of 100`,
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "absolute inset-0 rounded-full ring-1 ring-accent-500/70",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("span", {
				className: "absolute inset-[7px] rounded-full border border-dashed border-accent-500/35",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx(Award, {
				className: cn("absolute text-accent-500", s.icon),
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex flex-col items-center leading-none",
				children: [/* @__PURE__ */ jsx("span", {
					className: cn("font-display font-semibold tracking-[-0.04em]", s.number),
					children: score
				}), s.out && /* @__PURE__ */ jsx("span", {
					className: cn("mt-0.5 text-canvas/55", s.out),
					children: "out of 100"
				})]
			}),
			/* @__PURE__ */ jsx("span", {
				className: cn("absolute font-semibold uppercase text-accent-500", s.word),
				children: "Punjiram"
			})
		]
	});
}
//#endregion
//#region resources/js/components/public/show-more.tsx
/**
* Shows the first few of a long list and keeps the rest one click away, so a builder with twenty
* registrations does not bury everything under it.
*/
function ShowMore({ items, initial = 3, noun = "entries", as: As = "div", className }) {
	const [open, setOpen] = useState(false);
	const hidden = items.length - initial;
	return /* @__PURE__ */ jsxs(Fragment, { children: [(open ? items : items.slice(0, initial)).map((item, i) => /* @__PURE__ */ jsx(Fragmentish, { children: item }, i)), hidden > 0 && /* @__PURE__ */ jsx(As, {
		className: cn("flex justify-center p-3", className),
		children: /* @__PURE__ */ jsxs("button", {
			type: "button",
			"aria-expanded": open,
			onClick: () => setOpen(!open),
			className: "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/12 bg-surface px-5 text-sm font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700",
			children: [open ? "Show fewer" : `Show all ${items.length} ${noun}`, /* @__PURE__ */ jsx(ChevronDown, {
				className: cn("size-4 transition-transform duration-300", open && "rotate-180"),
				"aria-hidden": true
			})]
		})
	})] });
}
/** Keeps each item's own key from the caller while giving the list a stable position key. */
function Fragmentish({ children }) {
	return /* @__PURE__ */ jsx(Fragment, { children });
}
//#endregion
//#region resources/js/pages/public/developer.tsx
var TABS = [
	"all",
	"completed",
	"ongoing",
	"upcoming",
	"extended"
];
var SECTIONS = [
	{
		id: "punjiram-score",
		label: "PUNJIRAM Score"
	},
	{
		id: "track-record",
		label: "Track record"
	},
	{
		id: "verification",
		label: "Verification"
	},
	{
		id: "company",
		label: "Company"
	},
	{
		id: "people",
		label: "Key people"
	},
	{
		id: "projects",
		label: "Projects"
	},
	{
		id: "rera-history",
		label: "RERA history"
	},
	{
		id: "complaints",
		label: "Complaints & orders"
	},
	{
		id: "cases",
		label: "Court cases"
	},
	{
		id: "records",
		label: "Public records"
	},
	{
		id: "more",
		label: "More"
	}
];
var ease = "ease-[var(--ease-out-soft)]";
var label = (v) => v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
var initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase();
var inTab = (p, tab) => tab === "all" ? true : tab === "ongoing" ? ["ongoing", "extended"].includes(p.status) : tab === "extended" ? (p.rera?.extensions ?? 0) > 0 : p.status === tab;
function DeveloperPage(props) {
	const { developer, projects, score } = props;
	const stats = developer.stats;
	const [tab, setTab] = useState("all");
	const portfolio = projects.filter((p) => inTab(p, tab));
	const timeline = Object.entries(projects.reduce((acc, p) => {
		const year = p.registeredOn?.slice(0, 4) ?? "Before RERA";
		(acc[year] ??= []).push(p);
		return acc;
	}, {})).sort(([a], [b]) => b.localeCompare(a));
	const counts = [
		{
			label: "Total projects",
			value: stats?.total ?? 0,
			hint: "published on PUNJIRAM"
		},
		{
			label: "Completed",
			value: stats?.completed ?? 0
		},
		{
			label: "Ongoing",
			value: (stats?.ongoing ?? 0) + (stats?.extended ?? 0)
		},
		{
			label: "Upcoming",
			value: stats?.upcoming ?? 0
		}
	];
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsxs(Head, {
			title: `${developer.name} — track record, RERA projects and records`,
			children: [/* @__PURE__ */ jsx("meta", {
				name: "description",
				content: `${developer.name}${developer.city ? `, ${developer.city}` : ""}: ${stats?.total ?? 0} RERA projects, ${stats?.completed ?? 0} completed, ${stats?.onTime ?? 0} on time. Legal entities, key people, complaints and public records — source-linked.`
			}), /* @__PURE__ */ jsx("link", {
				rel: "canonical",
				href: route("developers.show", developer.slug)
			})]
		}),
		/* @__PURE__ */ jsx(JsonLd, { data: {
			"@type": "Organization",
			name: developer.name,
			legalName: developer.legalNames[0],
			url: developer.website ?? route("developers.show", developer.slug),
			...developer.foundedYear ? { foundingDate: String(developer.foundedYear) } : {}
		} }),
		/* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-[1320px] px-6 pt-6 md:pt-8",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, { items: [{
					label: "Developers",
					href: route("developers.index")
				}, {
					label: developer.name,
					href: null
				}] }),
				developer.cover && /* @__PURE__ */ jsx("div", {
					className: "group relative mt-6 aspect-[4/3] animate-rise overflow-hidden rounded-[28px] bg-brand-50 shadow-[var(--shadow-float)] [animation-delay:.05s] sm:aspect-[21/9] md:rounded-[40px]",
					children: /* @__PURE__ */ jsx("div", {
						className: "parallax absolute inset-x-0 -inset-y-10",
						children: /* @__PURE__ */ jsx("div", {
							className: "size-full animate-settle",
							children: /* @__PURE__ */ jsx("div", {
								className: cn("size-full transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
								children: /* @__PURE__ */ jsx(Cover, {
									src: developer.cover,
									alt: "",
									variant: "courtyard",
									priority: true
								})
							})
						})
					})
				}),
				/* @__PURE__ */ jsxs("header", {
					className: cn("flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between", !developer.cover && "mt-10"),
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 lg:max-w-[820px]",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: cn("relative z-10 grid size-24 animate-rise place-items-center overflow-hidden rounded-[26px] border border-ink-900/[0.07] bg-surface font-display text-4xl font-semibold text-brand-700 shadow-[var(--shadow-float)] [animation-delay:.18s] sm:size-28", developer.cover && "-mt-12 ml-5 sm:-mt-14 sm:ml-10"),
								children: developer.logo ? /* @__PURE__ */ jsx("img", {
									src: developer.logo,
									alt: `${developer.name} logo`,
									className: "size-full object-contain p-2"
								}) : developer.name.charAt(0)
							}),
							/* @__PURE__ */ jsx("h1", {
								className: "mt-7 animate-rise break-words font-display text-[44px] font-semibold leading-[0.96] tracking-[-0.045em] text-ink-900 [animation-delay:.24s] sm:text-[64px] lg:text-[84px]",
								children: developer.name
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-5 flex animate-rise flex-wrap items-center gap-x-4 gap-y-2 [animation-delay:.3s]",
								children: [/* @__PURE__ */ jsx(VerificationBadge, {
									status: developer.verificationStatus,
									size: "md",
									source: {
										name: "PUNJIRAM verification checks",
										checkedAt: developer.lastVerifiedAt
									}
								}), developer.legalNames.length > 0 && /* @__PURE__ */ jsxs("p", {
									className: "text-sm text-ink-400",
									children: ["Legal entities: ", developer.legalNames.join(" · ")]
								})]
							}),
							developer.shortDescription && /* @__PURE__ */ jsx("p", {
								className: "mt-6 max-w-[640px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.36s] md:text-[19px]",
								children: developer.shortDescription
							}),
							(developer.city || developer.foundedYear || developer.website) && /* @__PURE__ */ jsxs("dl", {
								className: "mt-8 flex animate-rise flex-wrap gap-x-10 gap-y-5 [animation-delay:.42s]",
								children: [
									developer.city && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-sm text-ink-400",
										children: "Based in"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-0.5 font-display text-2xl font-semibold tracking-tight text-ink-900",
										children: developer.city
									})] }),
									developer.foundedYear && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-sm text-ink-400",
										children: "Founded"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-0.5 font-display text-2xl font-semibold tracking-tight text-ink-900",
										children: developer.foundedYear
									})] }),
									developer.website && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-sm text-ink-400",
										children: "Online"
									}), /* @__PURE__ */ jsx("dd", { children: /* @__PURE__ */ jsxs("a", {
										href: developer.website,
										target: "_blank",
										rel: "noopener noreferrer nofollow",
										className: "group inline-flex min-h-11 items-center gap-1.5 font-display text-2xl font-semibold tracking-tight text-brand-700 hover:underline",
										children: [
											/* @__PURE__ */ jsx(Globe, {
												className: "size-5",
												"aria-hidden": true
											}),
											" Website",
											/* @__PURE__ */ jsx(ArrowUpRight, {
												className: cn("size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5", ease),
												"aria-hidden": true
											})
										]
									}) })] })
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-8 flex animate-rise flex-wrap items-center gap-2 [animation-delay:.5s]",
								children: [
									projects.length > 0 && /* @__PURE__ */ jsx(EnquiryDialog, {
										projects: projects.map((p) => ({
											slug: p.slug,
											name: p.name
										})),
										sourcePage: "developer_profile",
										trigger: "Enquire about a project",
										size: "lg"
									}),
									/* @__PURE__ */ jsx(CompareButton, {
										kind: "developer",
										slug: developer.slug
									}),
									/* @__PURE__ */ jsx(SaveButton, {
										kind: "developer",
										slug: developer.slug
									})
								]
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0 animate-rise space-y-3 [animation-delay:.4s] lg:w-[400px] lg:shrink-0",
						children: [/* @__PURE__ */ jsx(ScoreHeadline, { score }), /* @__PURE__ */ jsx("dl", {
							className: "grid grid-cols-2 overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface",
							children: counts.map((c, i) => /* @__PURE__ */ jsxs("div", {
								className: cn("flex flex-col p-5 sm:p-6", i % 2 === 0 && "border-r border-ink-900/[0.07]", i < 2 && "border-b border-ink-900/[0.07]"),
								children: [
									/* @__PURE__ */ jsx("dt", {
										className: "order-2 mt-1 text-sm text-ink-600",
										children: c.label
									}),
									/* @__PURE__ */ jsx("dd", {
										className: "order-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-ink-900",
										children: c.value
									}),
									c.hint && /* @__PURE__ */ jsx("dd", {
										className: "order-3 text-xs text-ink-400",
										children: c.hint
									})
								]
							}, c.label))
						})]
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-14",
					children: /* @__PURE__ */ jsx(SectionNav, { sections: SECTIONS })
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "punjiram-score",
					title: "PUNJIRAM Score",
					eyebrow: "Our reading of the record",
					children: /* @__PURE__ */ jsx(ScoreBreakdown, {
						score,
						name: developer.name
					})
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "track-record",
					title: "Delivery track record",
					eyebrow: "On the record",
					children: stats ? /* @__PURE__ */ jsx(TrackRecordBand, { stats }) : /* @__PURE__ */ jsx(Quiet, { children: "Track record is being calculated." })
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "verification",
					title: "Verification & registration",
					eyebrow: "Checked by PUNJIRAM",
					children: props.verification.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No verification checks published yet." }) : /* @__PURE__ */ jsx("ul", {
						className: "grid grid-cols-1 overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface sm:grid-cols-2",
						children: props.verification.map((c) => /* @__PURE__ */ jsxs("li", {
							className: "-mb-px flex items-start gap-4 border-b border-ink-900/[0.07] p-5 sm:p-6 sm:[&:nth-child(odd)]:border-r",
							children: [/* @__PURE__ */ jsx("span", {
								className: "grid size-10 shrink-0 place-items-center rounded-full bg-canvas",
								children: /* @__PURE__ */ jsx(CheckIcon, { status: c.status })
							}), /* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-medium text-ink-900",
										children: c.label
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "mt-0.5 text-sm text-ink-400",
										children: [label(c.status), c.checkedAt && ` · checked ${formatDate(c.checkedAt)}`]
									}),
									c.sourceUrl && /* @__PURE__ */ jsx(SourceLink, { href: c.sourceUrl })
								]
							})]
						}, c.label))
					})
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "company",
					title: "Company overview",
					eyebrow: "Company",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14",
						children: [developer.about && /* @__PURE__ */ jsx("div", {
							className: "lg:col-span-5",
							children: /* @__PURE__ */ jsx("p", {
								className: "whitespace-pre-line text-lg leading-relaxed text-ink-600 first-line:font-medium first-line:text-ink-900",
								children: developer.about
							})
						}), /* @__PURE__ */ jsxs("div", {
							className: cn("min-w-0", developer.about ? "lg:col-span-7" : "lg:col-span-12"),
							children: [
								/* @__PURE__ */ jsx("h3", {
									className: "mb-1 text-sm font-semibold uppercase tracking-[.1em] text-ink-400",
									children: "Legal entities"
								}),
								props.entities.length === 0 ? /* @__PURE__ */ jsx("p", {
									className: "border-t border-ink-900/10 py-5 text-ink-600",
									children: "No legal entities published yet."
								}) : /* @__PURE__ */ jsx("ul", { children: /* @__PURE__ */ jsx(ShowMore, {
									as: "li",
									initial: 3,
									noun: "companies",
									items: props.entities.map((e) => /* @__PURE__ */ jsxs("li", {
										className: "reveal-on-scroll grid grid-cols-1 gap-x-6 gap-y-3 border-t border-ink-900/10 py-5 sm:grid-cols-[1fr_auto]",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "break-words font-display text-xl font-semibold tracking-tight text-ink-900",
													children: e.legalName
												}),
												/* @__PURE__ */ jsxs("p", {
													className: "mt-1 text-sm text-ink-600",
													children: [
														e.kind,
														e.incorporatedOn && ` · incorporated ${formatDate(e.incorporatedOn)}`,
														e.status && ` · ${label(e.status)}`
													]
												}),
												/* @__PURE__ */ jsxs("dl", {
													className: "mt-2 text-sm",
													children: [/* @__PURE__ */ jsx("dt", {
														className: "sr-only",
														children: "CIN / LLPIN / GSTIN"
													}), /* @__PURE__ */ jsx("dd", {
														className: "break-all font-mono text-xs text-ink-600",
														children: [
															e.cin,
															e.llpin,
															e.gstin
														].filter(Boolean).join(" · ") || "—"
													})]
												})
											]
										}), /* @__PURE__ */ jsx("div", {
											className: "sm:pt-1",
											children: /* @__PURE__ */ jsx(VerificationBadge, { status: e.verification })
										})]
									}, e.legalName))
								}) }),
								props.groupCompanies.length > 0 && /* @__PURE__ */ jsxs("div", {
									className: "mt-10",
									children: [/* @__PURE__ */ jsx("h3", {
										className: "mb-1 text-sm font-semibold uppercase tracking-[.1em] text-ink-400",
										children: "Group companies"
									}), /* @__PURE__ */ jsx("ul", { children: props.groupCompanies.map((g) => /* @__PURE__ */ jsxs("li", {
										className: "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-ink-900/10 py-4",
										children: [/* @__PURE__ */ jsx("span", {
											className: "font-medium text-ink-900",
											children: g.to
										}), /* @__PURE__ */ jsxs("span", {
											className: "text-sm text-ink-400",
											children: [
												g.relation,
												" of ",
												g.from
											]
										})]
									}, `${g.from}-${g.to}-${g.relation}`)) })]
								})
							]
						})]
					}), developer.gallery.length > 0 && /* @__PURE__ */ jsx(Gallery, {
						items: developer.gallery,
						name: developer.name
					})]
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "people",
					title: "Key people",
					eyebrow: "Who runs it",
					children: props.people.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No key people listed yet." }) : /* @__PURE__ */ jsx("ul", {
						className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: props.people.map((p) => /* @__PURE__ */ jsxs("li", {
							className: cn("reveal-on-scroll group flex flex-col overflow-hidden rounded-[28px] border bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", ease, p.highlighted ? "border-brand-500/40" : "border-ink-900/[0.07]"),
							children: [/* @__PURE__ */ jsx("div", {
								className: "relative aspect-[5/4] overflow-hidden bg-brand-50",
								children: p.photo ? /* @__PURE__ */ jsx("img", {
									src: p.photo,
									alt: "",
									loading: "lazy",
									className: cn("size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease)
								}) : /* @__PURE__ */ jsx("span", {
									className: "grid size-full place-items-center font-display text-[72px] font-semibold tracking-[-0.04em] text-brand-700",
									"aria-hidden": true,
									children: initials(p.name)
								})
							}), /* @__PURE__ */ jsxs("div", {
								className: "flex flex-1 flex-col p-6",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-display text-2xl font-semibold leading-tight tracking-tight text-ink-900",
										children: p.name
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-1 text-sm font-medium capitalize text-brand-700",
										children: p.designation ?? p.roles.join(", ")
									}),
									p.bio && /* @__PURE__ */ jsx("p", {
										className: "mt-3 text-sm leading-relaxed text-ink-600",
										children: p.bio
									}),
									p.entities.length > 0 && /* @__PURE__ */ jsx("p", {
										className: "mt-3 text-sm text-ink-400",
										children: p.entities.join(" · ")
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "mt-auto flex flex-wrap items-center justify-between gap-2 pt-4",
										children: [/* @__PURE__ */ jsxs("p", {
											className: "text-xs text-ink-400",
											children: ["Source: ", p.source]
										}), p.linkedin && /* @__PURE__ */ jsxs("a", {
											href: p.linkedin,
											target: "_blank",
											rel: "noopener noreferrer nofollow",
											className: "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-700/[0.07]",
											children: ["LinkedIn ", /* @__PURE__ */ jsx(ArrowUpRight, {
												className: "size-4",
												"aria-hidden": true
											})]
										})]
									})
								]
							})]
						}, p.key))
					})
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "projects",
					title: "Project portfolio",
					eyebrow: "Portfolio",
					aside: /* @__PURE__ */ jsx("span", {
						className: "text-sm text-ink-400",
						children: "Every project links to its own page"
					}),
					children: [
						/* @__PURE__ */ jsx("div", {
							role: "tablist",
							"aria-label": "Filter projects",
							className: "mb-8 flex max-w-full gap-1 overflow-x-auto rounded-full bg-ink-900/[0.05] p-1 [scrollbar-width:none] sm:inline-flex",
							children: TABS.map((t) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								role: "tab",
								"aria-selected": tab === t,
								onClick: () => setTab(t),
								className: cn("inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm capitalize transition-all duration-300", ease, tab === t ? "bg-surface font-semibold text-ink-900 shadow-[0_6px_16px_-10px_rgb(31_31_27/0.45)]" : "text-ink-600 hover:text-ink-900"),
								children: [t, /* @__PURE__ */ jsx("span", {
									className: cn("text-xs tabular-nums", tab === t ? "text-brand-700" : "text-ink-400"),
									children: projects.filter((p) => inTab(p, t)).length
								})]
							}, t))
						}),
						portfolio.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No projects in this group." }) : /* @__PURE__ */ jsx("div", {
							className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
							children: portfolio.map((p) => /* @__PURE__ */ jsx("div", {
								className: "reveal-on-scroll min-w-0",
								children: /* @__PURE__ */ jsx(ProjectCard, {
									project: p,
									className: "h-full"
								})
							}, p.id))
						}),
						timeline.length > 0 && /* @__PURE__ */ jsxs("div", {
							className: "mt-16",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "font-display text-2xl font-semibold tracking-tight text-ink-900",
								children: "Timeline"
							}), /* @__PURE__ */ jsx("ol", {
								className: "mt-5",
								children: timeline.map(([year, items]) => /* @__PURE__ */ jsxs("li", {
									className: "reveal-on-scroll grid grid-cols-1 gap-x-8 gap-y-2 border-t border-ink-900/10 py-5 sm:grid-cols-[180px_1fr]",
									children: [/* @__PURE__ */ jsx("p", {
										className: "font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900",
										children: year
									}), /* @__PURE__ */ jsx("ul", { children: items.map((p) => /* @__PURE__ */ jsxs("li", {
										className: "flex flex-wrap items-center gap-x-2",
										children: [/* @__PURE__ */ jsx(Link, {
											href: route("projects.show", p.slug),
											className: "inline-flex min-h-11 items-center font-medium text-brand-700 hover:underline",
											children: p.name
										}), /* @__PURE__ */ jsxs("span", {
											className: "text-sm text-ink-400",
											children: ["· ", p.status.replace(/_/g, " ")]
										})]
									}, p.id)) })]
								}, year))
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "rera-history",
					title: "RERA history",
					eyebrow: "GujRERA filings",
					children: [projects.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No RERA registrations published yet." }) : /* @__PURE__ */ jsx("ul", {
						className: "overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface",
						children: /* @__PURE__ */ jsx(ShowMore, {
							as: "li",
							initial: 5,
							noun: "registrations",
							items: projects.map((p) => /* @__PURE__ */ jsxs("li", {
								className: "grid grid-cols-1 gap-x-8 gap-y-4 border-b border-ink-900/[0.07] p-5 last:border-0 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ jsx(Link, {
										href: route("projects.show", p.slug),
										className: "font-display text-xl font-semibold tracking-tight text-brand-700 hover:underline",
										children: p.name
									}), /* @__PURE__ */ jsx("p", {
										className: "mt-1 break-all font-mono text-xs text-ink-600",
										children: p.rera?.number
									})]
								}), /* @__PURE__ */ jsxs("dl", {
									className: "grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4",
									children: [
										/* @__PURE__ */ jsx(DateCell, {
											term: "Registered",
											value: formatDate(p.registeredOn)
										}),
										/* @__PURE__ */ jsx(DateCell, {
											term: "Original completion",
											value: p.originalCompletion ? formatMonth(p.originalCompletion) : "Being confirmed"
										}),
										/* @__PURE__ */ jsx(DateCell, {
											term: "Revised",
											value: formatMonth(p.revisedCompletion)
										}),
										/* @__PURE__ */ jsx(DateCell, {
											term: "Completed",
											value: formatMonth(p.actualCompletion)
										})
									]
								})]
							}, p.id))
						})
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-ink-400",
						children: "Source: GujRERA. Dates link to each project's RERA card."
					})]
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "complaints",
					title: "RERA complaints & orders",
					eyebrow: "Regulator",
					children: props.complaints.length + props.orders.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No published RERA complaints or orders." }) : /* @__PURE__ */ jsx(Timeline, { children: /* @__PURE__ */ jsx(ShowMore, {
						as: "li",
						noun: "complaints and orders",
						items: [...props.complaints.map((c) => /* @__PURE__ */ jsx(Record, {
							meta: `Complaint · ${c.project ?? ""} · filed ${formatDate(c.filedOn)} · ${label(c.status)}`,
							title: c.number,
							summary: c.summary,
							url: c.sourceUrl,
							responses: c.responses
						}, c.number)), ...props.orders.map((o) => /* @__PURE__ */ jsx(Record, {
							meta: `Order · ${label(o.type)} · ${formatDate(o.date)} · compliance: ${label(o.compliance)}`,
							title: o.number ?? "RERA order",
							summary: o.summary,
							url: o.sourceUrl,
							responses: o.responses
						}, o.number ?? o.date))]
					}) })
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "cases",
					title: "Court cases",
					eyebrow: "Courts",
					children: props.cases.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No published court cases." }) : /* @__PURE__ */ jsx(Timeline, { children: /* @__PURE__ */ jsx(ShowMore, {
						as: "li",
						noun: "cases",
						items: props.cases.map((c) => /* @__PURE__ */ jsx(Record, {
							meta: `${c.court ?? "Court"} · filed ${formatDate(c.filedOn)} · ${label(c.status)}${c.disposedOn ? ` · disposed ${formatDate(c.disposedOn)}` : ""}`,
							title: c.number,
							summary: c.summary,
							url: c.sourceUrl,
							responses: c.responses
						}, c.number))
					}) })
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "records",
					title: "Public records & news",
					eyebrow: "Public sources",
					children: [props.records.length === 0 ? /* @__PURE__ */ jsx(Quiet, { children: "No published public records." }) : /* @__PURE__ */ jsx(Timeline, { children: /* @__PURE__ */ jsx(ShowMore, {
						as: "li",
						noun: "records",
						items: props.records.map((r) => /* @__PURE__ */ jsx(Record, {
							meta: `${r.source} · ${formatDate(r.date)}`,
							title: r.title,
							summary: r.summary,
							url: r.url,
							responses: r.responses
						}, r.url))
					}) }), /* @__PURE__ */ jsx("p", {
						className: "mt-6 max-w-3xl text-sm text-ink-400",
						children: "Summaries are neutral and factual, written by PUNJIRAM from the linked source. The developer's official response is shown under a record when available."
					})]
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "more",
					title: "Memberships, documents & contacts",
					eyebrow: "Also on file",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-5 md:grid-cols-3",
						children: [
							/* @__PURE__ */ jsx(Panel, {
								title: "Memberships & awards",
								children: props.memberships.length + props.awards.length === 0 ? /* @__PURE__ */ jsx("p", {
									className: "text-ink-400",
									children: "None listed."
								}) : /* @__PURE__ */ jsxs("ul", { children: [props.memberships.map((m) => /* @__PURE__ */ jsx(Row, {
									badge: /* @__PURE__ */ jsx(VerificationBadge, { status: m.verification }),
									children: m.organisation
								}, m.organisation)), props.awards.map((a) => /* @__PURE__ */ jsxs(Row, {
									badge: /* @__PURE__ */ jsx(VerificationBadge, { status: a.verification }),
									children: [
										a.title,
										" ",
										a.year && /* @__PURE__ */ jsxs("span", {
											className: "text-ink-400",
											children: [
												"(",
												a.year,
												")"
											]
										})
									]
								}, a.title))] })
							}),
							/* @__PURE__ */ jsx(Panel, {
								title: "Documents",
								children: props.documents.length === 0 ? /* @__PURE__ */ jsx("p", {
									className: "text-ink-400",
									children: "No public documents yet."
								}) : /* @__PURE__ */ jsx("ul", { children: props.documents.map((d) => /* @__PURE__ */ jsx(Row, {
									badge: /* @__PURE__ */ jsx(VerificationBadge, { status: d.verification }),
									children: d.title
								}, d.title)) })
							}),
							/* @__PURE__ */ jsx(Panel, {
								title: "Contacts",
								children: props.contacts.length === 0 ? /* @__PURE__ */ jsx("p", {
									className: "text-ink-400",
									children: "Enquire through PUNJIRAM."
								}) : /* @__PURE__ */ jsx("ul", { children: props.contacts.map((c) => /* @__PURE__ */ jsxs("li", {
									className: "border-t border-ink-900/[0.07] py-3 first:border-0 first:pt-0",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "font-medium capitalize text-ink-900",
											children: c.label ?? c.type
										}),
										c.phone && /* @__PURE__ */ jsxs("a", {
											href: `tel:${c.phone}`,
											className: "flex min-h-11 items-center gap-2 text-brand-700 hover:underline",
											children: [
												/* @__PURE__ */ jsx(Phone, {
													className: "size-4",
													"aria-hidden": true
												}),
												" ",
												c.phone
											]
										}),
										c.email && /* @__PURE__ */ jsxs("a", {
											href: `mailto:${c.email}`,
											className: "flex min-h-11 items-center gap-2 break-all text-brand-700 hover:underline",
											children: [
												/* @__PURE__ */ jsx(Mail, {
													className: "size-4 shrink-0",
													"aria-hidden": true
												}),
												" ",
												c.email
											]
										})
									]
								}, c.type + c.label)) })
							})
						]
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-6 text-sm text-ink-400",
						children: "Financial statements are collected for verification only and are never shown publicly."
					})]
				})
			]
		})
	] });
}
/** Fires once when the element first scrolls into view (used to grow the track-record bars). */
function useSeen() {
	const ref = useRef(null);
	const [seen, setSeen] = useState(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setSeen(true);
				observer.disconnect();
			}
		}, { threshold: .25 });
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	return [ref, seen];
}
/**
* Delivery facts as counts — never a score, ranking or colour judgement.
* On time = completed by the ORIGINAL RERA completion date, shown only when measurable.
*/
function TrackRecordBand({ stats }) {
	const [ref, seen] = useSeen();
	const measured = stats.onTime + stats.late;
	const rows = [
		{
			label: "Completed on time",
			value: stats.onTime,
			hint: "by the original RERA date"
		},
		{
			label: "Completed after original date",
			value: stats.late
		},
		{
			label: "Projects ever extended",
			value: stats.everExtended
		},
		{
			label: "Currently past original date",
			value: stats.currentlyDelayed
		}
	];
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
		className: "relative overflow-hidden rounded-[32px] bg-brand-700 px-6 py-10 text-canvas sm:px-10 md:rounded-[40px] md:px-14 md:py-16",
		children: [/* @__PURE__ */ jsx("svg", {
			className: "parallax pointer-events-none absolute -right-40 -top-40 size-[520px] opacity-[.12]",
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
			className: "relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 lg:col-span-6",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-sm font-semibold uppercase tracking-[.12em] text-canvas/80",
						children: "Completed on time"
					}),
					measured > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("p", {
						className: "mt-4 font-display text-[72px] font-semibold leading-[0.9] tracking-[-0.05em] sm:text-[104px] lg:text-[120px]",
						children: [stats.onTime, /* @__PURE__ */ jsxs("span", {
							className: "text-canvas/70",
							children: [" of ", measured]
						})]
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-5 max-w-[440px] text-lg leading-relaxed text-canvas/85",
						children: "completed projects with a known original RERA date were finished by that date."
					})] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", {
						className: "mt-4 font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] sm:text-[56px]",
						children: "Not yet measurable"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-5 max-w-[440px] text-lg leading-relaxed text-canvas/85",
						children: "On-time delivery is shown once a completed project can be measured against its original RERA date."
					})] }),
					/* @__PURE__ */ jsx("dl", {
						className: "mt-10 grid grid-cols-2 gap-6 border-t border-canvas/20 pt-8",
						children: [{
							term: "Projects ever extended",
							value: stats.everExtended
						}, {
							term: "Currently past original date",
							value: stats.currentlyDelayed
						}].map((f) => /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "order-2 mt-2 text-sm text-canvas/80",
								children: f.term
							}), /* @__PURE__ */ jsx("dd", {
								className: "order-1 font-display text-5xl font-semibold leading-none tracking-[-0.04em]",
								children: f.value
							})]
						}, f.term))
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				ref,
				className: "min-w-0 lg:col-span-6",
				children: /* @__PURE__ */ jsxs("div", {
					className: "glass rounded-[28px] p-6 text-ink-900 shadow-[var(--shadow-float)] sm:p-8 lg:animate-floaty",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "text-sm font-semibold text-ink-600",
						children: [
							"Out of ",
							stats.total,
							" published project",
							stats.total === 1 ? "" : "s"
						]
					}), stats.total === 0 ? /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-ink-600",
						children: "No published projects to count yet."
					}) : /* @__PURE__ */ jsx("ul", {
						className: "mt-6 flex flex-col gap-5",
						children: rows.map((r, i) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-baseline justify-between gap-4",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "text-[15px]",
								children: [r.label, r.hint && /* @__PURE__ */ jsx("span", {
									className: "block text-xs text-ink-400",
									children: r.hint
								})]
							}), /* @__PURE__ */ jsx("span", {
								className: "font-display text-2xl font-semibold tabular-nums tracking-tight",
								children: r.value
							})]
						}), /* @__PURE__ */ jsx("span", {
							className: "mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-900/[0.08]",
							"aria-hidden": true,
							children: /* @__PURE__ */ jsx("span", {
								className: cn("block h-full rounded-full bg-brand-700 transition-[width] duration-[1400ms]", ease),
								style: {
									width: seen ? `${Math.round(r.value / stats.total * 100)}%` : "0%",
									transitionDelay: `${.15 + i * .12}s`
								}
							})
						})] }, r.label))
					})]
				})
			})]
		})]
	}), /* @__PURE__ */ jsxs("p", {
		className: "mt-5 max-w-3xl text-sm leading-relaxed text-ink-400",
		children: [
			stats.avgDelayDays !== null && `Average delay on completed projects: ${Math.round(stats.avgDelayDays)} days. `,
			"Calculated from RERA original, revised and actual completion dates of published projects. Projects registered before RERA (2017) count in totals only.",
			stats.computedAt && ` Updated ${formatDate(stats.computedAt)}.`,
			" Counts, never a score or a ranking."
		]
	})] });
}
function Gallery({ items, name }) {
	const n = items.length;
	return /* @__PURE__ */ jsx("div", {
		className: "mt-14 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:gap-4",
		children: items.map((g, i) => /* @__PURE__ */ jsxs("figure", {
			className: cn("reveal-on-scroll group relative overflow-hidden rounded-[24px] bg-brand-50", n === 1 && "col-span-2 row-span-2 md:col-span-4", n === 2 && "col-span-2 row-span-2", n >= 3 && i === 0 && "col-span-2 row-span-2"),
			children: [/* @__PURE__ */ jsx("div", {
				className: cn("size-full transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
				children: /* @__PURE__ */ jsx(Cover, {
					src: g.url,
					alt: g.caption ?? name,
					variant: "courtyard"
				})
			}), g.caption && /* @__PURE__ */ jsx("figcaption", {
				className: "absolute bottom-3 left-3 right-3 w-fit max-w-[calc(100%-1.5rem)] truncate rounded-full bg-ink-900/65 px-3 py-1.5 text-xs font-medium text-canvas backdrop-blur-md",
				children: g.caption
			})]
		}, g.url))
	});
}
function Quiet({ children }) {
	return /* @__PURE__ */ jsx("p", {
		className: "rounded-[24px] border border-ink-900/[0.07] bg-surface px-6 py-8 text-ink-600",
		children
	});
}
function SourceLink({ href }) {
	return /* @__PURE__ */ jsxs("a", {
		href,
		target: "_blank",
		rel: "noopener noreferrer",
		className: "mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline",
		children: [
			"Source ",
			/* @__PURE__ */ jsx(ExternalLink, {
				className: "size-3.5",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "(opens in a new tab)"
			})
		]
	});
}
function DateCell({ term, value }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
		className: "text-xs text-ink-400",
		children: term
	}), /* @__PURE__ */ jsx("dd", {
		className: "mt-0.5 font-medium text-ink-900",
		children: value
	})] });
}
function Panel({ title, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "reveal-on-scroll rounded-[28px] border border-ink-900/[0.07] bg-surface p-6 text-sm sm:p-7",
		children: [/* @__PURE__ */ jsx("h3", {
			className: "mb-4 font-display text-xl font-semibold tracking-tight text-ink-900",
			children: title
		}), children]
	});
}
function Row({ badge, children }) {
	return /* @__PURE__ */ jsxs("li", {
		className: "flex items-center justify-between gap-3 border-t border-ink-900/[0.07] py-3 first:border-0 first:pt-0",
		children: [/* @__PURE__ */ jsx("span", {
			className: "min-w-0 text-ink-900",
			children
		}), /* @__PURE__ */ jsx("span", {
			className: "shrink-0",
			children: badge
		})]
	});
}
function Timeline({ children }) {
	return /* @__PURE__ */ jsx("ol", {
		className: "relative ml-1.5 border-l border-ink-900/10 pl-6 sm:pl-8",
		children
	});
}
function CheckIcon({ status }) {
	if (status === "verified") return /* @__PURE__ */ jsx(CircleCheck, {
		className: "size-5 shrink-0 text-emerald-700",
		"aria-label": "Verified"
	});
	if (status === "failed" || status === "expired") return /* @__PURE__ */ jsx(CircleX, {
		className: "size-5 shrink-0 text-red-700",
		"aria-label": status
	});
	return /* @__PURE__ */ jsx(CircleDashed, {
		className: "size-5 shrink-0 text-ink-400",
		"aria-label": status
	});
}
function Record({ meta, title, summary, url, responses }) {
	return /* @__PURE__ */ jsxs("li", {
		className: "reveal-on-scroll relative pb-10 last:pb-0",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-canvas bg-brand-700 sm:-left-[39px]",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-ink-400",
				children: meta
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 break-words font-display text-xl font-semibold tracking-tight text-ink-900",
				children: title
			}),
			summary && /* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-3xl leading-relaxed text-ink-600",
				children: summary
			}),
			url && /* @__PURE__ */ jsx(SourceLink, { href: url }),
			responses && responses.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "mt-3 max-w-3xl rounded-[20px] border-l-2 border-accent-500 bg-accent-500/10 p-4 text-sm",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold text-ink-900",
					children: "Developer's response"
				}), responses.map((r) => /* @__PURE__ */ jsx("p", {
					className: "mt-1 leading-relaxed text-ink-900",
					children: r.text
				}, r.text))]
			})
		]
	});
}
/**
* The score in the hero: one number, what it is out of, and how much of the data we could read.
* Deliberately plain — the detail lives in the section below, one tap away.
*/
function ScoreHeadline({ score }) {
	if (!score) return /* @__PURE__ */ jsxs("a", {
		href: "#punjiram-score",
		className: "block rounded-[28px] border border-dashed border-ink-900/[0.14] bg-surface p-5 text-sm text-ink-600 transition-colors hover:border-brand-500 sm:p-6",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-sm font-semibold uppercase tracking-[.12em] text-ink-400",
				children: "PUNJIRAM Score"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2",
				children: "Not enough public data to score this developer yet."
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "mt-2 inline-flex items-center gap-1.5 font-semibold text-brand-700",
				children: ["What we look at ", /* @__PURE__ */ jsx(ArrowUpRight, {
					className: "size-3.5",
					"aria-hidden": true
				})]
			})
		]
	});
	return /* @__PURE__ */ jsxs("a", {
		href: "#punjiram-score",
		className: cn("group flex items-center gap-5 rounded-[28px] bg-ink-900 p-5 text-canvas shadow-[var(--shadow-float)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-6", ease),
		children: [/* @__PURE__ */ jsx(ScoreSeal, {
			score: score.total,
			size: "sm"
		}), /* @__PURE__ */ jsxs("span", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "block text-sm font-semibold uppercase tracking-[.12em] text-accent-500",
					children: "PUNJIRAM Score"
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "mt-1.5 block text-sm leading-relaxed text-canvas/75",
					children: [
						"Read from ",
						score.coverage,
						"% of the checks we run",
						score.deductions.total < 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
							" · ",
							score.deductions.total.toFixed(1),
							" for public records"
						] })
					]
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "mt-2 inline-flex items-center gap-1.5 text-sm font-semibold",
					children: ["How it is worked out", /* @__PURE__ */ jsx(ArrowUpRight, {
						className: cn("size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5", ease),
						"aria-hidden": true
					})]
				})
			]
		})]
	});
}
/**
* The score, then everything behind it folded away: the headline stays short, and each block,
* the record deductions and the method open only when the reader asks for them.
*/
function ScoreBreakdown({ score, name }) {
	if (!score) return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ jsxs(Quiet, { children: [
			"There is not enough public data to give ",
			name,
			" a PUNJIRAM Score yet. We publish one once a developer has at least two RERA registrations and we can run most of our checks — until then, the facts on this page stand on their own."
		] }), /* @__PURE__ */ jsx(ScoreNote, {})]
	});
	const deducted = score.deductions.total < 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col items-center gap-6 rounded-[28px] bg-ink-900 p-6 text-canvas sm:flex-row sm:p-8",
				children: [/* @__PURE__ */ jsx(ScoreSeal, { score: score.total }), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1 text-center sm:text-left",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold uppercase tracking-[.12em] text-accent-500",
							children: "PUNJIRAM Score"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-2 max-w-[42ch] text-[15px] leading-relaxed text-canvas/75",
							children: [
								"How ",
								name,
								" reads on the public record: what they have delivered, how they have kept their RERA registrations, and how much of their business can be checked."
							]
						}),
						/* @__PURE__ */ jsx("dl", {
							className: "mt-5 grid grid-cols-3 gap-3 text-center sm:max-w-[420px] sm:text-left",
							children: [
								{
									label: "Checks run",
									value: `${score.coverage}%`
								},
								{
									label: "Public records",
									value: score.deductions.total.toFixed(1)
								},
								{
									label: "Worked out",
									value: formatDate(score.computedAt) ?? "—"
								}
							].map((f) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dd", {
								className: "font-display text-xl font-semibold tracking-tight",
								children: f.value
							}), /* @__PURE__ */ jsx("dt", {
								className: "text-xs text-canvas/60",
								children: f.label
							})] }, f.label))
						})
					]
				})]
			}),
			score.blocks.map((block) => /* @__PURE__ */ jsx(Disclosure, {
				summary: /* @__PURE__ */ jsxs("span", {
					className: "block",
					children: [/* @__PURE__ */ jsx("span", {
						className: "font-display text-lg font-semibold tracking-tight text-ink-900",
						children: block.label
					}), /* @__PURE__ */ jsx(Bar, {
						value: block.earned,
						max: block.max
					})]
				}),
				aside: /* @__PURE__ */ jsxs("span", {
					className: "shrink-0 font-display text-lg font-semibold tabular-nums tracking-tight text-ink-900",
					children: [block.earned, /* @__PURE__ */ jsxs("span", {
						className: "text-ink-400",
						children: [" / ", block.max]
					})]
				}),
				children: /* @__PURE__ */ jsx("ul", {
					className: "space-y-3",
					children: block.items.map((item) => /* @__PURE__ */ jsxs("li", {
						className: "flex flex-col gap-0.5 border-t border-ink-900/[0.07] pt-3 first:border-0 first:pt-0",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-baseline justify-between gap-x-3",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-ink-900",
								children: item.name
							}), /* @__PURE__ */ jsx("p", {
								className: "text-sm tabular-nums text-ink-600",
								children: item.applicable ? /* @__PURE__ */ jsxs(Fragment, { children: [
									/* @__PURE__ */ jsx("span", {
										className: "font-semibold text-ink-900",
										children: item.points
									}),
									" / ",
									item.max
								] }) : /* @__PURE__ */ jsx("span", {
									className: "text-ink-400",
									children: "not counted"
								})
							})]
						}), item.explanation && /* @__PURE__ */ jsx("p", {
							className: "text-sm text-ink-600",
							children: item.explanation
						})]
					}, item.name))
				})
			}, block.label)),
			/* @__PURE__ */ jsx(Disclosure, {
				summary: /* @__PURE__ */ jsxs("span", {
					className: "block",
					children: [/* @__PURE__ */ jsx("span", {
						className: "font-display text-lg font-semibold tracking-tight text-ink-900",
						children: "Public records"
					}), /* @__PURE__ */ jsx("span", {
						className: "mt-0.5 block text-sm text-ink-600",
						children: deducted ? `Court cases, RERA actions and adverse records took off ${Math.abs(score.deductions.total).toFixed(1)} of a possible ${score.deductions.max}.` : "No published court case, RERA action or adverse record counts against them."
					})]
				}),
				aside: /* @__PURE__ */ jsx("span", {
					className: cn("shrink-0 font-display text-lg font-semibold tabular-nums tracking-tight", deducted ? "text-ink-900" : "text-ink-400"),
					children: deducted ? score.deductions.total.toFixed(1) : "None"
				}),
				children: /* @__PURE__ */ jsx("div", {
					className: "space-y-4",
					children: score.deductions.groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-ink-900",
								children: group.name
							}), /* @__PURE__ */ jsx("p", {
								className: "text-sm tabular-nums text-ink-600",
								children: group.points === 0 ? "No effect" : group.points.toFixed(1)
							})]
						}),
						group.description && /* @__PURE__ */ jsx("p", {
							className: "mt-0.5 text-sm text-ink-600",
							children: group.description
						}),
						group.items.length > 0 && /* @__PURE__ */ jsx("ul", {
							className: "mt-2 space-y-2",
							children: group.items.map((item, i) => /* @__PURE__ */ jsxs("li", {
								className: "flex flex-wrap items-baseline justify-between gap-x-3 border-t border-ink-900/[0.07] pt-2 text-sm",
								children: [/* @__PURE__ */ jsx("span", {
									className: "min-w-0 text-ink-900",
									children: item.label
								}), /* @__PURE__ */ jsxs("span", {
									className: "tabular-nums text-ink-600",
									children: [
										formatDate(item.date),
										" · ",
										item.points.toFixed(1)
									]
								})]
							}, `${item.label}-${i}`))
						})
					] }, group.name))
				})
			}),
			/* @__PURE__ */ jsx(ScoreNote, { methodology: score.methodology })
		]
	});
}
/** The plain-language "how the score is given" note — folded away until someone asks. */
function ScoreNote({ methodology }) {
	return /* @__PURE__ */ jsx(Disclosure, {
		tone: "canvas",
		summary: /* @__PURE__ */ jsx("span", {
			className: "font-display text-lg font-semibold tracking-tight text-ink-900",
			children: "How the score is worked out"
		}),
		aside: /* @__PURE__ */ jsx("span", {
			className: "shrink-0 text-sm text-ink-400",
			children: "45 · 30 · 25, minus records"
		}),
		children: /* @__PURE__ */ jsxs("div", {
			className: "space-y-2 text-sm leading-relaxed text-ink-600",
			children: [
				/* @__PURE__ */ jsxs("p", { children: [
					"It starts at 100 points: ",
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold text-ink-900",
						children: "45 for the delivery record"
					}),
					" (finishing on time, how far past the original date, extensions taken, ongoing projects still on track),",
					" ",
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold text-ink-900",
						children: "30 for keeping RERA registrations in order"
					}),
					" (quarterly and annual filings, registrations in good standing) and ",
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold text-ink-900",
						children: "25 for transparency"
					}),
					" (who the company is, our own checks, how fully their projects are described, documents published)."
				] }),
				/* @__PURE__ */ jsxs("p", { children: [
					"A check we have no data for is left out of the sum instead of counted as zero — that is what the “checks run” figure means. Published court cases, RERA complaints and orders, and public records our team has marked adverse then take off up to",
					" ",
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold text-ink-900",
						children: "25 points"
					}),
					". A case still running counts for a fraction of a decided one, cases dismissed or decided in the developer’s favour count for nothing, and every record fades as it gets older."
				] }),
				/* @__PURE__ */ jsx("p", { children: "It is not a rating of build quality, value for money or investment potential, and it is never a recommendation. It is computed from public sources, recomputed when they change, and any developer can respond to a record it is based on." }),
				/* @__PURE__ */ jsxs("p", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-ink-400",
					children: [methodology && /* @__PURE__ */ jsxs("span", { children: [
						methodology.name,
						" (",
						methodology.version,
						")"
					] }), /* @__PURE__ */ jsx(Link, {
						href: route("pages.show", "methodology"),
						className: "font-semibold text-brand-700 hover:underline",
						children: "Read the full methodology"
					})]
				})
			]
		})
	});
}
/** Spans, not divs: this sits inside a <summary> line. */
function Bar({ value, max }) {
	const pct = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0;
	return /* @__PURE__ */ jsx("span", {
		className: "mt-2 block h-1.5 max-w-[320px] overflow-hidden rounded-full bg-ink-900/[0.07]",
		children: /* @__PURE__ */ jsx("span", {
			className: cn("block h-full rounded-full bg-brand-700 transition-[width] duration-700", ease),
			style: { width: `${pct}%` }
		})
	});
}
//#endregion
export { DeveloperPage as default };

//# sourceMappingURL=developer-Bef8uNgi.js.map