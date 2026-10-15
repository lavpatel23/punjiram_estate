import { r as formatDate } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-r0o9QNA4.js";
import { t as StatTile } from "./stat-tile-BA7cpCUi.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head, Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { BookOpenCheck, Building2, ClipboardCheck, DatabaseZap, History, Inbox } from "lucide-react";
//#region resources/js/pages/admin/dashboard.tsx
var label = (value) => value.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
var columns = [
	{
		header: "Queue",
		accessorKey: "queue",
		cell: ({ row }) => /* @__PURE__ */ jsx(Link, {
			href: route("admin.review.show", row.original.id),
			className: "text-brand-700 hover:underline",
			children: label(row.original.queue)
		})
	},
	{
		header: "Priority",
		accessorKey: "priority",
		cell: ({ getValue }) => `P${getValue()}`
	},
	{
		header: "Status",
		accessorKey: "status",
		cell: ({ getValue }) => label(String(getValue()))
	},
	{
		header: "Due",
		accessorKey: "dueAt",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Created",
		accessorKey: "createdAt",
		cell: ({ getValue }) => formatDate(getValue())
	}
];
function AdminDashboard({ kpis, lastImport, myQueue }) {
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Dashboard",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Admin dashboard" }),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
				children: [
					/* @__PURE__ */ jsx(StatTile, {
						label: "Published projects",
						value: kpis.publishedProjects,
						hint: `${kpis.draftProjects} in draft or review`,
						icon: BookOpenCheck
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Published developers",
						value: kpis.publishedDevelopers,
						icon: Building2
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Open review items",
						value: kpis.openReviewItems,
						icon: ClipboardCheck
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "New leads (7 days)",
						value: kpis.newLeads7d,
						icon: Inbox
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "RERA changes to review",
						value: kpis.significantChanges,
						hint: "Significant: dates, status, promoter, units",
						icon: History
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Last RERA import",
						value: lastImport ? label(lastImport.status) : "None yet",
						hint: lastImport ? `${formatDate(lastImport.finishedAt)} · ${lastImport.itemsNew} new · ${lastImport.itemsChanged} changed · ${lastImport.itemsFailed} failed` : "Imports arrive in Stage 1",
						icon: DatabaseZap
					})
				]
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "My queue" }), /* @__PURE__ */ jsx(CardDescription, { children: "Review items assigned to you, highest priority first." })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsx(DataTable, {
					columns,
					data: myQueue,
					empty: "Nothing assigned to you right now."
				}) })]
			})
		]
	});
}
//#endregion
export { AdminDashboard as default };

//# sourceMappingURL=dashboard-CXcfnPaM.js.map