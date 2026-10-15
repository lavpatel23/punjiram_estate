import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn, r as formatDate } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ClipboardCheck } from "lucide-react";
//#region resources/js/pages/admin/review/index.tsx
function ReviewIndex({ queues, queue, filters, items }) {
	const params = {
		queue,
		status: filters.status,
		assigned: filters.assigned
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Review queue",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Review queue" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Review queue",
				description: "Nothing goes live until it has been reviewed here. Rejections always need a reason."
			}),
			/* @__PURE__ */ jsx("div", {
				role: "tablist",
				className: "mb-4 flex gap-1 overflow-x-auto border-b border-line",
				children: queues.map((q) => /* @__PURE__ */ jsxs(Link, {
					href: route("admin.review.index", {
						queue: q.key,
						status: filters.status
					}),
					role: "tab",
					"aria-selected": q.key === queue,
					className: cn("-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium", q.key === queue ? "border-brand-700 text-brand-700" : "border-transparent text-ink-400 hover:text-ink-900"),
					children: [q.label, q.open > 0 && /* @__PURE__ */ jsx("span", {
						className: "ml-1.5 rounded-full bg-brand-50 px-1.5 text-xs text-brand-700",
						children: q.open
					})]
				}, q.key))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.status,
					onChange: (e) => applyFilter(params, "status", e.target.value),
					"aria-label": "Status",
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "open",
							children: "Open"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "closed",
							children: "Closed"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "all",
							children: "All"
						})
					]
				}), /* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.assigned,
					onChange: (e) => applyFilter(params, "assigned", e.target.value === "any" ? "" : e.target.value),
					"aria-label": "Assignee",
					children: [/* @__PURE__ */ jsx("option", {
						value: "any",
						children: "Anyone"
					}), /* @__PURE__ */ jsx("option", {
						value: "me",
						children: "Assigned to me"
					})]
				})]
			}),
			items.data.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				icon: ClipboardCheck,
				title: "Nothing to review here",
				description: "New RERA imports and changes appear in this queue automatically."
			}) : /* @__PURE__ */ jsx(Card, {
				className: "divide-y divide-line",
				children: items.data.map((item) => /* @__PURE__ */ jsxs(Link, {
					href: route("admin.review.show", item.id),
					className: "flex flex-col gap-2 p-4 hover:bg-canvas sm:flex-row sm:items-center",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: cn("w-8 shrink-0 text-xs font-bold", item.priority <= 1 ? "text-red-600" : item.priority === 2 ? "text-amber-600" : "text-ink-400"),
							children: ["P", item.priority]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "truncate font-medium text-ink-900",
								children: item.title
							}), item.notes.length > 0 && /* @__PURE__ */ jsx("p", {
								className: "truncate text-xs text-amber-700",
								children: item.notes[0]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-3 text-xs text-ink-400",
							children: [
								/* @__PURE__ */ jsx("span", { children: item.assignee ?? "Unassigned" }),
								/* @__PURE__ */ jsx("span", { children: formatDate(item.createdAt) }),
								/* @__PURE__ */ jsx(StatusPill, { status: item.status })
							]
						})
					]
				}, item.id))
			}),
			/* @__PURE__ */ jsx(Pagination, { page: items })
		]
	});
}
//#endregion
export { ReviewIndex as default };

//# sourceMappingURL=review-CghVtH4O.js.map