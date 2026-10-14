import { n as cn } from "./utils-DDbszgiv.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
//#region resources/js/components/shared/data-table.tsx
/**
* Presentational table for admin lists. Pagination, sorting and filtering are done
* server-side (Laravel paginator) — this component only renders the current page.
*/
function DataTable({ columns, data, empty = "Nothing here yet.", className }) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel()
	});
	return /* @__PURE__ */ jsx("div", {
		className: cn("overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface", className),
		children: /* @__PURE__ */ jsxs("table", {
			className: "w-full text-left text-sm",
			children: [/* @__PURE__ */ jsx("thead", {
				className: "border-b border-line bg-canvas text-xs uppercase tracking-wide text-ink-400",
				children: table.getHeaderGroups().map((group) => /* @__PURE__ */ jsx("tr", { children: group.headers.map((header) => /* @__PURE__ */ jsx("th", {
					scope: "col",
					className: "px-4 py-3 font-semibold",
					children: header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())
				}, header.id)) }, group.id))
			}), /* @__PURE__ */ jsx("tbody", {
				className: "divide-y divide-line",
				children: table.getRowModel().rows.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
					colSpan: columns.length,
					className: "px-4 py-10 text-center text-ink-400",
					children: empty
				}) }) : table.getRowModel().rows.map((row) => /* @__PURE__ */ jsx("tr", {
					className: "hover:bg-canvas/60",
					children: row.getVisibleCells().map((cell) => /* @__PURE__ */ jsx("td", {
						className: "px-4 py-3 text-ink-900",
						children: flexRender(cell.column.columnDef.cell, cell.getContext())
					}, cell.id))
				}, row.id))
			})]
		})
	});
}
//#endregion
export { DataTable as t };

//# sourceMappingURL=data-table-BcdY7BGW.js.map