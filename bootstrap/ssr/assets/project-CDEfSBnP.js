import { a as formatMonth, c as sqmToSqft, l as statusLabel, n as cn, o as formatPrice, r as formatDate, s as priceRange, t as bhkLabel } from "./utils-Dwg57jGR.js";
import { t as PublicLayout } from "./public-layout-BZ9CRE1c.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as TrackRecordLine } from "./track-record-BnYGlDXn.js";
import { t as Cover } from "./cover-D8mDTUBN.js";
import { n as CompareButton, r as SaveButton, t as ProjectCard } from "./project-card-DhbeDob-.js";
import { t as Breadcrumbs } from "./breadcrumbs-uaxmwD8s.js";
import { n as SectionNav, r as EnquiryDialog, t as Section } from "./section-nav-Crv2dehs.js";
import { t as JsonLd } from "./json-ld-CDsv_5us.js";
import { t as ProjectMap } from "./project-map-BnC5zKbA.js";
import { Head, Link } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, ArrowUpRight, Check, CircleCheck, ExternalLink, FileCheck2, MapPin, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
//#region resources/js/components/public/rera-card.tsx
/** RERA verification card (DESIGN §6.4). The QR code points to the official portal page, not to a file. */
function ReraCard(props) {
	const rows = [
		["Registered on", formatDate(props.registeredOn)],
		["Original completion", props.originalCompletion ? formatMonth(props.originalCompletion) : "Being confirmed"],
		...props.revisedCompletion ? [["Revised completion", formatMonth(props.revisedCompletion)]] : [],
		...props.actualCompletion ? [["Completed (BU / OC)", formatMonth(props.actualCompletion)]] : [],
		["Extensions", String(props.extensions)],
		...props.qprRequired ? [["Quarterly reports", `${props.qprFiled ?? 0} of ${props.qprRequired} filed`]] : []
	];
	return /* @__PURE__ */ jsxs("div", {
		className: "overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface shadow-[var(--shadow-card)]",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start justify-between gap-5 bg-brand-50/70 p-6 md:p-8",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-2.5 text-sm font-semibold text-brand-700",
							children: [/* @__PURE__ */ jsx("span", {
								className: "grid size-8 place-items-center rounded-full bg-brand-700 text-canvas",
								children: /* @__PURE__ */ jsx(ShieldCheck, {
									className: "size-4",
									"aria-hidden": true
								})
							}), "RERA registration"]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-4 break-all font-mono text-base leading-snug text-ink-900 md:text-lg",
							children: props.number
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-3",
							children: /* @__PURE__ */ jsx(VerificationBadge, {
								status: props.status,
								source: props.source,
								size: "md"
							})
						})
					]
				}), props.source.url && /* @__PURE__ */ jsx("div", {
					className: "hidden shrink-0 rounded-[18px] bg-white p-2.5 shadow-[var(--shadow-card)] sm:block",
					title: "Scan to open the official GujRERA page",
					children: /* @__PURE__ */ jsx(QRCodeSVG, {
						value: props.source.url,
						size: 88,
						level: "M"
					})
				})]
			}),
			/* @__PURE__ */ jsx("dl", {
				className: "grid grid-cols-2 gap-x-6 px-6 md:px-8",
				children: rows.map(([label, value]) => /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 border-t border-ink-900/[0.07] py-4",
					children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs text-ink-400",
						children: label
					}), /* @__PURE__ */ jsx("dd", {
						className: "mt-1 break-words font-display text-lg font-semibold tracking-tight text-ink-900 tabular-nums",
						children: value
					})]
				}, label))
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-ink-900/[0.07] px-6 py-3 text-sm text-ink-400 md:px-8",
				children: [/* @__PURE__ */ jsxs("span", { children: ["Last checked ", formatDate(props.source.checkedAt)] }), props.source.url && /* @__PURE__ */ jsxs("a", {
					href: props.source.url,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline",
					children: ["View on GujRERA ", /* @__PURE__ */ jsx(ExternalLink, {
						className: "size-3.5",
						"aria-hidden": true
					})]
				})]
			})
		]
	});
}
//#endregion
//#region resources/js/pages/public/project.tsx
var label = (v) => v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
var pct = (part, total) => total > 0 ? Math.round(part / total * 100) : 0;
var ease = "ease-[var(--ease-out-soft)]";
var panel = "rounded-[28px] border border-ink-900/[0.07] bg-surface";
var textLink = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline";
function ProjectPage({ project, gallery, plans, rera, configurations, booking, construction, approvals, amenities, team, records, similar }) {
	const [active, setActive] = useState(0);
	const reraSource = rera.source;
	const location = [project.locality, project.city].filter(Boolean).join(", ");
	const recordCount = records.complaints.length + records.orders.length + records.cases.length + records.public.length;
	const enquiryProject = {
		slug: project.slug,
		name: project.name
	};
	const configLabels = configurations.map((c) => c.label);
	const sections = [
		{
			id: "overview",
			label: "Overview"
		},
		{
			id: "rera",
			label: "RERA"
		},
		{
			id: "configuration",
			label: "Configuration & price"
		},
		...booking ? [{
			id: "booking",
			label: "Units & booking"
		}] : [],
		{
			id: "construction",
			label: "Construction"
		},
		{
			id: "amenities",
			label: "Amenities"
		},
		...plans.length ? [{
			id: "plans",
			label: "Plans"
		}] : [],
		{
			id: "approvals",
			label: "Approvals"
		},
		{
			id: "team",
			label: "Land & team"
		},
		{
			id: "developer",
			label: "Developer"
		},
		{
			id: "records",
			label: "Public records"
		},
		{
			id: "location",
			label: "Location"
		}
	];
	const description = `${project.name} in ${location} by ${project.developer?.name ?? "the developer"}. RERA ${rera.number}. ${statusLabel(project.status)}. Developer track record and source-linked facts.`;
	const configuration = bhkLabel(project.bhk) ?? (project.unitTypes.map(label).join(", ") || rera.configurationText || "—");
	return /* @__PURE__ */ jsxs(PublicLayout, { children: [
		/* @__PURE__ */ jsxs(Head, {
			title: `${project.name}, ${location}`,
			children: [
				/* @__PURE__ */ jsx("meta", {
					name: "description",
					content: description
				}),
				/* @__PURE__ */ jsx("link", {
					rel: "canonical",
					href: route("projects.show", project.slug)
				}),
				/* @__PURE__ */ jsx("meta", {
					property: "og:title",
					content: `${project.name} — ${location}`
				}),
				/* @__PURE__ */ jsx("meta", {
					property: "og:description",
					content: description
				}),
				project.cover && /* @__PURE__ */ jsx("meta", {
					property: "og:image",
					content: new URL(project.cover, route("home")).href
				})
			]
		}),
		/* @__PURE__ */ jsx(JsonLd, { data: {
			"@type": project.type === "residential" ? "ApartmentComplex" : "Place",
			name: project.name,
			url: route("projects.show", project.slug),
			address: {
				"@type": "PostalAddress",
				streetAddress: project.address ?? void 0,
				addressLocality: project.city ?? void 0,
				addressRegion: "Gujarat",
				addressCountry: "IN"
			},
			...project.latitude && project.longitude ? { geo: {
				"@type": "GeoCoordinates",
				latitude: project.latitude,
				longitude: project.longitude
			} } : {},
			...project.cover ? { image: project.cover } : {}
		} }),
		/* @__PURE__ */ jsxs("section", {
			className: "mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 md:pt-10",
			children: [/* @__PURE__ */ jsx(Breadcrumbs, { items: [
				{
					label: "Properties",
					href: route("properties.index")
				},
				...project.locality ? [{
					label: project.locality,
					href: null
				}] : [],
				{
					label: project.name,
					href: null
				}
			] }), /* @__PURE__ */ jsxs("div", {
				className: "mt-8 flex flex-col gap-12 lg:mt-10 lg:flex-row lg:items-start lg:gap-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 lg:flex-[6] lg:pt-8",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex animate-rise flex-wrap items-center gap-2 [animation-delay:.05s]",
							children: [
								/* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-2 rounded-full bg-brand-700/[0.07] px-3.5 py-1.5 text-sm font-medium text-brand-700",
									children: [/* @__PURE__ */ jsx("span", {
										className: "size-1.5 rounded-full bg-brand-500",
										"aria-hidden": true
									}), statusLabel(project.status)]
								}),
								/* @__PURE__ */ jsx(VerificationBadge, {
									status: rera.status,
									source: reraSource,
									size: "md"
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "break-all rounded-full border border-ink-900/10 px-3 py-1 font-mono text-xs text-ink-600",
									children: ["RERA ", rera.number]
								})
							]
						}),
						/* @__PURE__ */ jsx("h1", {
							className: "mt-6 animate-rise break-words font-display text-[44px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 [animation-delay:.14s] sm:text-[64px] xl:text-[84px]",
							children: project.name
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-5 flex animate-rise items-center gap-2 text-lg text-ink-600 [animation-delay:.22s]",
							children: [
								/* @__PURE__ */ jsx(MapPin, {
									className: "size-5 shrink-0 text-brand-700",
									"aria-hidden": true
								}),
								" ",
								location
							]
						}),
						project.tagline && /* @__PURE__ */ jsx("p", {
							className: "mt-3 max-w-[560px] animate-rise text-lg leading-relaxed text-ink-600 [animation-delay:.26s]",
							children: project.tagline
						}),
						/* @__PURE__ */ jsxs("dl", {
							className: "mt-9 grid animate-rise grid-cols-2 gap-x-6 gap-y-6 border-t border-ink-900/10 pt-7 [animation-delay:.32s]",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "col-span-2 min-w-0 sm:col-span-1",
									children: [/* @__PURE__ */ jsx("dt", {
										className: "text-sm text-ink-400",
										children: "Price"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 break-words font-display text-[30px] font-semibold leading-tight tracking-[-0.03em] text-ink-900 tabular-nums md:text-[34px]",
										children: priceRange(project.priceMin, project.priceMax, project.priceOnRequest)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "col-span-2 min-w-0 sm:col-span-1",
									children: [/* @__PURE__ */ jsx("dt", {
										className: "text-sm text-ink-400",
										children: "Configuration"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 break-words font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink-900 md:text-[26px]",
										children: configuration
									})]
								}),
								/* @__PURE__ */ jsx(HeroFact, {
									label: "RERA completion",
									value: formatMonth(rera.revisedCompletion ?? rera.originalCompletion)
								}),
								/* @__PURE__ */ jsx(HeroFact, {
									label: "Possession (developer)",
									value: formatMonth(project.marketedPossession)
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-9 flex animate-rise flex-wrap items-center gap-2.5 [animation-delay:.42s]",
							children: [
								/* @__PURE__ */ jsx(EnquiryDialog, {
									project: enquiryProject,
									configurations: configLabels,
									trigger: "Enquire",
									size: "lg"
								}),
								/* @__PURE__ */ jsx(EnquiryDialog, {
									project: enquiryProject,
									configurations: configLabels,
									mode: "site_visit",
									trigger: "Book site visit",
									variant: "secondary",
									size: "lg"
								}),
								/* @__PURE__ */ jsx(CompareButton, {
									kind: "project",
									slug: project.slug,
									className: "h-13"
								}),
								/* @__PURE__ */ jsx(SaveButton, {
									kind: "project",
									slug: project.slug,
									className: "h-13"
								})
							]
						}),
						project.developer && /* @__PURE__ */ jsxs(Link, {
							href: route("developers.show", project.developer.slug),
							className: cn("group mt-8 flex max-w-[520px] animate-rise items-center gap-4 rounded-[22px] border border-ink-900/[0.07] bg-surface/70 p-3 pr-5 transition-all duration-500 [animation-delay:.5s] hover:-translate-y-0.5 hover:bg-surface hover:shadow-[var(--shadow-card-hover)]", ease),
							children: [
								/* @__PURE__ */ jsx(DeveloperMark, {
									developer: project.developer,
									className: "size-12 rounded-2xl text-lg"
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "block font-semibold text-ink-900",
										children: ["by ", project.developer.name]
									}), /* @__PURE__ */ jsx("span", {
										className: "block text-sm text-ink-600",
										children: /* @__PURE__ */ jsx(TrackRecordLine, { stats: project.developer.stats })
									})]
								}),
								/* @__PURE__ */ jsx("span", {
									className: "grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-brand-700 transition-transform duration-500 group-hover:rotate-45",
									children: /* @__PURE__ */ jsx(ArrowUpRight, {
										className: "size-4",
										"aria-hidden": true
									})
								})
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 lg:flex-[5]",
					children: [/* @__PURE__ */ jsx(HeroVisual, {
						project,
						gallery,
						active,
						rera,
						booking
					}), gallery.length > 1 && /* @__PURE__ */ jsxs("div", {
						className: "mt-6 animate-rise [animation-delay:.7s]",
						children: [/* @__PURE__ */ jsx("ul", {
							className: "-mx-1 flex gap-3 overflow-x-auto px-1 py-1.5 [scrollbar-width:thin]",
							"aria-label": "Gallery",
							children: gallery.map((g, i) => /* @__PURE__ */ jsx("li", {
								className: "shrink-0",
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setActive(i),
									"aria-label": `Show image ${i + 1}`,
									"aria-pressed": i === active,
									className: cn("group block overflow-hidden rounded-[18px] ring-2 ring-offset-2 ring-offset-canvas transition-all duration-500", ease, i === active ? "ring-brand-700" : "opacity-75 ring-transparent hover:opacity-100"),
									children: /* @__PURE__ */ jsx("img", {
										src: g.url,
										alt: "",
										loading: "lazy",
										className: cn("h-[72px] w-[104px] object-cover transition-transform duration-[1400ms] group-hover:scale-[1.08]", ease)
									})
								})
							}, g.url))
						}), gallery[active]?.caption && /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-ink-400",
							children: gallery[active].caption
						})]
					})]
				})]
			})]
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "mx-auto mt-14 max-w-[1320px] px-4 sm:px-6 md:mt-20",
			children: [
				/* @__PURE__ */ jsx(SectionNav, { sections }),
				/* @__PURE__ */ jsx(Section, {
					id: "overview",
					title: "Overview",
					eyebrow: "The project",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-12 lg:grid-cols-12",
						children: [project.description && /* @__PURE__ */ jsx("p", {
							className: "whitespace-pre-line text-lg leading-relaxed text-ink-600 lg:col-span-5",
							children: project.description
						}), /* @__PURE__ */ jsxs("div", {
							className: cn("min-w-0", project.description ? "lg:col-span-7" : "lg:col-span-12"),
							children: [/* @__PURE__ */ jsxs("dl", {
								className: "grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4",
								children: [
									/* @__PURE__ */ jsx(BigFact, {
										label: "Towers / blocks",
										value: project.totalTowers
									}),
									/* @__PURE__ */ jsx(BigFact, {
										label: "Total units",
										value: project.totalUnits?.toLocaleString("en-IN") ?? null
									}),
									/* @__PURE__ */ jsx(BigFact, {
										label: "Land area",
										value: rera.landAreaSqm ? rera.landAreaSqm.toLocaleString("en-IN") : null,
										unit: "sq m"
									}),
									/* @__PURE__ */ jsx(BigFact, {
										label: "Open space",
										value: project.openSpacePct ? project.openSpacePct : null,
										unit: "%"
									})
								]
							}), /* @__PURE__ */ jsxs("dl", {
								className: "mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-3",
								children: [
									/* @__PURE__ */ jsx(TextFact, {
										label: "Project type",
										value: label(project.type)
									}),
									/* @__PURE__ */ jsx(TextFact, {
										label: "Plan approved by",
										value: rera.planAuthority ?? "—"
									}),
									/* @__PURE__ */ jsx(TextFact, {
										label: "Address",
										value: project.address ?? "—"
									})
								]
							})]
						})]
					})
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "rera",
					title: "RERA verification",
					eyebrow: "Official registration",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12",
						children: [/* @__PURE__ */ jsx("div", {
							className: "min-w-0 lg:col-span-7",
							children: /* @__PURE__ */ jsx(ReraCard, {
								...rera,
								status: rera.status,
								source: reraSource
							})
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-4 lg:col-span-5 lg:pt-2",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "text-lg leading-relaxed text-ink-600",
									children: [
										"PUNJIRAM imports this registration from the official Gujarat RERA portal and checks it before publishing. On-time delivery is always measured against the ",
										/* @__PURE__ */ jsx("strong", {
											className: "font-semibold text-ink-900",
											children: "original"
										}),
										" completion date."
									]
								}),
								rera.extensions > 0 && /* @__PURE__ */ jsxs("p", {
									className: "rounded-[22px] bg-amber-50 p-5 text-amber-900 ring-1 ring-inset ring-amber-200",
									children: [
										"The completion date has been extended ",
										rera.extensions,
										" time",
										rera.extensions === 1 ? "" : "s",
										" on the RERA portal."
									]
								}),
								!rera.originalCompletion && /* @__PURE__ */ jsx("p", {
									className: "rounded-[22px] bg-surface p-5 ring-1 ring-inset ring-ink-900/[0.07]",
									children: "The original completion date is being confirmed from the RERA certificate."
								})
							]
						})]
					})
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "configuration",
					title: "Configuration & price",
					eyebrow: "Homes on offer",
					children: [configurations.length === 0 ? /* @__PURE__ */ jsxs("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: [rera.configurationText ? `On RERA: ${rera.configurationText}.` : "Configurations are being added.", rera.carpetSqmMin && ` Carpet area ${sqmToSqft(rera.carpetSqmMin).toLocaleString("en-IN")}–${sqmToSqft(rera.carpetSqmMax ?? rera.carpetSqmMin).toLocaleString("en-IN")} sq ft (RERA).`]
					}) : /* @__PURE__ */ jsx("div", {
						className: cn(panel, "overflow-x-auto"),
						children: /* @__PURE__ */ jsxs("table", {
							className: "w-full min-w-[620px] text-left text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "text-xs font-semibold uppercase tracking-[.1em] text-ink-400",
								children: /* @__PURE__ */ jsxs("tr", {
									className: "border-b border-ink-900/[0.07]",
									children: [
										/* @__PURE__ */ jsx("th", {
											className: "px-6 py-4 font-semibold",
											children: "Type"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "px-6 py-4 font-semibold",
											children: "Carpet area"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "px-6 py-4 font-semibold",
											children: "Price"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "px-6 py-4 text-right font-semibold",
											children: "Units"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "px-6 py-4 font-semibold",
											children: "Source"
										})
									]
								})
							}), /* @__PURE__ */ jsx("tbody", {
								className: "divide-y divide-ink-900/[0.06]",
								children: configurations.map((c) => /* @__PURE__ */ jsxs("tr", {
									className: "transition-colors duration-300 hover:bg-canvas/60",
									children: [
										/* @__PURE__ */ jsx("td", {
											className: "px-6 py-5 font-display text-lg font-semibold tracking-tight text-ink-900",
											children: c.label
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-6 py-5 tabular-nums",
											children: c.carpetMin ? `${c.carpetMin.toLocaleString("en-IN")}${c.carpetMax && c.carpetMax !== c.carpetMin ? `–${c.carpetMax.toLocaleString("en-IN")}` : ""} sq ft` : "—"
										}),
										/* @__PURE__ */ jsxs("td", {
											className: "px-6 py-5",
											children: [/* @__PURE__ */ jsx("span", {
												className: "font-semibold text-ink-900 tabular-nums",
												children: priceRange(c.priceMin, c.priceMax, c.priceOnRequest)
											}), c.pricePerSqft && /* @__PURE__ */ jsxs("span", {
												className: "mt-0.5 block text-xs text-ink-400 tabular-nums",
												children: [formatPrice(c.pricePerSqft), "/sq ft"]
											})]
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-6 py-5 text-right tabular-nums",
											children: c.units ?? "—"
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-6 py-5",
											children: /* @__PURE__ */ jsx(VerificationBadge, { status: c.verification })
										})
									]
								}, c.label))
							})]
						})
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-ink-400",
						children: "Prices are indicative. GST, stamp duty and other charges are extra unless stated. Confirm the cost sheet with the developer."
					})]
				}),
				booking && /* @__PURE__ */ jsx(BookingSection, { booking }),
				/* @__PURE__ */ jsxs(Section, {
					id: "construction",
					title: "Construction progress",
					eyebrow: "As filed on RERA",
					children: [construction.blocks.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "No construction update has been filed on RERA yet."
					}) : /* @__PURE__ */ jsx("ul", {
						className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: construction.blocks.map((b) => /* @__PURE__ */ jsxs("li", {
							className: cn(panel, "flex flex-col p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", ease),
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "font-display text-xl font-semibold tracking-tight text-ink-900",
									children: ["Block ", b.name]
								}), b.buReceivedOn && /* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200",
									children: [
										/* @__PURE__ */ jsx(Check, {
											className: "size-3.5",
											"aria-hidden": true
										}),
										" BU / OC ",
										formatMonth(b.buReceivedOn)
									]
								})]
							}), b.progress !== null ? /* @__PURE__ */ jsxs(Fragment, { children: [
								/* @__PURE__ */ jsxs("p", {
									className: "mt-6 font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-ink-900 tabular-nums",
									children: [b.progress, /* @__PURE__ */ jsx("span", {
										className: "text-2xl text-ink-400",
										children: "%"
									})]
								}),
								/* @__PURE__ */ jsx(Meter, {
									value: b.progress,
									label: `Block ${b.name} progress`,
									className: "mt-4"
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-3 text-xs text-ink-400",
									children: [
										b.progress,
										"% as declared on RERA",
										b.asOf && ` · ${formatDate(b.asOf)}`
									]
								})
							] }) : /* @__PURE__ */ jsx("p", {
								className: "mt-6 text-sm text-ink-400",
								children: "No percentage declared on RERA for this block."
							})]
						}, b.name))
					}), construction.reports.length > 0 && /* @__PURE__ */ jsxs("p", {
						className: "mt-4 text-sm text-ink-400",
						children: [
							construction.reports.length,
							" quarterly progress report",
							construction.reports.length === 1 ? "" : "s",
							" on RERA. Percentages are shown only when backed by a RERA report."
						]
					})]
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "amenities",
					title: "Amenities",
					eyebrow: "Living here",
					children: amenities.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "No amenities listed yet."
					}) : /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: amenities.map((group) => /* @__PURE__ */ jsxs("div", {
							className: cn(panel, "p-6"),
							children: [/* @__PURE__ */ jsx("h3", {
								className: "font-display text-xl font-semibold tracking-tight text-ink-900",
								children: label(group.category)
							}), /* @__PURE__ */ jsx("ul", {
								className: "mt-4 divide-y divide-ink-900/[0.06]",
								children: group.items.map((a) => /* @__PURE__ */ jsxs("li", {
									className: "flex items-center gap-3 py-2.5 text-ink-900",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700",
											children: /* @__PURE__ */ jsx(Check, {
												className: "size-3.5",
												"aria-hidden": true
											})
										}),
										/* @__PURE__ */ jsx("span", {
											className: "min-w-0 flex-1",
											children: a.name
										}),
										a.status !== "available" && /* @__PURE__ */ jsxs("span", {
											className: "shrink-0 text-xs text-ink-400",
											children: [
												"(",
												label(a.status),
												")"
											]
										})
									]
								}, a.name))
							})]
						}, group.category))
					})
				}),
				plans.length > 0 && /* @__PURE__ */ jsx(Section, {
					id: "plans",
					title: "Plans",
					eyebrow: "Layouts",
					children: /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: plans.map((p) => /* @__PURE__ */ jsxs("figure", {
							className: cn(panel, "group overflow-hidden"),
							children: [/* @__PURE__ */ jsx("div", {
								className: "overflow-hidden bg-white",
								children: /* @__PURE__ */ jsx("img", {
									src: p.url,
									alt: p.caption ?? label(p.collection),
									className: cn("aspect-[4/3] w-full object-contain transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
									loading: "lazy"
								})
							}), /* @__PURE__ */ jsx("figcaption", {
								className: "border-t border-ink-900/[0.07] px-5 py-4 text-sm font-medium text-ink-900",
								children: p.caption ?? label(p.collection)
							})]
						}, p.url))
					})
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "approvals",
					title: "Approvals on record",
					eyebrow: "Uploaded to RERA",
					children: approvals.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "No approvals listed on RERA yet."
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("ul", {
						className: "flex flex-wrap gap-2.5",
						children: approvals.map((a) => /* @__PURE__ */ jsxs("li", {
							className: "inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-surface py-1.5 pl-1.5 pr-4 text-sm text-ink-900",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700",
									children: /* @__PURE__ */ jsx(FileCheck2, {
										className: "size-4",
										"aria-hidden": true
									})
								}),
								a.label,
								a.block && /* @__PURE__ */ jsxs("span", {
									className: "text-ink-400",
									children: ["· Block ", a.block]
								})
							]
						}, a.label + a.block))
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-4 text-sm text-ink-400",
						children: [
							"Listed as uploaded on the RERA portal.",
							" ",
							/* @__PURE__ */ jsxs("a", {
								href: reraSource.url ?? "#",
								target: "_blank",
								rel: "noopener noreferrer",
								className: textLink,
								children: ["View the documents on GujRERA ", /* @__PURE__ */ jsx(ExternalLink, {
									className: "size-3.5",
									"aria-hidden": true
								})]
							})
						]
					})] })
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "team",
					title: "Land & team",
					eyebrow: "Who is involved",
					children: [team.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "Not available."
					}) : /* @__PURE__ */ jsx("dl", {
						className: "grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3",
						children: team.map((t) => /* @__PURE__ */ jsxs("div", {
							className: "border-t border-ink-900/10 py-5",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "text-xs font-semibold uppercase tracking-[.1em] text-ink-400",
								children: t.role
							}), /* @__PURE__ */ jsxs("dd", {
								className: "mt-2 break-words font-display text-xl font-semibold tracking-tight text-ink-900",
								children: [t.name, t.registrationNo && /* @__PURE__ */ jsxs("span", {
									className: "mt-1 block font-sans text-sm font-normal tracking-normal text-ink-400",
									children: ["Reg. ", t.registrationNo]
								})]
							})]
						}, t.role + t.name))
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-ink-400",
						children: "Source: RERA registration."
					})]
				}),
				/* @__PURE__ */ jsx(Section, {
					id: "developer",
					title: "About the developer",
					eyebrow: "Know the builder",
					children: project.developer ? /* @__PURE__ */ jsx(DeveloperPanel, { developer: project.developer }) : /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "The developer is not linked to this project yet."
					})
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "records",
					title: "Public records",
					eyebrow: "Complaints, orders, cases and notices",
					children: [recordCount === 0 ? /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-600"),
						children: "No published RERA complaints, orders, court cases or public notices for this project."
					}) : /* @__PURE__ */ jsxs("ul", {
						className: "space-y-3",
						children: [
							records.complaints.map((c) => /* @__PURE__ */ jsx(RecordItem, {
								kind: "RERA complaint",
								title: c.number,
								date: c.filedOn,
								status: c.status,
								summary: c.summary,
								url: c.sourceUrl
							}, c.number)),
							records.orders.map((o) => /* @__PURE__ */ jsx(RecordItem, {
								kind: `RERA order · ${label(o.type)}`,
								title: o.number ?? "Order",
								date: o.date,
								status: o.compliance,
								summary: o.summary,
								url: o.sourceUrl
							}, o.number ?? o.date)),
							records.cases.map((c) => /* @__PURE__ */ jsx(RecordItem, {
								kind: c.court ? `Court case · ${c.court}` : "Court case",
								title: c.number,
								date: c.filedOn,
								status: c.status,
								summary: c.summary,
								url: c.sourceUrl
							}, c.number)),
							records.public.map((r) => /* @__PURE__ */ jsx(RecordItem, {
								kind: r.source,
								title: r.title,
								date: r.date,
								summary: r.summary,
								url: r.url
							}, r.url))
						]
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-ink-400",
						children: "Records are summarised neutrally from public sources and reviewed before publishing. Developers can respond to any record."
					})]
				}),
				/* @__PURE__ */ jsxs(Section, {
					id: "location",
					title: "Location",
					eyebrow: "Where it is",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "mb-6 flex max-w-[720px] items-start gap-2.5 font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl",
						children: [/* @__PURE__ */ jsx(MapPin, {
							className: "mt-1 size-5 shrink-0 text-brand-700",
							"aria-hidden": true
						}), /* @__PURE__ */ jsx("span", {
							className: "min-w-0 break-words",
							children: project.address ?? location
						})]
					}), project.latitude && project.longitude ? /* @__PURE__ */ jsx("div", {
						className: "isolate overflow-hidden rounded-[32px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-card-hover)]",
						children: /* @__PURE__ */ jsx("div", {
							className: "overflow-hidden rounded-[26px]",
							children: /* @__PURE__ */ jsx(ProjectMap, {
								points: [{
									lat: project.latitude,
									lng: project.longitude,
									label: project.name
								}],
								boundary: project.boundary,
								className: "h-[360px] md:h-[460px]"
							})
						})
					}) : /* @__PURE__ */ jsx("p", {
						className: cn(panel, "p-6 text-ink-400"),
						children: "Map location not available."
					})]
				})
			]
		}),
		similar.length > 0 && /* @__PURE__ */ jsxs("section", {
			className: "mx-auto max-w-[1320px] px-4 pb-16 pt-14 sm:px-6 md:pt-24",
			"aria-labelledby": "similar-title",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "reveal-on-scroll mb-8 flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "similar-title",
					className: "font-display text-4xl font-semibold leading-none tracking-[-0.04em] text-ink-900 md:text-[56px]",
					children: "Similar projects"
				}), /* @__PURE__ */ jsxs(Link, {
					href: route("properties.index"),
					className: textLink,
					children: ["See all property ", /* @__PURE__ */ jsx(ArrowRight, {
						className: "size-4",
						"aria-hidden": true
					})]
				})]
			}), /* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: similar.map((p) => /* @__PURE__ */ jsx("li", {
					className: "reveal-on-scroll",
					children: /* @__PURE__ */ jsx(ProjectCard, { project: p })
				}, p.id))
			})]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "fixed inset-x-0 bottom-16 z-30 px-3 pb-2 md:hidden",
			children: /* @__PURE__ */ jsxs("div", {
				className: "glass flex gap-1.5 rounded-full p-1.5 shadow-[0_18px_40px_-18px_rgb(31_31_27/0.45)]",
				children: [/* @__PURE__ */ jsx(EnquiryDialog, {
					project: enquiryProject,
					configurations: configLabels,
					trigger: "Enquire",
					className: "h-12 flex-1"
				}), /* @__PURE__ */ jsx(EnquiryDialog, {
					project: enquiryProject,
					configurations: configLabels,
					mode: "site_visit",
					trigger: "Site visit",
					variant: "secondary",
					className: "h-12 flex-1"
				})]
			})
		}),
		/* @__PURE__ */ jsx("div", {
			className: "h-24 md:hidden",
			"aria-hidden": true
		})
	] });
}
/** Arched hero photo (the selected gallery image, else the cover/illustration) with floating RERA and key-fact cards. */
function HeroVisual({ project, gallery, active, rera, booking }) {
	const image = gallery[active];
	const src = image?.url ?? project.cover;
	const facts = [
		project.totalTowers ? {
			value: project.totalTowers.toLocaleString("en-IN"),
			label: "Towers / blocks"
		} : null,
		project.totalUnits ? {
			value: project.totalUnits.toLocaleString("en-IN"),
			label: "Total units"
		} : null,
		project.openSpacePct ? {
			value: `${project.openSpacePct}%`,
			label: "Open space"
		} : null
	].filter((f) => f !== null);
	return /* @__PURE__ */ jsxs("div", {
		className: "relative h-[460px] sm:h-[580px] lg:h-[640px]",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "group absolute inset-0 animate-unveil overflow-hidden rounded-[240px_240px_28px_28px] bg-brand-50 shadow-[var(--shadow-float)]",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: cn("absolute inset-0 animate-settle transition-transform duration-[1400ms] group-hover:scale-[1.045]", ease),
						children: /* @__PURE__ */ jsx(Cover, {
							src,
							alt: image?.alt ?? project.name,
							variant: "tower",
							priority: true
						}, src ?? "fallback")
					}),
					/* @__PURE__ */ jsx("span", {
						className: "pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#141e16]/35 to-transparent",
						"aria-hidden": true
					}),
					gallery.length > 1 && /* @__PURE__ */ jsxs("span", {
						className: "absolute bottom-5 right-5 hidden rounded-full bg-ink-900/55 px-3.5 py-1.5 text-xs font-medium text-canvas tabular-nums backdrop-blur-md sm:inline-flex",
						children: [
							active + 1,
							" / ",
							gallery.length
						]
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "glass absolute bottom-3 left-3 right-3 animate-rise rounded-[22px] p-4 shadow-[0_24px_50px_-24px_rgb(31_31_27/0.45)] [animation-delay:.6s] sm:bottom-auto sm:right-auto sm:-left-5 sm:top-[120px] sm:w-[260px] lg:-left-12",
				children: /* @__PURE__ */ jsxs("div", {
					className: "sm:animate-floaty",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-2 text-[13px] font-semibold text-brand-700",
							children: [
								/* @__PURE__ */ jsx(CircleCheck, {
									className: "size-4",
									"aria-hidden": true
								}),
								" RERA ",
								rera.status === "verified" ? "verified" : "registered"
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 break-all font-mono text-[12px] leading-normal text-ink-600",
							children: rera.number
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-1 flex flex-wrap items-center justify-between gap-x-3 text-xs text-ink-600",
							children: [rera.source.checkedAt && /* @__PURE__ */ jsxs("span", { children: ["Checked ", formatDate(rera.source.checkedAt)] }), rera.source.url && /* @__PURE__ */ jsxs("a", {
								href: rera.source.url,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700 hover:underline",
								children: [
									"View on ",
									rera.source.name,
									" ",
									/* @__PURE__ */ jsx(ExternalLink, {
										className: "size-3",
										"aria-hidden": true
									})
								]
							})]
						})
					]
				})
			}),
			(booking || facts.length > 0) && /* @__PURE__ */ jsx("div", {
				className: "absolute -right-6 bottom-[72px] hidden w-[240px] animate-rise rounded-[22px] bg-brand-700/90 p-[18px] text-canvas shadow-[0_30px_60px_-28px_rgb(18_38_25/0.7)] backdrop-blur-md [animation-delay:.78s] sm:block",
				children: /* @__PURE__ */ jsx("div", {
					className: "animate-floaty [animation-delay:1.6s]",
					children: booking ? /* @__PURE__ */ jsxs("a", {
						href: "#booking",
						className: "block rounded-[14px]",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "block text-xs uppercase tracking-[.08em] text-canvas/75",
								children: "Units booked"
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "mt-2 block font-display text-[30px] font-semibold tracking-tight tabular-nums",
								children: [
									booking.booked.toLocaleString("en-IN"),
									" of ",
									booking.total.toLocaleString("en-IN")
								]
							}),
							/* @__PURE__ */ jsx("span", {
								className: "mb-3 block text-[13px] text-canvas/80",
								children: "as declared by the promoter on RERA"
							}),
							/* @__PURE__ */ jsx(Meter, {
								value: pct(booking.booked, booking.total),
								label: "Share of units booked",
								tone: "bg-brand-100",
								track: "bg-canvas/20",
								className: "h-1.5"
							})
						]
					}) : /* @__PURE__ */ jsx("dl", {
						className: "grid grid-cols-2 gap-4",
						children: facts.map((f) => /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col",
							children: [/* @__PURE__ */ jsx("dd", {
								className: "font-display text-[28px] font-semibold leading-none tracking-tight tabular-nums",
								children: f.value
							}), /* @__PURE__ */ jsx("dt", {
								className: "order-first mb-1 text-xs text-canvas/75",
								children: f.label
							})]
						}, f.label))
					})
				})
			})
		]
	});
}
/** Progress bar that fills once it scrolls into view. */
function Meter({ value, label, tone = "bg-brand-700", track = "bg-ink-900/[0.07]", className }) {
	const ref = useRef(null);
	const [shown, setShown] = useState(false);
	const v = Math.max(0, Math.min(100, value));
	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") {
			const id = requestAnimationFrame(() => setShown(true));
			return () => cancelAnimationFrame(id);
		}
		const io = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setShown(true);
				io.disconnect();
			}
		}, { threshold: .2 });
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "progressbar",
		"aria-valuenow": v,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": label,
		className: cn("h-2 overflow-hidden rounded-full", track, className),
		children: /* @__PURE__ */ jsx("div", {
			className: cn("h-full rounded-full transition-[width] duration-[1600ms]", ease, tone),
			style: { width: shown ? `${v}%` : "0%" }
		})
	});
}
/** Units booked / available as the promoter declared on RERA — never presented as PUNJIRAM's own count. */
function BookingSection({ booking }) {
	const share = pct(booking.booked, booking.total);
	const tables = [{
		title: "By unit type",
		rows: booking.byType.map((r) => ({
			...r,
			name: r.type
		}))
	}, ...booking.byBlock.length > 1 ? [{
		title: "By block",
		rows: booking.byBlock.map((r) => ({
			...r,
			name: r.block
		}))
	}] : []];
	return /* @__PURE__ */ jsxs(Section, {
		id: "booking",
		title: "Units & booking",
		eyebrow: "Declared by the promoter",
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn(panel, "p-6 md:p-10"),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsxs("span", {
							className: "block font-display text-[48px] font-semibold leading-[0.95] tracking-[-0.045em] text-ink-900 tabular-nums md:text-[88px]",
							children: [booking.booked.toLocaleString("en-IN"), /* @__PURE__ */ jsxs("span", {
								className: "text-ink-400",
								children: [" of ", booking.total.toLocaleString("en-IN")]
							})]
						}), /* @__PURE__ */ jsx("span", {
							className: "mt-3 block text-lg text-ink-600",
							children: "units booked"
						})]
					}), /* @__PURE__ */ jsxs("dl", {
						className: "flex gap-10",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col-reverse",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "mt-1.5 text-sm text-ink-400",
								children: "booked"
							}), /* @__PURE__ */ jsxs("dd", {
								className: "font-display text-[40px] font-semibold leading-none tracking-tight text-brand-700 tabular-nums",
								children: [share, "%"]
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col-reverse",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "mt-1.5 text-sm text-ink-400",
								children: "available"
							}), /* @__PURE__ */ jsx("dd", {
								className: "font-display text-[40px] font-semibold leading-none tracking-tight text-ink-900 tabular-nums",
								children: booking.available.toLocaleString("en-IN")
							})]
						})]
					})]
				}),
				/* @__PURE__ */ jsx(Meter, {
					value: share,
					label: "Share of units booked",
					className: "mt-8 h-3"
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-4 text-sm text-ink-400",
					children: [
						"As declared by the promoter on RERA",
						booking.asOf && ` · as on ${formatDate(booking.asOf)}`,
						"."
					]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2",
			children: tables.map((t) => /* @__PURE__ */ jsx("div", {
				className: cn(panel, "overflow-x-auto"),
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full min-w-[360px] text-left text-sm",
					children: [
						/* @__PURE__ */ jsx("caption", {
							className: "px-6 pt-5 text-left text-xs font-semibold uppercase tracking-[.1em] text-ink-400",
							children: t.title
						}),
						/* @__PURE__ */ jsx("thead", {
							className: "text-xs text-ink-400",
							children: /* @__PURE__ */ jsxs("tr", {
								className: "border-b border-ink-900/[0.07]",
								children: [
									/* @__PURE__ */ jsx("th", {
										className: "px-6 py-3 font-medium",
										children: /* @__PURE__ */ jsx("span", {
											className: "sr-only",
											children: t.title === "By block" ? "Block" : "Unit type"
										})
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-6 py-3 text-right font-medium",
										children: "Units"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-6 py-3 text-right font-medium",
										children: "Booked"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-6 py-3 text-right font-medium",
										children: "Available"
									})
								]
							})
						}),
						/* @__PURE__ */ jsx("tbody", {
							className: "divide-y divide-ink-900/[0.06]",
							children: t.rows.map((r) => /* @__PURE__ */ jsxs("tr", {
								className: "transition-colors duration-300 hover:bg-canvas/60",
								children: [
									/* @__PURE__ */ jsx("td", {
										className: "px-6 py-4 font-semibold text-ink-900",
										children: r.name
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-6 py-4 text-right tabular-nums",
										children: r.total
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-6 py-4 text-right tabular-nums",
										children: r.booked
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-6 py-4 text-right font-semibold text-ink-900 tabular-nums",
										children: r.available
									})
								]
							}, r.name))
						})
					]
				})
			}, t.title))
		})]
	});
}
/** Builder panel in the homepage "builder story" language: identity on deep green, delivery record beside it. */
function DeveloperPanel({ developer }) {
	const s = developer.stats;
	const total = Math.max(1, s?.completed ?? 0, (s?.completed ?? 0) + (s?.currentlyDelayed ?? 0));
	const rows = s ? [
		{
			label: "Completed on the RERA date",
			value: s.onTime,
			tone: "bg-brand-700"
		},
		{
			label: "Completed after an extension",
			value: s.late,
			tone: "bg-accent-500"
		},
		{
			label: "Ongoing, past its original date",
			value: s.currentlyDelayed,
			tone: "bg-ink-400"
		}
	] : [];
	const measurable = s && s.completed + s.currentlyDelayed > 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 overflow-hidden rounded-[36px] border border-ink-900/[0.07] bg-surface lg:grid-cols-[5fr_6fr]",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "relative overflow-hidden bg-brand-700 p-8 text-canvas md:p-10",
			children: [/* @__PURE__ */ jsx("svg", {
				className: "parallax pointer-events-none absolute -right-24 -top-28 size-[420px] opacity-[.14]",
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
				className: "relative flex h-full flex-col",
				children: [
					/* @__PURE__ */ jsx(DeveloperMark, {
						developer,
						className: "size-16 rounded-[20px] border-canvas/20 bg-canvas text-2xl"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-8 text-sm font-semibold uppercase tracking-[.1em] text-canvas/75",
						children: "Developer"
					}),
					/* @__PURE__ */ jsx("h3", {
						className: "mt-2 break-words font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.04em] text-canvas md:text-[44px]",
						children: developer.name
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-4",
						children: /* @__PURE__ */ jsx(VerificationBadge, { status: developer.verificationStatus })
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-auto pt-10",
						children: /* @__PURE__ */ jsxs(Link, {
							href: route("developers.show", developer.slug),
							className: cn("group inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-canvas px-7 font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)]", ease),
							children: ["View full developer profile", /* @__PURE__ */ jsx(ArrowRight, {
								className: cn("size-[18px] transition-transform duration-300 group-hover:translate-x-1", ease),
								"aria-hidden": true
							})]
						})
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "p-8 md:p-10",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-sm font-semibold uppercase tracking-[.1em] text-brand-700",
					children: "Track record"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-3 font-display text-2xl font-semibold tracking-tight text-ink-900",
					children: /* @__PURE__ */ jsx(TrackRecordLine, { stats: s })
				}),
				measurable ? /* @__PURE__ */ jsx("ul", {
					className: "mt-8 flex flex-col gap-5",
					children: rows.map((r) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("span", {
						className: "flex justify-between gap-4 text-ink-900",
						children: [/* @__PURE__ */ jsx("span", { children: r.label }), /* @__PURE__ */ jsx("span", {
							className: "font-semibold tabular-nums",
							children: r.value
						})]
					}), /* @__PURE__ */ jsx(Meter, {
						value: Math.round(r.value / total * 100),
						label: r.label,
						tone: r.tone,
						className: "mt-2 h-1.5"
					})] }, r.label))
				}) : /* @__PURE__ */ jsx("p", {
					className: "mt-6 text-ink-600",
					children: "No completed RERA projects to measure yet."
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-8 text-xs text-ink-400",
					children: [
						"Counted from GujRERA filings",
						s?.computedAt ? ` · updated ${formatDate(s.computedAt)}` : "",
						". Never a score, never a ranking."
					]
				})
			]
		})]
	});
}
function DeveloperMark({ developer, className }) {
	return /* @__PURE__ */ jsx("span", {
		className: cn("grid shrink-0 place-items-center overflow-hidden border border-line bg-canvas font-display font-bold text-brand-700", className),
		children: developer.logo ? /* @__PURE__ */ jsx("img", {
			src: developer.logo,
			alt: "",
			className: "size-full object-contain p-1"
		}) : developer.name.charAt(0)
	});
}
function HeroFact({ label, value }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "text-sm text-ink-400",
			children: label
		}), /* @__PURE__ */ jsx("dd", {
			className: "mt-1 break-words text-lg font-semibold text-ink-900",
			children: value
		})]
	});
}
function BigFact({ label, value, unit }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-w-0 flex-col-reverse border-t border-ink-900/10 pt-4",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "mt-2 text-sm text-ink-400",
			children: label
		}), /* @__PURE__ */ jsxs("dd", {
			className: "break-words font-display text-[40px] font-semibold leading-none tracking-[-0.04em] text-ink-900 tabular-nums md:text-[48px]",
			children: [value ?? "—", value !== null && unit && /* @__PURE__ */ jsx("span", {
				className: "ml-1 text-lg tracking-normal text-ink-400",
				children: unit
			})]
		})]
	});
}
function TextFact({ label, value }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "text-xs font-semibold uppercase tracking-[.1em] text-ink-400",
			children: label
		}), /* @__PURE__ */ jsx("dd", {
			className: "mt-1.5 break-words text-ink-900",
			children: value
		})]
	});
}
function RecordItem({ kind, title, date, status, summary, url }) {
	return /* @__PURE__ */ jsxs("li", {
		className: cn(panel, "p-6"),
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-xs font-semibold uppercase tracking-[.08em] text-ink-400",
				children: [
					kind,
					" · ",
					formatDate(date)
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-2 flex flex-wrap items-center gap-2.5",
				children: [/* @__PURE__ */ jsx("p", {
					className: "break-words font-display text-xl font-semibold tracking-tight text-ink-900",
					children: title
				}), status && /* @__PURE__ */ jsx("span", {
					className: "rounded-full bg-ink-900/[0.05] px-2.5 py-0.5 text-xs font-medium text-ink-600",
					children: label(status)
				})]
			}),
			summary && /* @__PURE__ */ jsx("p", {
				className: "mt-2 max-w-[820px] leading-relaxed text-ink-600",
				children: summary
			}),
			url && /* @__PURE__ */ jsxs("a", {
				href: url,
				target: "_blank",
				rel: "noopener noreferrer",
				className: cn(textLink, "text-sm"),
				children: ["Source ", /* @__PURE__ */ jsx(ExternalLink, {
					className: "size-3.5",
					"aria-hidden": true
				})]
			})
		]
	});
}
//#endregion
export { ProjectPage as default };

//# sourceMappingURL=project-CDEfSBnP.js.map