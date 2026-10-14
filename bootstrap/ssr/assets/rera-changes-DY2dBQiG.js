import { r as formatDate } from "./utils-DDbszgiv.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { n as applyFilter } from "./filter-bar-B-6NjPxa.js";
import { t as Pagination } from "./pagination-D3tBGZcm.js";
import { t as DataTable } from "./data-table-BcdY7BGW.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/admin/rera-changes/index.tsx
var columns = [
	{
		header: "Detected",
		accessorKey: "detectedAt",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Project",
		accessorKey: "project",
		cell: ({ row }) => /* @__PURE__ */ jsx("span", {
			title: row.original.registrationNumber ?? "",
			children: row.original.project
		})
	},
	{
		header: "Field",
		accessorKey: "field",
		cell: ({ row }) => /* @__PURE__ */ jsxs("span", {
			className: "capitalize",
			children: [row.original.field.replace(/_/g, " "), row.original.significant && /* @__PURE__ */ jsx("span", {
				className: "ml-2 text-xs font-semibold normal-case text-amber-700",
				children: "significant"
			})]
		})
	},
	{
		header: "Before",
		accessorKey: "old",
		cell: ({ getValue }) => /* @__PURE__ */ jsx("span", {
			className: "text-red-700",
			children: getValue() ?? "—"
		})
	},
	{
		header: "After",
		accessorKey: "new",
		cell: ({ getValue }) => /* @__PURE__ */ jsx("span", {
			className: "text-emerald-800",
			children: getValue() ?? "—"
		})
	},
	{
		header: "",
		id: "review",
		cell: ({ row }) => row.original.acknowledged ? /* @__PURE__ */ jsx("span", {
			className: "text-xs text-ink-400",
			children: "Accepted"
		}) : row.original.reviewItemId ? /* @__PURE__ */ jsx(Link, {
			href: route("admin.review.show", row.original.reviewItemId),
			className: "text-sm text-brand-500 hover:underline",
			children: "Review →"
		}) : /* @__PURE__ */ jsx("span", {
			className: "text-xs text-ink-400",
			children: "Logged"
		})
	}
];
function ReraChanges({ changes, filters }) {
	const params = {
		only: filters.only,
		significant: filters.significant ? 1 : void 0
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "RERA changes",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "RERA changes" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "RERA changes",
				description: "Every difference between two imports of the same project. Significant changes (dates, status, promoter, units) also open a review item."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.only,
					onChange: (e) => applyFilter(params, "only", e.target.value),
					"aria-label": "Show",
					children: [/* @__PURE__ */ jsx("option", {
						value: "pending",
						children: "Not yet accepted"
					}), /* @__PURE__ */ jsx("option", {
						value: "all",
						children: "All changes"
					})]
				}), /* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.significant ? "1" : "",
					onChange: (e) => applyFilter(params, "significant", e.target.value),
					"aria-label": "Significance",
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "All fields"
					}), /* @__PURE__ */ jsx("option", {
						value: "1",
						children: "Significant only"
					})]
				})]
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: changes.data,
				empty: "No changes detected."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: changes })
		]
	});
}
//#endregion
export { ReraChanges as default };

//# sourceMappingURL=rera-changes-DY2dBQiG.js.map