import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { t as AccountLayout } from "./account-layout-DIrYfqz6.js";
import { n as VerificationBadge } from "./verification-badge-DKjpkWlA.js";
import { Head } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { FileText } from "lucide-react";
//#region resources/js/pages/account/documents.tsx
function Documents({ documents }) {
	return /* @__PURE__ */ jsxs(AccountLayout, {
		title: "Documents",
		children: [/* @__PURE__ */ jsx(Head, { title: "Documents" }), documents.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
			icon: FileText,
			title: "No documents yet",
			description: "Price sheets and other documents for registered buyers appear here for projects you save or enquire about."
		}) : /* @__PURE__ */ jsx("ul", {
			className: "overflow-hidden rounded-[28px] border border-ink-900/[0.07] bg-surface",
			children: documents.map((d) => /* @__PURE__ */ jsxs("li", {
				className: "reveal-on-scroll flex flex-col gap-3 border-b border-ink-900/[0.07] px-5 py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:px-7",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex min-w-0 items-center gap-4",
					children: [/* @__PURE__ */ jsx("span", {
						className: "grid size-11 shrink-0 place-items-center rounded-full bg-brand-700/[0.07] text-brand-700",
						children: /* @__PURE__ */ jsx(FileText, {
							className: "size-[18px]",
							"aria-hidden": true
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsx("p", {
							className: "font-display text-lg font-semibold tracking-tight text-ink-900",
							children: d.url ? /* @__PURE__ */ jsx("a", {
								href: d.url,
								className: "text-brand-700 underline-offset-4 hover:underline",
								children: d.title
							}) : d.title
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-0.5 text-sm text-ink-600",
							children: [
								d.type,
								" · ",
								d.project
							]
						})]
					})]
				}), /* @__PURE__ */ jsx(VerificationBadge, { status: d.verification })]
			}, d.title + d.project))
		})]
	});
}
//#endregion
export { Documents as default };

//# sourceMappingURL=documents-DuADJUeG.js.map