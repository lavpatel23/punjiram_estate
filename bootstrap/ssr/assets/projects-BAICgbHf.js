import { r as formatDate } from "./utils-DDbszgiv.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-B-6NjPxa.js";
import { t as Pagination } from "./pagination-D3tBGZcm.js";
import { t as DataTable } from "./data-table-BcdY7BGW.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { Head, Link, router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/admin/projects/index.tsx
var columns = [
	{
		header: "Project",
		accessorKey: "name",
		cell: ({ row }) => /* @__PURE__ */ jsx(Link, {
			href: route("admin.projects.edit", row.original.id),
			className: "font-medium text-brand-700 hover:underline",
			children: row.original.name
		})
	},
	{
		header: "Developer",
		accessorKey: "developer",
		cell: ({ getValue }) => getValue() ?? /* @__PURE__ */ jsx("span", {
			className: "text-amber-700",
			children: "Not mapped"
		})
	},
	{
		header: "Location",
		accessorKey: "location"
	},
	{
		header: "Construction",
		accessorKey: "status",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(StatusPill, { status: String(getValue()) })
	},
	{
		header: "Listing",
		accessorKey: "publishState",
		cell: ({ row }) => row.original.archived ? /* @__PURE__ */ jsxs("span", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx(StatusPill, { status: "archived" }), /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "text-xs font-semibold text-brand-500 hover:underline",
				onClick: () => router.post(route("admin.projects.restore", row.original.id), {}, { preserveScroll: true }),
				children: "Restore"
			})]
		}) : /* @__PURE__ */ jsx(StatusPill, { status: row.original.publishState })
	},
	{
		header: "Updated",
		accessorKey: "updatedAt",
		cell: ({ getValue }) => formatDate(getValue())
	}
];
function ProjectsIndex({ projects, filters }) {
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Projects",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Projects" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Projects",
				description: "Drafts are created from RERA imports. Enrich them here, then publish."
			}),
			/* @__PURE__ */ jsx(FilterBar, {
				value: filters.q,
				params: filters,
				placeholder: "Search projects",
				children: /* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.state,
					onChange: (e) => applyFilter(filters, "state", e.target.value),
					"aria-label": "Listing state",
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "draft",
							children: "Draft"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "published",
							children: "Published"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "unpublished",
							children: "Unpublished"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "archived",
							children: "Archived"
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: projects.data,
				empty: "No projects yet — import RERA data to create drafts."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: projects })
		]
	});
}
//#endregion
export { ProjectsIndex as default };

//# sourceMappingURL=projects-BAICgbHf.js.map