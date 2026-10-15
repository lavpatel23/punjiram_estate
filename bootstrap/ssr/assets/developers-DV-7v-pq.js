import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head, Link, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Plus } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/developers/index.tsx
var columns = [
	{
		header: "Developer",
		accessorKey: "brandName",
		cell: ({ row }) => /* @__PURE__ */ jsxs(Link, {
			href: route("admin.developers.edit", row.original.id),
			className: "flex items-center gap-3 font-medium text-ink-900 hover:text-brand-700",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface text-xs font-bold text-brand-700",
					children: row.original.logo ? /* @__PURE__ */ jsx("img", {
						src: row.original.logo,
						alt: "",
						className: "size-full object-contain p-0.5"
					}) : row.original.brandName.charAt(0)
				}),
				row.original.brandName,
				row.original.isFeatured && /* @__PURE__ */ jsx("span", {
					className: "ml-2 text-xs text-accent-500",
					children: "★ featured"
				})
			]
		})
	},
	{
		header: "Legal entities",
		accessorKey: "entities"
	},
	{
		header: "Projects",
		accessorKey: "projects"
	},
	{
		header: "Verification",
		accessorKey: "verificationStatus",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(VerificationBadge, { status: getValue() })
	},
	{
		header: "Status",
		accessorKey: "publishState",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(StatusPill, { status: String(getValue()) })
	}
];
function DevelopersIndex({ developers, filters, unmappedEntities, canManage }) {
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Developers",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Developers" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Developers",
				description: unmappedEntities > 0 ? /* @__PURE__ */ jsxs(Link, {
					href: route("admin.review.index", { queue: "entity_match" }),
					className: "text-amber-700 hover:underline",
					children: [
						unmappedEntities,
						" legal entit",
						unmappedEntities === 1 ? "y is" : "ies are",
						" waiting to be linked to a brand →"
					]
				}) : "Brands buyers know, each rolling up one or more legal entities from RERA.",
				actions: canManage && /* @__PURE__ */ jsx(NewDeveloper, {})
			}),
			/* @__PURE__ */ jsx(FilterBar, {
				value: filters.q,
				params: filters,
				placeholder: "Search developers",
				children: /* @__PURE__ */ jsxs(Select, {
					className: "w-auto",
					value: filters.state,
					onChange: (e) => applyFilter(filters, "state", e.target.value),
					"aria-label": "Publish state",
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All states"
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
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(DataTable, {
				columns,
				data: developers.data,
				empty: "No developers yet — they are created when you link a RERA entity to a brand."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: developers })
		]
	});
}
function NewDeveloper() {
	const [open, setOpen] = useState(false);
	const form = useForm({ brand_name: "" });
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.developers.store"));
	};
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsxs(Button, { children: [/* @__PURE__ */ jsx(Plus, {}), " New brand"] })
		}), /* @__PURE__ */ jsx(DialogContent, {
			title: "New developer brand",
			description: "Usually you create brands from the review queue while linking a RERA entity.",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "brand_name",
					label: "Brand name",
					error: form.errors.brand_name,
					children: /* @__PURE__ */ jsx(Input, {
						id: "brand_name",
						value: form.data.brand_name,
						onChange: (e) => form.setData("brand_name", e.target.value),
						autoFocus: true
					})
				}), /* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: form.processing,
					children: "Create"
				})]
			})
		})]
	});
}
//#endregion
export { DevelopersIndex as default };

//# sourceMappingURL=developers-DV-7v-pq.js.map