import { n as FlashToast, t as Logo } from "./logo-uXgica6W.js";
import { t as ArchitectureArt } from "./architecture-art-D0wC53_R.js";
import { Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ShieldCheck } from "lucide-react";
//#region resources/js/layouts/auth-layout.tsx
function AuthLayout({ title, description, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]",
		children: [
			/* @__PURE__ */ jsxs("main", {
				className: "flex min-w-0 flex-col px-6 py-6 sm:px-10 lg:py-8",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: route("home"),
						"aria-label": "PUNJIRAM home",
						className: "inline-flex min-h-11 w-fit animate-rise items-center",
						children: /* @__PURE__ */ jsx(Logo, {})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "flex flex-1 items-center justify-center py-10",
						children: /* @__PURE__ */ jsxs("div", {
							className: "w-full max-w-[420px]",
							children: [
								/* @__PURE__ */ jsx("h1", {
									className: "animate-rise font-display text-[40px] font-semibold leading-[1] tracking-[-0.04em] text-ink-900 [animation-delay:.08s] sm:text-[52px]",
									children: title
								}),
								description && /* @__PURE__ */ jsx("p", {
									className: "mt-4 animate-rise text-[17px] leading-relaxed text-ink-600 [animation-delay:.16s]",
									children: description
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-9 animate-rise [animation-delay:.24s] [&_button[type=submit]]:h-12 [&_button[type=submit]]:text-[15px]",
									children
								})
							]
						})
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-ink-600",
						children: "RERA data is sourced from the official GujRERA portal and reviewed before publishing."
					})
				]
			}),
			/* @__PURE__ */ jsx("aside", {
				className: "relative hidden p-4 lg:block",
				children: /* @__PURE__ */ jsxs("div", {
					className: "sticky top-4 flex h-[calc(100vh-2rem)] animate-rise flex-col overflow-hidden rounded-[40px] bg-brand-700 text-canvas [animation-delay:.1s]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "relative min-h-0 flex-1 overflow-hidden",
						children: [/* @__PURE__ */ jsx("div", {
							className: "absolute inset-0 animate-settle opacity-90",
							children: /* @__PURE__ */ jsx(ArchitectureArt, { variant: "tower" })
						}), /* @__PURE__ */ jsx("div", {
							className: "glass absolute left-8 top-8 w-[250px] animate-rise rounded-[20px] p-4 text-ink-900 shadow-[0_24px_50px_-24px_rgb(31_31_27/0.4)] [animation-delay:.6s]",
							children: /* @__PURE__ */ jsxs("div", {
								className: "animate-floaty",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2 text-[13px] font-semibold text-brand-700",
									children: [/* @__PURE__ */ jsx(ShieldCheck, {
										className: "size-4",
										"aria-hidden": true
									}), " Every home tied to its RERA registration"]
								}), /* @__PURE__ */ jsx("p", {
									className: "mt-2 text-xs leading-normal text-ink-600",
									children: "The source is shown for every fact."
								})]
							})
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "relative px-10 pb-10 pt-9",
						children: [
							/* @__PURE__ */ jsxs("p", {
								className: "font-display text-[44px] font-semibold leading-[0.98] tracking-[-0.04em] text-canvas xl:text-[56px]",
								children: [
									"Know the builder",
									/* @__PURE__ */ jsx("br", {}),
									"before the home."
								]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-5 max-w-md leading-relaxed text-canvas/85",
								children: "Every project on PUNJIRAM links to its RERA registration and the developer's full track record — with the source shown for every fact."
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-6 text-sm text-canvas/75",
								children: "Ahmedabad · Gujarat"
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ jsx(FlashToast, {})
		]
	});
}
//#endregion
export { AuthLayout as t };

//# sourceMappingURL=auth-layout-BgXSbIiw.js.map