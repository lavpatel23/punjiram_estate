import { n as cn } from "./utils-Dwg57jGR.js";
import { n as FlashToast, t as Logo } from "./logo-uXgica6W.js";
import { Link, router, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, Building2, Check, ChevronDown, GitCompareArrows, Heart, MapPin, Plus, Search, ShieldCheck, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/components/public/city-switcher.tsx
/**
* PUNJIRAM lists more than one city, so the header carries the choice. Switching remembers it for
* every listing; on a filtered list we land on the new city's projects, because a locality filter
* belongs to the city it came from.
*/
function CitySwitcher({ className }) {
	const { cities, city } = usePage().props;
	const [open, setOpen] = useState(false);
	const box = useRef(null);
	useEffect(() => {
		if (!open) return;
		const close = (e) => !box.current?.contains(e.target) && setOpen(false);
		const esc = (e) => e.key === "Escape" && setOpen(false);
		document.addEventListener("mousedown", close);
		document.addEventListener("keydown", esc);
		return () => {
			document.removeEventListener("mousedown", close);
			document.removeEventListener("keydown", esc);
		};
	}, [open]);
	if (!city || cities.length < 2) return null;
	const choose = (slug) => {
		setOpen(false);
		if (slug !== city.slug) router.post(route("city.switch", slug), {}, { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		className: cn("relative", className),
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			"aria-haspopup": "listbox",
			"aria-expanded": open,
			onClick: () => setOpen(!open),
			className: "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/[0.07] bg-surface/70 px-3.5 text-[15px] font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700",
			children: [
				/* @__PURE__ */ jsx(MapPin, {
					className: "size-4 text-brand-700",
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx("span", {
					className: "max-w-[9rem] truncate",
					children: city.name
				}),
				/* @__PURE__ */ jsx(ChevronDown, {
					className: cn("size-4 text-ink-400 transition-transform duration-300", open && "rotate-180"),
					"aria-hidden": true
				})
			]
		}), open && /* @__PURE__ */ jsx("ul", {
			role: "listbox",
			"aria-label": "Choose a city",
			className: "absolute right-0 z-50 mt-2 w-56 animate-rise overflow-hidden rounded-[20px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-float)] [animation-duration:.3s]",
			children: cities.map((c) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				role: "option",
				"aria-selected": c.slug === city.slug,
				onClick: () => choose(c.slug),
				className: cn("flex min-h-11 w-full items-center justify-between gap-2 rounded-[14px] px-3 text-left text-[15px] transition-colors", c.slug === city.slug ? "bg-brand-50 font-semibold text-brand-700" : "text-ink-600 hover:bg-canvas hover:text-ink-900"),
				children: [c.name, c.slug === city.slug && /* @__PURE__ */ jsx(Check, {
					className: "size-4",
					"aria-hidden": true
				})]
			}) }, c.slug))
		})]
	});
}
//#endregion
//#region resources/js/components/public/compare-tray.tsx
var ease = "ease-[var(--ease-out-soft)]";
/** Floating glass pill listing what the visitor picked to compare (DESIGN §6.3). Sits above the mobile bottom bar. */
function CompareTray() {
	const page = usePage();
	const { compare } = page.props;
	const groups = ["project", "developer"].filter((k) => compare[k].length > 0);
	if (groups.length === 0 || page.url.startsWith("/compare")) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-6",
		role: "region",
		"aria-label": "Compare tray",
		children: /* @__PURE__ */ jsx("div", {
			className: "mx-auto flex max-w-[920px] flex-col gap-2",
			children: groups.map((kind) => {
				const items = compare[kind];
				const type = kind === "project" ? "projects" : "developers";
				return /* @__PURE__ */ jsxs("div", {
					className: "glass pointer-events-auto flex animate-rise flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[28px] py-2 pl-4 pr-2 shadow-[var(--shadow-float)] [animation-duration:.6s] sm:flex-nowrap sm:rounded-full",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "flex shrink-0 items-center gap-2.5",
							children: [/* @__PURE__ */ jsx("span", {
								className: "grid size-9 place-items-center rounded-full bg-brand-700/[0.08] text-brand-700",
								children: /* @__PURE__ */ jsx(GitCompareArrows, {
									className: "size-[18px]",
									"aria-hidden": true
								})
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-sm font-semibold text-ink-900",
								"aria-live": "polite",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "inline-block animate-rise font-display [animation-duration:.4s]",
										children: items.length
									}, items.length),
									" ",
									"of ",
									compare.max,
									" ",
									type
								]
							})]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "ml-auto flex shrink-0 items-center gap-1 sm:order-last",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => router.post(route("compare.clear", type), {}, {
									preserveScroll: true,
									preserveState: true
								}),
								className: "inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold text-ink-600 transition-colors hover:bg-ink-900/[0.05] hover:text-ink-900",
								children: "Clear"
							}), items.length >= 2 ? /* @__PURE__ */ jsxs(Link, {
								href: route("compare.show", type),
								className: cn("group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-700 px-5 text-sm font-semibold text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-900", ease),
								children: ["Compare now", /* @__PURE__ */ jsx(ArrowRight, {
									className: cn("size-4 transition-transform duration-300 group-hover:translate-x-0.5", ease),
									"aria-hidden": true
								})]
							}) : /* @__PURE__ */ jsxs(Link, {
								href: route("compare.show", type),
								className: "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-900/12 px-4 text-sm font-semibold text-ink-900 transition-colors hover:border-brand-500 hover:text-brand-700",
								children: [/* @__PURE__ */ jsx(Plus, {
									className: "size-4",
									"aria-hidden": true
								}), " Add another"]
							})]
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "flex w-full min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none] sm:w-auto sm:flex-1",
							children: items.map((i) => /* @__PURE__ */ jsxs("li", {
								className: "flex shrink-0 animate-rise items-center gap-0.5 rounded-full border border-ink-900/[0.07] bg-surface py-0.5 pl-3 text-xs font-medium text-ink-900 [animation-duration:.45s]",
								children: [/* @__PURE__ */ jsx("span", {
									className: "max-w-[10rem] truncate",
									children: i.name
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => router.post(route("compare.toggle", [type, i.slug]), {}, {
										preserveScroll: true,
										preserveState: true
									}),
									"aria-label": `Remove ${i.name}`,
									className: "-my-1.5 grid size-11 place-items-center rounded-full text-ink-600 transition-colors hover:text-ink-900",
									children: /* @__PURE__ */ jsx("span", {
										className: "grid size-6 place-items-center rounded-full transition-colors hover:bg-ink-900/[0.06]",
										children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
									})
								})]
							}, i.slug))
						})
					]
				}, kind);
			})
		})
	});
}
//#endregion
//#region resources/js/layouts/public-layout.tsx
var NAV = [
	{
		label: "Explore property",
		short: "Explore",
		href: "/properties",
		icon: Search,
		soon: false
	},
	{
		label: "Builders",
		href: "/developers",
		icon: Building2,
		soon: false
	},
	{
		label: "RERA lookup",
		short: "RERA",
		href: "/rera",
		icon: ShieldCheck,
		soon: false
	},
	{
		label: "Compare",
		href: "/compare/projects",
		icon: GitCompareArrows,
		soon: false
	}
];
function PublicLayout({ children }) {
	const { props, url } = usePage();
	const { auth } = props;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-h-screen flex-col pb-16 md:pb-0",
		children: [
			/* @__PURE__ */ jsx("header", {
				className: "sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4",
				children: /* @__PURE__ */ jsxs("div", {
					className: "glass mx-auto flex max-w-[1320px] items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 shadow-[0_10px_40px_-24px_rgb(31_31_27/0.35)]",
					children: [
						/* @__PURE__ */ jsx(Link, {
							href: route("home"),
							"aria-label": "PUNJIRAM home",
							children: /* @__PURE__ */ jsx(Logo, { compact: true })
						}),
						/* @__PURE__ */ jsx("nav", {
							className: "hidden items-center gap-1 md:flex",
							"aria-label": "Main",
							children: NAV.map((item) => {
								const active = url.startsWith(item.href);
								return /* @__PURE__ */ jsx(Link, {
									href: item.href,
									"aria-current": active ? "page" : void 0,
									className: cn("rounded-full px-4 py-2 text-[15px] transition-colors duration-300", active ? "bg-brand-50 font-semibold text-brand-700" : "text-ink-600 hover:text-brand-700"),
									children: item.label
								}, item.href);
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ jsx(CitySwitcher, {}), auth.user ? /* @__PURE__ */ jsxs(Link, {
								href: auth.user.isStaff ? route("admin.dashboard") : route("account.dashboard"),
								className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-700 px-5 text-[15px] font-semibold text-canvas transition-all duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:bg-brand-900",
								children: [
									/* @__PURE__ */ jsx(UserRound, { className: "size-4" }),
									" ",
									auth.user.isStaff ? "Admin" : "My account"
								]
							}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Link, {
								href: route("login"),
								className: "hidden min-h-11 items-center rounded-full px-4 text-[15px] text-ink-600 hover:text-brand-700 sm:inline-flex",
								children: "Sign in"
							}), /* @__PURE__ */ jsx(Link, {
								href: route("register"),
								className: "inline-flex min-h-11 items-center rounded-full bg-brand-700 px-5 text-[15px] font-semibold text-canvas transition-all duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:bg-brand-900",
								children: "Create account"
							})] })]
						})
					]
				})
			}),
			/* @__PURE__ */ jsx("main", {
				className: "flex-1",
				children
			}),
			/* @__PURE__ */ jsxs("footer", {
				className: "mt-10 border-t border-line",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mx-auto grid max-w-[1320px] gap-8 px-6 py-14 text-sm md:grid-cols-[2fr_1fr_1fr]",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx(Logo, {}), /* @__PURE__ */ jsx("p", {
								className: "max-w-sm text-ink-400",
								children: "Know the builder before you buy. Every listing — home, office, shop or plot — is tied to its RERA registration and to how its builder has delivered before."
							})]
						}),
						/* @__PURE__ */ jsxs("nav", {
							className: "space-y-2",
							"aria-label": "Explore",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-ink-900",
								children: "Explore"
							}), /* @__PURE__ */ jsxs("ul", {
								className: "space-y-1 text-ink-600",
								children: [
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/properties",
										className: "hover:text-ink-900",
										children: "Properties"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/developers",
										className: "hover:text-ink-900",
										children: "Developers"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/rera",
										className: "hover:text-ink-900",
										children: "RERA check"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/ahmedabad",
										className: "hover:text-ink-900",
										children: "Projects in Ahmedabad"
									}) })
								]
							})]
						}),
						/* @__PURE__ */ jsxs("nav", {
							className: "space-y-2",
							"aria-label": "PUNJIRAM",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-ink-900",
								children: "PUNJIRAM"
							}), /* @__PURE__ */ jsxs("ul", {
								className: "space-y-1 text-ink-600",
								children: [
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/pages/about",
										className: "hover:text-ink-900",
										children: "About"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/pages/how-we-verify",
										className: "hover:text-ink-900",
										children: "How we verify"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										href: "/pages/methodology",
										className: "hover:text-ink-900",
										children: "Track record methodology"
									}) }),
									/* @__PURE__ */ jsxs("li", { children: [
										/* @__PURE__ */ jsx(Link, {
											href: "/pages/privacy",
											className: "hover:text-ink-900",
											children: "Privacy"
										}),
										" ",
										"·",
										" ",
										/* @__PURE__ */ jsx(Link, {
											href: "/pages/terms",
											className: "hover:text-ink-900",
											children: "Terms"
										})
									] })
								]
							})]
						})
					]
				}), /* @__PURE__ */ jsx("p", {
					className: "border-t border-line py-4 text-center text-xs text-ink-400",
					children: "RERA data is sourced from the official GujRERA portal and reviewed before publishing."
				})]
			}),
			/* @__PURE__ */ jsx("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 glass grid grid-cols-5 border-t border-line md:hidden",
				"aria-label": "Mobile",
				children: [
					...NAV.slice(0, 3),
					{
						label: "Saved",
						href: auth.user ? "/account/saved" : "/login",
						icon: Heart,
						soon: false
					},
					{
						label: "Account",
						href: auth.user ? "/account" : "/login",
						icon: UserRound,
						soon: false
					}
				].map((item) => {
					const Icon = item.icon;
					const content = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Icon, {
						className: "size-5",
						"aria-hidden": true
					}), /* @__PURE__ */ jsx("span", { children: "short" in item && item.short ? item.short : item.label })] });
					const cls = cn("flex h-16 flex-col items-center justify-center gap-0.5 text-[11px]", item.soon ? "text-ink-400/60" : "text-ink-600");
					return item.soon ? /* @__PURE__ */ jsx("span", {
						className: cls,
						children: content
					}, item.label) : /* @__PURE__ */ jsx(Link, {
						href: item.href,
						className: cls,
						children: content
					}, item.label);
				})
			}),
			/* @__PURE__ */ jsx(CompareTray, {}),
			/* @__PURE__ */ jsx(FlashToast, {})
		]
	});
}
//#endregion
export { PublicLayout as t };

//# sourceMappingURL=public-layout-BZ9CRE1c.js.map