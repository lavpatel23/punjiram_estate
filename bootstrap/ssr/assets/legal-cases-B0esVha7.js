import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head, Link, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Gavel, Plus } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/legal-cases/index.tsx
var label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
var columns = [
	{
		header: "Case",
		accessorKey: "caseNumber",
		cell: ({ row }) => /* @__PURE__ */ jsxs(Link, {
			href: route("admin.legal-cases.show", row.original.id),
			className: "font-medium text-brand-700 hover:underline",
			children: [row.original.caseNumber, row.original.title && /* @__PURE__ */ jsx("span", {
				className: "block text-xs font-normal text-ink-400",
				children: row.original.title
			})]
		})
	},
	{
		header: "Court",
		accessorKey: "court",
		cell: ({ getValue }) => getValue() ?? "—"
	},
	{
		header: "Status",
		accessorKey: "status",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(StatusPill, { status: String(getValue()) })
	},
	{
		header: "Filed",
		accessorKey: "filedOn",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Next hearing",
		accessorKey: "nextHearingOn",
		cell: ({ getValue }) => formatDate(getValue())
	},
	{
		header: "Parties",
		accessorKey: "parties",
		cell: ({ row }) => row.original.parties === 0 ? /* @__PURE__ */ jsx("span", {
			className: "text-amber-700",
			children: "None yet"
		}) : `${row.original.parties} · ${row.original.events} entries`
	},
	{
		header: "Listing",
		accessorKey: "isPublished",
		cell: ({ row }) => /* @__PURE__ */ jsx(StatusPill, { status: row.original.isPublished ? "published" : row.original.reviewState })
	}
];
function LegalCases({ cases, filters, statuses, courts, courtTypes, developers }) {
	const [adding, setAdding] = useState(false);
	const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Court cases",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Court cases" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Court cases",
				description: "Cases on public record. A case only goes live once its parties are linked and a neutral summary is written.",
				actions: /* @__PURE__ */ jsxs(Button, {
					onClick: () => setAdding(true),
					children: [/* @__PURE__ */ jsx(Plus, {}), " Add case"]
				})
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				value: filters.q,
				params,
				placeholder: "Case number, CNR, party or court",
				children: [
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.court,
						onChange: (e) => applyFilter(params, "court", e.target.value),
						"aria-label": "Court",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All courts"
						}), courts.map((c) => /* @__PURE__ */ jsx("option", {
							value: c.id,
							children: c.name
						}, c.id))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.status,
						onChange: (e) => applyFilter(params, "status", e.target.value),
						"aria-label": "Status",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All statuses"
						}), statuses.map((s) => /* @__PURE__ */ jsx("option", {
							value: s,
							children: label(s)
						}, s))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.developer,
						onChange: (e) => applyFilter(params, "developer", e.target.value),
						"aria-label": "Developer",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All developers"
						}), developers.map((d) => /* @__PURE__ */ jsx("option", {
							value: d.value,
							children: d.label
						}, d.value))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.state,
						onChange: (e) => applyFilter(params, "state", e.target.value),
						"aria-label": "Listing",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "All listings"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "published",
								children: "Published"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "unpublished",
								children: "Not published"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "pending",
								children: "Awaiting review"
							})
						]
					})
				]
			}),
			cases.data.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				icon: Gavel,
				title: "No court cases",
				description: "Add a case from a court record, then link the entity or project it concerns.",
				action: /* @__PURE__ */ jsx(Button, {
					onClick: () => setAdding(true),
					children: "Add case"
				})
			}) : /* @__PURE__ */ jsx(DataTable, {
				columns,
				data: cases.data,
				empty: "No cases match these filters."
			}),
			/* @__PURE__ */ jsx(Pagination, { page: cases }),
			/* @__PURE__ */ jsx(CaseDialog, {
				open: adding,
				courts,
				courtTypes,
				statuses,
				onClose: () => setAdding(false)
			})
		]
	});
}
function CaseDialog({ open, courts, courtTypes, statuses, onClose }) {
	const [addingCourt, setAddingCourt] = useState(false);
	const form = useForm({
		court_id: courts[0]?.id ?? 0,
		case_number: "",
		cnr_number: "",
		case_type: "",
		title: "",
		filed_on: "",
		status: "pending",
		disposed_on: "",
		next_hearing_on: "",
		nature_summary: "",
		source_url: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.legal-cases.store"), { onSuccess: onClose });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Dialog, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: "Add a court case",
			description: "The details that identify the case. Parties and hearings come next.",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "lc-court",
							label: "Court",
							error: form.errors.court_id,
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ jsxs(Select, {
									id: "lc-court",
									value: form.data.court_id,
									onChange: (e) => form.setData("court_id", Number(e.target.value)),
									required: true,
									children: [courts.length === 0 && /* @__PURE__ */ jsx("option", {
										value: "",
										children: "No courts yet — add one"
									}), courts.map((c) => /* @__PURE__ */ jsx("option", {
										value: c.id,
										children: c.name
									}, c.id))]
								}), /* @__PURE__ */ jsxs(Button, {
									type: "button",
									variant: "secondary",
									onClick: () => setAddingCourt(true),
									children: [/* @__PURE__ */ jsx(Plus, {}), " Court"]
								})]
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-number",
						label: "Case number",
						error: form.errors.case_number,
						children: /* @__PURE__ */ jsx(Input, {
							id: "lc-number",
							value: form.data.case_number,
							onChange: (e) => form.setData("case_number", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-cnr",
						label: "CNR number",
						error: form.errors.cnr_number,
						hint: "eCourts CNR, if the case has one.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "lc-cnr",
							value: form.data.cnr_number,
							onChange: (e) => form.setData("cnr_number", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-type",
						label: "Case type",
						error: form.errors.case_type,
						hint: "As listed, e.g. Consumer Complaint.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "lc-type",
							value: form.data.case_type,
							onChange: (e) => form.setData("case_type", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-title",
						label: "Title",
						error: form.errors.title,
						hint: "As listed by the court.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "lc-title",
							value: form.data.title,
							onChange: (e) => form.setData("title", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-filed",
						label: "Filed on",
						error: form.errors.filed_on,
						children: /* @__PURE__ */ jsx(Input, {
							id: "lc-filed",
							type: "date",
							value: form.data.filed_on,
							onChange: (e) => form.setData("filed_on", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "lc-status",
						label: "Status",
						error: form.errors.status,
						children: /* @__PURE__ */ jsx(Select, {
							id: "lc-status",
							value: form.data.status,
							onChange: (e) => form.setData("status", e.target.value),
							children: statuses.map((s) => /* @__PURE__ */ jsx("option", {
								value: s,
								children: label(s)
							}, s))
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Cancel"
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing || courts.length === 0,
							children: "Add case"
						})]
					})
				]
			})
		})
	}), /* @__PURE__ */ jsx(CourtDialog, {
		open: addingCourt,
		courtTypes,
		onClose: () => setAddingCourt(false)
	})] });
}
function CourtDialog({ open, courtTypes, onClose }) {
	const form = useForm({
		name: "",
		court_type: courtTypes[0] ?? "other"
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.courts.store"), {
			preserveScroll: true,
			onSuccess: () => {
				form.reset();
				onClose();
				router.reload({ only: ["courts"] });
			}
		});
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: "Add a court",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "court-name",
						label: "Name",
						error: form.errors.name,
						hint: "As it appears on the order, e.g. Gujarat State Consumer Commission.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "court-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "court-type",
						label: "Type",
						error: form.errors.court_type,
						children: /* @__PURE__ */ jsx(Select, {
							id: "court-type",
							value: form.data.court_type,
							onChange: (e) => form.setData("court_type", e.target.value),
							children: courtTypes.map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: label(t)
							}, t))
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Cancel"
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing,
							children: "Add court"
						})]
					})
				]
			})
		})
	});
}
//#endregion
export { CourtDialog, LegalCases as default, label };

//# sourceMappingURL=legal-cases-B0esVha7.js.map