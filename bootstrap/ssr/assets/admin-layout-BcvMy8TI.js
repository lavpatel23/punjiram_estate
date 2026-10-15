import { n as cn } from "./utils-Dwg57jGR.js";
import { n as FlashToast, t as Logo } from "./logo-uXgica6W.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-DXtpttbI.js";
import { Link, router, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { BookOpenCheck, Building2, ChevronLeft, ChevronsUpDown, ClipboardCheck, Copy, DatabaseZap, ExternalLink, FileText, Gavel, History, Inbox, Keyboard, LayoutDashboard, LogOut, MapPin, Menu, Network, Newspaper, Search, ShieldCheck, Sparkles, Tags, UserRound, Users, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
//#region resources/js/components/admin/nav.ts
/** Sidebar structure from DESIGN §7.1. */
var ADMIN_NAV = [
	{
		label: "Overview",
		items: [{
			label: "Dashboard",
			href: "/admin",
			icon: LayoutDashboard,
			permission: "admin.access"
		}]
	},
	{
		label: "Data",
		items: [{
			label: "RERA imports",
			href: "/admin/imports",
			icon: DatabaseZap,
			permission: "imports.run"
		}, {
			label: "RERA changes",
			href: "/admin/rera-changes",
			icon: History,
			permission: "review.rera_change"
		}]
	},
	{
		label: "Review",
		items: [{
			label: "Review queue",
			href: "/admin/review",
			icon: ClipboardCheck,
			permission: "admin.access"
		}, {
			label: "Brand suggestions",
			href: "/admin/brand-suggestions",
			icon: Network,
			permission: "developers.manage"
		}]
	},
	{
		label: "Content",
		items: [
			{
				label: "Data entry",
				href: "/admin/data-entry",
				icon: Keyboard,
				permission: "projects.manage"
			},
			{
				label: "Developers",
				href: "/admin/developers",
				icon: Building2,
				permission: "developers.manage|developers.publish|verification.manage"
			},
			{
				label: "Projects",
				href: "/admin/projects",
				icon: BookOpenCheck,
				permission: "projects.manage|projects.publish"
			},
			{
				label: "Categories & SEO",
				href: "/admin/categories",
				icon: Tags,
				permission: "categories.manage"
			}
		]
	},
	{
		label: "Records",
		items: [{
			label: "Public records",
			href: "/admin/public-records",
			icon: Newspaper,
			permission: "records.manage"
		}, {
			label: "Court cases",
			href: "/admin/legal-cases",
			icon: Gavel,
			permission: "records.manage"
		}]
	},
	{
		label: "Documents",
		items: [{
			label: "Documents",
			href: "/admin/documents",
			icon: FileText,
			permission: "documents.manage",
			soon: true
		}]
	},
	{
		label: "Leads",
		items: [{
			label: "Enquiries",
			href: "/admin/leads",
			icon: Inbox,
			permission: "leads.manage"
		}]
	},
	{
		label: "Verification",
		items: [{
			label: "Verification checks",
			href: "/admin/verification",
			icon: ShieldCheck,
			permission: "verification.manage",
			soon: true
		}, {
			label: "Duplicates",
			href: "/admin/duplicates",
			icon: Copy,
			permission: "review.duplicate",
			soon: true
		}]
	},
	{
		label: "System",
		items: [
			{
				label: "Cities & localities",
				href: "/admin/localities",
				icon: MapPin,
				permission: "reference.manage"
			},
			{
				label: "Amenities",
				href: "/admin/amenities",
				icon: Sparkles,
				permission: "reference.manage"
			},
			{
				label: "Staff & roles",
				href: "/admin/staff",
				icon: Users,
				permission: "staff.manage"
			},
			{
				label: "Audit log",
				href: "/admin/audit",
				icon: History,
				permission: "audit.view"
			}
		]
	}
];
function visibleNav(permissions, roles) {
	const isSuper = roles.includes("super_admin");
	return ADMIN_NAV.map((group) => ({
		...group,
		items: group.items.filter((item) => isSuper || item.permission.split("|").some((p) => permissions.includes(p)))
	})).filter((group) => group.items.length > 0);
}
/** Nav item whose href is the longest prefix of the path ("/admin/projects/12" → Projects). */
function sectionFor(path) {
	return ADMIN_NAV.flatMap((g) => g.items).filter((i) => !i.soon && (path === i.href || path.startsWith(i.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0];
}
//#endregion
//#region resources/js/layouts/admin-layout.tsx
function AdminLayout({ title, breadcrumbs, back, actions, children }) {
	const path = usePage().url.split("?")[0];
	const [open, setOpen] = useState(false);
	const section = sectionFor(path);
	const isDetail = !!section && path !== section.href;
	const crumbs = breadcrumbs ?? (section && section.label !== title ? [{
		label: section.label,
		href: isDetail ? section.href : void 0
	}, { label: title }] : [{ label: title }]);
	const backHref = back === void 0 ? isDetail ? section?.href : null : back;
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen bg-[#f1f2f4] p-0 lg:p-3",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "lg:grid lg:grid-cols-[256px_1fr] lg:gap-3",
			children: [
				/* @__PURE__ */ jsx("aside", {
					className: "hidden lg:sticky lg:top-3 lg:block lg:h-[calc(100vh-1.5rem)]",
					children: /* @__PURE__ */ jsx(Sidebar, { path })
				}),
				open && /* @__PURE__ */ jsxs("div", {
					className: "fixed inset-0 z-50 lg:hidden",
					children: [/* @__PURE__ */ jsx("button", {
						className: "absolute inset-0 bg-ink-900/40",
						onClick: () => setOpen(false),
						"aria-label": "Close menu"
					}), /* @__PURE__ */ jsxs("aside", {
						className: "relative h-full w-72 p-2",
						children: [/* @__PURE__ */ jsx("button", {
							onClick: () => setOpen(false),
							className: "absolute right-5 top-6 z-10 text-ink-400",
							"aria-label": "Close menu",
							children: /* @__PURE__ */ jsx(X, { className: "size-5" })
						}), /* @__PURE__ */ jsx(Sidebar, {
							path,
							onNavigate: () => setOpen(false)
						})]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex min-h-screen min-w-0 flex-col bg-surface lg:min-h-[calc(100vh-1.5rem)] lg:rounded-2xl lg:border lg:border-line",
					children: [/* @__PURE__ */ jsxs("header", {
						className: "sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:rounded-t-2xl lg:px-6",
						children: [
							/* @__PURE__ */ jsx("button", {
								className: "lg:hidden",
								onClick: () => setOpen(true),
								"aria-label": "Open menu",
								children: /* @__PURE__ */ jsx(Menu, { className: "size-5 text-ink-900" })
							}),
							backHref && /* @__PURE__ */ jsx(Link, {
								href: backHref,
								className: "grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink-600 hover:bg-canvas hover:text-ink-900",
								"aria-label": "Back",
								children: /* @__PURE__ */ jsx(ChevronLeft, { className: "size-4" })
							}),
							/* @__PURE__ */ jsx("nav", {
								"aria-label": "Breadcrumb",
								className: "min-w-0 flex-1",
								children: /* @__PURE__ */ jsx("ol", {
									className: "flex min-w-0 items-center gap-2 text-sm",
									children: crumbs.map((c, i) => {
										const last = i === crumbs.length - 1;
										return /* @__PURE__ */ jsxs("li", {
											className: cn("flex min-w-0 items-center gap-2", !last && "hidden sm:flex"),
											children: [c.href && !last ? /* @__PURE__ */ jsx(Link, {
												href: c.href,
												className: "truncate text-ink-400 hover:text-ink-900",
												children: c.label
											}) : /* @__PURE__ */ jsx("span", {
												className: cn("truncate", last ? "font-semibold text-ink-900" : "text-ink-400"),
												"aria-current": last ? "page" : void 0,
												children: c.label
											}), !last && /* @__PURE__ */ jsx("span", {
												className: "text-ink-400",
												children: "/"
											})]
										}, i);
									})
								})
							}),
							actions && /* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap items-center gap-2",
								children: actions
							}),
							/* @__PURE__ */ jsx(Link, {
								href: route("home"),
								className: "hidden size-9 place-items-center rounded-full border border-line text-ink-400 hover:bg-canvas hover:text-ink-900 sm:grid",
								title: "View site",
								"aria-label": "View site",
								children: /* @__PURE__ */ jsx(ExternalLink, { className: "size-4" })
							})
						]
					}), /* @__PURE__ */ jsx("main", {
						className: "w-full flex-1 p-4 md:p-6",
						children
					})]
				})
			]
		}), /* @__PURE__ */ jsx(FlashToast, {})]
	});
}
function Sidebar({ path, onNavigate }) {
	const { auth } = usePage().props;
	const [query, setQuery] = useState("");
	const search = useRef(null);
	const groups = useMemo(() => visibleNav(auth.user?.permissions ?? [], auth.user?.roles ?? []), [auth.user]);
	const active = sectionFor(path);
	const needle = query.trim().toLowerCase();
	const filtered = needle ? groups.map((g) => ({
		...g,
		items: g.items.filter((i) => i.label.toLowerCase().includes(needle))
	})).filter((g) => g.items.length) : groups;
	useEffect(() => {
		const onKey = (e) => {
			const target = e.target;
			if (e.key === "/" && ![
				"INPUT",
				"TEXTAREA",
				"SELECT"
			].includes(target.tagName) && !target.isContentEditable) {
				e.preventDefault();
				search.current?.focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const first = filtered.flatMap((g) => g.items).find((i) => !i.soon);
	const initials = (auth.user?.name ?? "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
	return /* @__PURE__ */ jsxs("div", {
		className: "flex h-full flex-col rounded-2xl border border-line bg-surface",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "px-5 pb-3 pt-5",
				children: /* @__PURE__ */ jsx(Link, {
					href: route("admin.dashboard"),
					onClick: onNavigate,
					children: /* @__PURE__ */ jsx(Logo, {})
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "px-4 pb-2",
				children: /* @__PURE__ */ jsxs("label", {
					className: "flex h-10 items-center gap-2 rounded-[var(--radius-field)] border border-line bg-surface px-3 text-sm focus-within:border-brand-500",
					children: [
						/* @__PURE__ */ jsx(Search, {
							className: "size-4 text-ink-400",
							"aria-hidden": true
						}),
						/* @__PURE__ */ jsx("input", {
							ref: search,
							value: query,
							onChange: (e) => setQuery(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter" && first) {
									router.visit(first.href);
									setQuery("");
								}
								if (e.key === "Escape") setQuery("");
							},
							placeholder: "Search now",
							className: "min-w-0 flex-1 bg-transparent text-ink-900 outline-none placeholder:text-ink-400",
							"aria-label": "Search the menu"
						}),
						/* @__PURE__ */ jsx("kbd", {
							className: "rounded border border-line px-1.5 text-[11px] text-ink-400",
							children: "/"
						})
					]
				})
			}),
			/* @__PURE__ */ jsxs("nav", {
				className: "flex-1 overflow-y-auto px-3 pb-3",
				"aria-label": "Admin",
				children: [filtered.map((group, gi) => /* @__PURE__ */ jsxs("div", {
					className: cn("py-2", gi > 0 && "border-t border-line"),
					children: [/* @__PURE__ */ jsx("p", {
						className: "px-3 pb-1 pt-1 text-[11px] font-medium uppercase tracking-wider text-ink-400",
						children: group.label
					}), /* @__PURE__ */ jsx("ul", {
						className: "space-y-0.5",
						children: group.items.map(({ label, href, icon: Icon, soon }) => /* @__PURE__ */ jsx("li", { children: soon ? /* @__PURE__ */ jsxs("span", {
							className: "flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm text-ink-400/70",
							title: "Coming in a later stage",
							children: [
								/* @__PURE__ */ jsx(Icon, { className: "size-4" }),
								" ",
								label,
								/* @__PURE__ */ jsx("span", {
									className: "ml-auto rounded-full bg-canvas px-1.5 text-[10px]",
									children: "soon"
								})
							]
						}) : /* @__PURE__ */ jsxs(Link, {
							href,
							onClick: onNavigate,
							className: cn("flex items-center gap-3 rounded-[10px] border px-3 py-2 text-sm transition-colors", active?.href === href ? "border-line bg-surface font-semibold text-ink-900 shadow-[0_1px_3px_rgb(11_27_43/0.08)] [&_svg]:text-brand-500" : "border-transparent text-ink-600 hover:bg-canvas hover:text-ink-900"),
							children: [
								/* @__PURE__ */ jsx(Icon, { className: "size-4" }),
								" ",
								label
							]
						}) }, href))
					})]
				}, group.label)), filtered.length === 0 && /* @__PURE__ */ jsxs("p", {
					className: "px-3 py-4 text-sm text-ink-400",
					children: [
						"Nothing matches “",
						query,
						"”."
					]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "p-3",
				children: /* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsxs(PopoverTrigger, {
					className: "flex w-full items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:bg-canvas",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700",
							children: initials
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block truncate text-sm font-semibold text-ink-900",
								children: auth.user?.name
							}), /* @__PURE__ */ jsx("span", {
								className: "block truncate text-xs text-ink-400",
								children: auth.user?.email
							})]
						}),
						/* @__PURE__ */ jsx(ChevronsUpDown, { className: "size-4 text-ink-400" })
					]
				}), /* @__PURE__ */ jsxs(PopoverContent, {
					side: "top",
					align: "start",
					className: "w-60 p-1.5",
					children: [
						/* @__PURE__ */ jsxs(Link, {
							href: route("account.profile"),
							className: "flex items-center gap-2 rounded-md px-2.5 py-2 hover:bg-canvas",
							children: [/* @__PURE__ */ jsx(UserRound, { className: "size-4" }), " Your account & password"]
						}),
						/* @__PURE__ */ jsxs(Link, {
							href: route("home"),
							className: "flex items-center gap-2 rounded-md px-2.5 py-2 hover:bg-canvas",
							children: [/* @__PURE__ */ jsx(ExternalLink, { className: "size-4" }), " View public site"]
						}),
						/* @__PURE__ */ jsxs(Link, {
							href: route("logout"),
							method: "post",
							as: "button",
							className: "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-red-700 hover:bg-red-50",
							children: [/* @__PURE__ */ jsx(LogOut, { className: "size-4" }), " Sign out"]
						})
					]
				})] })
			})
		]
	});
}
//#endregion
export { sectionFor as n, AdminLayout as t };

//# sourceMappingURL=admin-layout-BcvMy8TI.js.map