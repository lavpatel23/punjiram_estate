import { n as cn } from "./utils-DDbszgiv.js";
import { n as VerificationBadge } from "./verification-badge-DKjpkWlA.js";
import { t as TrackRecordLine } from "./track-record-BnYGlDXn.js";
import { Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpRight } from "lucide-react";
//#region resources/js/components/public/developer-card.tsx
function DeveloperCard({ developer, description, city }) {
	return /* @__PURE__ */ jsxs(Link, {
		href: route("developers.show", developer.slug),
		className: cn("group flex h-full flex-col gap-4 rounded-[28px] border border-ink-900/[0.07] bg-surface p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]", "ease-[var(--ease-out-soft)]"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ jsx("span", {
					className: "grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-canvas font-display text-xl font-bold text-brand-700",
					children: developer.logo ? /* @__PURE__ */ jsx("img", {
						src: developer.logo,
						alt: "",
						className: "size-full object-contain p-1"
					}) : developer.name.charAt(0)
				}), /* @__PURE__ */ jsx("span", {
					className: "grid size-10 place-items-center rounded-full bg-canvas text-brand-700 transition-transform duration-500 group-hover:rotate-45",
					children: /* @__PURE__ */ jsx(ArrowUpRight, {
						className: "size-4",
						"aria-hidden": true
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "font-display text-[22px] font-semibold leading-tight tracking-tight",
					children: developer.name
				}), city && /* @__PURE__ */ jsx("p", {
					className: "mt-0.5 text-sm text-ink-400",
					children: city
				})]
			}),
			description && /* @__PURE__ */ jsx("p", {
				className: "line-clamp-2 text-sm leading-relaxed text-ink-600",
				children: description
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/[0.07] pt-4 text-sm",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-ink-600",
					children: /* @__PURE__ */ jsx(TrackRecordLine, { stats: developer.stats })
				}), /* @__PURE__ */ jsx(VerificationBadge, { status: developer.verificationStatus })]
			})
		]
	});
}
//#endregion
export { DeveloperCard as t };

//# sourceMappingURL=developer-card-D4NelpTv.js.map