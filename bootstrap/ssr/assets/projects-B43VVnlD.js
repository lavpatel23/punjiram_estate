import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter, r as applyFilters, t as FilterBar } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head, Link, router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Plus, X } from "lucide-react";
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
var LABELS = {
	mixed_use: "Mixed use",
	on_hold: "On hold"
};
var label = (value) => LABELS[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
function ProjectsIndex({ projects, filters, options }) {
	const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
	const active = Object.entries(filters).filter(([key, v]) => key !== "q" && v !== "").length;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Projects",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Projects" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Projects",
				description: "Drafts come from RERA imports or from the data-entry desk. Enrich them here, then publish.",
				actions: /* @__PURE__ */ jsx(Button, {
					asChild: true,
					children: /* @__PURE__ */ jsxs(Link, {
						href: route("admin.projects.create"),
						children: [/* @__PURE__ */ jsx(Plus, {}), " Add project"]
					})
				})
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				value: filters.q,
				params,
				placeholder: "Name, developer, locality, RERA no.",
				children: [
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.developer,
						onChange: (e) => applyFilter(params, "developer", e.target.value),
						"aria-label": "Developer",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "All developers"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "none",
								children: "Not mapped"
							}),
							options.developers.map((d) => /* @__PURE__ */ jsx("option", {
								value: d.value,
								children: d.label
							}, d.value))
						]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.city,
						onChange: (e) => applyFilters(params, {
							city: e.target.value,
							locality: ""
						}),
						"aria-label": "City",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All cities"
						}), options.cities.map((c) => /* @__PURE__ */ jsx("option", {
							value: c.value,
							children: c.label
						}, c.value))]
					}),
					filters.city !== "" && /* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.locality,
						onChange: (e) => applyFilter(params, "locality", e.target.value),
						"aria-label": "Locality",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "All localities"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "none",
								children: "No locality"
							}),
							options.localities.map((l) => /* @__PURE__ */ jsx("option", {
								value: l.value,
								children: l.label
							}, l.value))
						]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.type,
						onChange: (e) => applyFilter(params, "type", e.target.value),
						"aria-label": "Project type",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All types"
						}), options.types.map((t) => /* @__PURE__ */ jsx("option", {
							value: t,
							children: label(t)
						}, t))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.status,
						onChange: (e) => applyFilter(params, "status", e.target.value),
						"aria-label": "Construction status",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All construction"
						}), options.statuses.map((s) => /* @__PURE__ */ jsx("option", {
							value: s,
							children: label(s)
						}, s))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.state,
						onChange: (e) => applyFilter(params, "state", e.target.value),
						"aria-label": "Listing state",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "All listings"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "draft",
								children: "Draft"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "in_review",
								children: "In review"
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
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.rera,
						onChange: (e) => applyFilter(params, "rera", e.target.value),
						"aria-label": "RERA",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "RERA: any"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "linked",
								children: "Has RERA"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "missing",
								children: "No RERA"
							})
						]
					}),
					active > 0 && /* @__PURE__ */ jsxs(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => router.get(route("admin.projects.index"), { q: filters.q || void 0 }),
						children: [/* @__PURE__ */ jsx(X, {}), " Clear filters"]
					})
				]
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: projects.data,
				empty: "No projects match these filters."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: projects })
		]
	});
}
//#endregion
export { ProjectsIndex as default };

//# sourceMappingURL=projects-B43VVnlD.js.map