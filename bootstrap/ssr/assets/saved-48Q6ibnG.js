import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { t as AccountLayout } from "./account-layout-DEShBmbT.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as DeveloperCard } from "./developer-card-BwRq0aVo.js";
import { n as Reveal } from "./page-hero-CMRcjp9E.js";
import { t as ProjectCard } from "./project-card-DhbeDob-.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Heart } from "lucide-react";
//#region resources/js/pages/account/saved.tsx
function Saved({ projects, developers }) {
	return /* @__PURE__ */ jsxs(AccountLayout, {
		title: "Saved",
		children: [/* @__PURE__ */ jsx(Head, { title: "Saved" }), projects.length + developers.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
			icon: Heart,
			title: "Nothing saved yet",
			description: "Tap Save on any project or developer to keep it here.",
			action: /* @__PURE__ */ jsx(Button, {
				asChild: true,
				variant: "secondary",
				children: /* @__PURE__ */ jsx(Link, {
					href: route("properties.index"),
					children: "Browse projects"
				})
			})
		}) : /* @__PURE__ */ jsxs("div", {
			className: "space-y-14",
			children: [projects.length > 0 && /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("h2", {
				className: "reveal-on-scroll mb-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900",
				children: ["Projects ", /* @__PURE__ */ jsx("span", {
					className: "text-ink-400",
					children: projects.length
				})]
			}), /* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: projects.map((p) => /* @__PURE__ */ jsx(Reveal, {
					as: "li",
					className: "flex",
					children: /* @__PURE__ */ jsx(ProjectCard, {
						project: p,
						className: "w-full"
					})
				}, p.id))
			})] }), developers.length > 0 && /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("h2", {
				className: "reveal-on-scroll mb-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900",
				children: ["Developers ", /* @__PURE__ */ jsx("span", {
					className: "text-ink-400",
					children: developers.length
				})]
			}), /* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: developers.map((d) => /* @__PURE__ */ jsx(Reveal, {
					as: "li",
					children: /* @__PURE__ */ jsx(DeveloperCard, {
						developer: d,
						description: d.shortDescription,
						city: d.city
					})
				}, d.slug))
			})] })]
		})]
	});
}
//#endregion
export { Saved as default };

//# sourceMappingURL=saved-48Q6ibnG.js.map