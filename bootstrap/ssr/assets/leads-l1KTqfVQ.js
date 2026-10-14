import { r as formatDate } from "./utils-DDbszgiv.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-B-6NjPxa.js";
import { t as Pagination } from "./pagination-D3tBGZcm.js";
import { t as DataTable } from "./data-table-BcdY7BGW.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/admin/leads/index.tsx
var columns = [
	{
		header: "Buyer",
		accessorKey: "name",
		cell: ({ row }) => /* @__PURE__ */ jsxs(Link, {
			href: route("admin.leads.show", row.original.id),
			className: "font-medium text-brand-700 hover:underline",
			children: [row.original.name, row.original.duplicate && /* @__PURE__ */ jsx("span", {
				className: "ml-2 text-xs font-normal text-ink-400",
				children: "repeat"
			})]
		})
	},
	{
		header: "Type",
		accessorKey: "type",
		cell: ({ row }) => row.original.type === "site_visit" ? `Site visit${row.original.visit ? ` · ${row.original.visit}` : ""}` : "Enquiry"
	},
	{
		header: "Project",
		accessorKey: "project"
	},
	{
		header: "Assigned",
		accessorKey: "assignee",
		cell: ({ getValue }) => getValue() ?? "—"
	},
	{
		header: "Sent to developer",
		accessorKey: "delivered",
		cell: ({ getValue }) => getValue() ? "Yes" : /* @__PURE__ */ jsx("span", {
			className: "text-amber-700",
			children: "Not yet"
		})
	},
	{
		header: "Received",
		accessorKey: "createdAt",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Status",
		accessorKey: "status",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(StatusPill, { status: String(getValue()) })
	}
];
function Leads({ leads, filters, statuses, newCount }) {
	const params = {
		status: filters.status || void 0,
		type: filters.type || void 0,
		mine: filters.mine ? 1 : void 0,
		q: filters.q || void 0
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Enquiries",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Enquiries" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Enquiries",
				description: `${newCount} new. Leads come to PUNJIRAM first — check them, then hand them to the developer.`
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				value: filters.q,
				params,
				placeholder: "Name or phone",
				children: [
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.status,
						onChange: (e) => applyFilter(params, "status", e.target.value),
						"aria-label": "Status",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All active"
						}), statuses.map((s) => /* @__PURE__ */ jsx("option", {
							value: s,
							children: s.replace(/_/g, " ")
						}, s))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.type,
						onChange: (e) => applyFilter(params, "type", e.target.value),
						"aria-label": "Type",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Enquiries & visits"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "enquiry",
								children: "Enquiries"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "site_visit",
								children: "Site visits"
							})
						]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: filters.mine,
							onChange: (e) => applyFilter(params, "mine", e.target.checked ? "1" : ""),
							className: "size-4 accent-brand-700"
						}), "Assigned to me"]
					})
				]
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: leads.data,
				empty: "No enquiries yet."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: leads })
		]
	});
}
//#endregion
export { Leads as default };

//# sourceMappingURL=leads-l1KTqfVQ.js.map