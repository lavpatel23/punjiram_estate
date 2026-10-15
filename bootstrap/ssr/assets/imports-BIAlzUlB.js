import { r as formatDate } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head, router, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { FolderSync, Upload } from "lucide-react";
//#region resources/js/pages/admin/imports/index.tsx
var columns = [
	{
		header: "#",
		accessorKey: "id"
	},
	{
		header: "Started",
		accessorKey: "startedAt",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Type",
		accessorKey: "type",
		cell: ({ getValue }) => /* @__PURE__ */ jsx("span", {
			className: "capitalize",
			children: String(getValue())
		})
	},
	{
		header: "By",
		accessorKey: "by"
	},
	{
		header: "Files",
		accessorKey: "found"
	},
	{
		header: "New",
		accessorKey: "new"
	},
	{
		header: "Changed",
		accessorKey: "changed"
	},
	{
		header: "Failed",
		accessorKey: "failed",
		cell: ({ row }) => row.original.failed > 0 ? /* @__PURE__ */ jsx("span", {
			className: "text-red-700",
			title: row.original.errors ?? void 0,
			children: row.original.failed
		}) : 0
	},
	{
		header: "Status",
		accessorKey: "status",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(StatusPill, { status: String(getValue()) })
	}
];
function Imports({ runs, folder }) {
	const form = useForm({ files: [] });
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.imports.store"), {
			forceFormData: true,
			onSuccess: () => form.reset()
		});
	};
	const failures = runs.data.filter((r) => r.errors);
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "RERA imports",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "RERA imports" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "RERA imports",
				description: "Imports never publish anything. New projects and changes go to the review queue — and someone other than you approves them."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-6 grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Upload scraper files" }), /* @__PURE__ */ jsx(CardDescription, { children: "One or more GujRERA project JSON files from the scraper." })] }), /* @__PURE__ */ jsxs(CardContent, { children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: submit,
					className: "flex flex-col gap-3 sm:flex-row",
					children: [/* @__PURE__ */ jsx(Input, {
						type: "file",
						multiple: true,
						accept: "application/json,.json",
						onChange: (e) => form.setData("files", Array.from(e.target.files ?? [])),
						className: "pt-2",
						"aria-label": "JSON files"
					}), /* @__PURE__ */ jsxs(Button, {
						type: "submit",
						disabled: form.processing || form.data.files.length === 0,
						children: [/* @__PURE__ */ jsx(Upload, {}), " Import"]
					})]
				}), Object.entries(form.errors).map(([k, v]) => /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-xs text-red-600",
					children: v
				}, k))] })] }), /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Scraper folder" }), /* @__PURE__ */ jsxs(CardDescription, {
					className: "break-all",
					children: [
						folder.path,
						" · ",
						folder.files,
						" file(s). Re-imported automatically every night at 02:30."
					]
				})] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs(Button, {
					variant: "secondary",
					onClick: () => router.post(route("admin.imports.refresh")),
					disabled: folder.files === 0,
					children: [/* @__PURE__ */ jsx(FolderSync, {}), " Re-import now"]
				}) })] })]
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: runs.data,
				empty: "No imports yet."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: runs }),
			failures.length > 0 && /* @__PURE__ */ jsxs(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Errors" }) }), /* @__PURE__ */ jsx(CardContent, {
					className: "space-y-3 text-sm",
					children: failures.map((r) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
						className: "font-medium",
						children: ["Run #", r.id]
					}), /* @__PURE__ */ jsx("pre", {
						className: "whitespace-pre-wrap text-xs text-red-700",
						children: r.errors
					})] }, r.id))
				})]
			})
		]
	});
}
//#endregion
export { Imports as default };

//# sourceMappingURL=imports-BIAlzUlB.js.map