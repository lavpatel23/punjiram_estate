import { i as formatDateTime } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter, r as applyFilters, t as FilterBar } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { Head } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment as Fragment$1, useState } from "react";
//#region resources/js/pages/admin/audit/index.tsx
var show = (v) => v === null || v === void 0 ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);
function Audit({ logs, filters, actions, types, actors }) {
	const [open, setOpen] = useState(null);
	const params = {
		action: filters.action || void 0,
		type: filters.type || void 0,
		id: filters.id ?? void 0,
		actor: filters.actor ?? void 0,
		q: filters.q || void 0
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Audit log",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Audit log" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Audit log",
				description: "Every create, update, publish, verify and review decision, with before and after values. Secrets are never logged."
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				value: filters.q,
				params,
				placeholder: "Search what changed",
				children: [
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.actor ?? "",
						onChange: (e) => applyFilter(params, "actor", e.target.value),
						"aria-label": "Who",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "Everyone"
						}), actors.map((a) => /* @__PURE__ */ jsx("option", {
							value: a.value,
							children: a.label
						}, a.value))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.action,
						onChange: (e) => applyFilter(params, "action", e.target.value),
						"aria-label": "Action",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All actions"
						}), actions.map((a) => /* @__PURE__ */ jsx("option", {
							value: a,
							children: a.replace(/_/g, " ")
						}, a))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.type,
						onChange: (e) => applyFilter(params, "type", e.target.value),
						"aria-label": "Record type",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All records"
						}), types.map((t) => /* @__PURE__ */ jsx("option", {
							value: t,
							children: t.replace(/_/g, " ")
						}, t))]
					}),
					filters.id !== null && /* @__PURE__ */ jsxs("span", {
						className: "inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-900/[0.07] bg-surface px-4 text-sm",
						children: [
							"Record #",
							filters.id,
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => applyFilter(params, "id", ""),
								className: "font-semibold text-brand-700",
								children: "clear"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsx(Card, {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "border-b border-line bg-canvas text-xs uppercase tracking-wide text-ink-400",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "When"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Who"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Action"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Record"
							}),
							/* @__PURE__ */ jsx("th", { className: "px-4 py-3" })
						] })
					}), /* @__PURE__ */ jsx("tbody", {
						className: "divide-y divide-line",
						children: logs.data.map((l) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", {
								className: "whitespace-nowrap px-4 py-2",
								children: formatDateTime(l.at)
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-2",
								children: l.actor
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-2 capitalize",
								children: l.action.replace(/_/g, " ")
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-2",
								children: /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => applyFilters(params, {
										type: l.type,
										id: String(l.recordId)
									}),
									className: "text-left hover:text-brand-700 hover:underline",
									title: "Show only this record",
									children: [
										l.type.replace(/_/g, " "),
										" #",
										l.recordId
									]
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-2 text-right",
								children: (l.old || l.new) && /* @__PURE__ */ jsx("button", {
									className: "text-brand-500 hover:underline",
									onClick: () => setOpen(open === l.id ? null : l.id),
									"aria-expanded": open === l.id,
									children: open === l.id ? "Hide" : "Details"
								})
							})
						] }), open === l.id && /* @__PURE__ */ jsx("tr", {
							className: "bg-canvas",
							children: /* @__PURE__ */ jsx("td", {
								colSpan: 5,
								className: "px-4 py-3",
								children: /* @__PURE__ */ jsxs("table", {
									className: "w-full text-xs",
									children: [/* @__PURE__ */ jsx("thead", {
										className: "text-ink-400",
										children: /* @__PURE__ */ jsxs("tr", { children: [
											/* @__PURE__ */ jsx("th", {
												className: "py-1 pr-4 text-left",
												children: "Field"
											}),
											/* @__PURE__ */ jsx("th", {
												className: "py-1 pr-4 text-left",
												children: "Before"
											}),
											/* @__PURE__ */ jsx("th", {
												className: "py-1 text-left",
												children: "After"
											})
										] })
									}), /* @__PURE__ */ jsx("tbody", { children: Array.from(/* @__PURE__ */ new Set([...Object.keys(l.old ?? {}), ...Object.keys(l.new ?? {})])).map((k) => /* @__PURE__ */ jsxs("tr", { children: [
										/* @__PURE__ */ jsx("td", {
											className: "py-1 pr-4 font-medium",
											children: k
										}),
										/* @__PURE__ */ jsx("td", {
											className: "max-w-xs break-all py-1 pr-4 text-red-700",
											children: show(l.old?.[k])
										}),
										/* @__PURE__ */ jsx("td", {
											className: "max-w-xs break-all py-1 text-emerald-800",
											children: show(l.new?.[k])
										})
									] }, k)) })]
								})
							})
						})] }, l.id))
					})]
				})
			}),
			/* @__PURE__ */ jsx(Pagination, { page: logs })
		]
	});
}
//#endregion
export { Audit as default };

//# sourceMappingURL=audit-CeE4ZE0u.js.map