import { t as Button } from "./button-DchFuW0U.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Link2, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
//#region resources/js/components/admin/link-picker.tsx
/**
* Attach a record to a brand, legal entity, project or person. The lists are far too long
* to ship to the browser, so matches are fetched with a partial reload of the `targets` prop.
*/
function LinkPicker({ types, targets, onAttach, extra, processing }) {
	const [type, setType] = useState(types[0]?.value ?? "");
	const [q, setQ] = useState("");
	useEffect(() => {
		if (q.trim() === "") return;
		const timer = setTimeout(() => router.reload({
			only: ["targets"],
			data: {
				target_type: type,
				target_q: q
			}
		}), 300);
		return () => clearTimeout(timer);
	}, [type, q]);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-2 sm:flex-row",
			children: [
				/* @__PURE__ */ jsx(Select, {
					className: "sm:w-48",
					value: type,
					onChange: (e) => setType(e.target.value),
					"aria-label": "What to link to",
					children: types.map((t) => /* @__PURE__ */ jsx("option", {
						value: t.value,
						children: t.label
					}, t.value))
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "relative flex-1",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: "Search"
						}),
						/* @__PURE__ */ jsx(Search, {
							className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400",
							"aria-hidden": true
						}),
						/* @__PURE__ */ jsx(Input, {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Type a name to search",
							className: "pl-9"
						})
					]
				}),
				extra
			]
		}), q.trim() !== "" && /* @__PURE__ */ jsx("div", {
			className: "max-h-56 overflow-y-auto rounded-[var(--radius-field)] border border-line",
			children: targets.filter((t) => t.type === type).length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "p-3 text-sm text-ink-400",
				children: "No match."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-line",
				children: targets.filter((t) => t.type === type).map((t) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2 p-2",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "min-w-0 flex-1 truncate text-sm text-ink-900",
						children: [t.label, t.hint && /* @__PURE__ */ jsxs("span", {
							className: "text-ink-400",
							children: [" · ", t.hint]
						})]
					}), /* @__PURE__ */ jsxs(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						disabled: processing,
						onClick: () => onAttach(t),
						children: [/* @__PURE__ */ jsx(Link2, {}), " Link"]
					})]
				}, `${t.type}-${t.id}`))
			})
		})]
	});
}
/** The links already attached, with a remove button. */
function LinkList({ links, typeLabels, onRemove }) {
	if (links.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-ink-400",
		children: "Not linked to anything yet."
	});
	return /* @__PURE__ */ jsx("ul", {
		className: "flex flex-wrap gap-2",
		children: links.map((l) => /* @__PURE__ */ jsxs("li", {
			className: "flex items-center gap-1.5 rounded-full border border-line bg-canvas py-1 pl-3 pr-1 text-sm",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "text-ink-900",
					children: l.label
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "text-xs text-ink-400",
					children: [typeLabels[l.type] ?? l.type, l.relevance === "mentioned" && " · mentioned"]
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": `Remove ${l.label}`,
					className: "grid size-7 place-items-center rounded-full text-ink-400 hover:bg-surface hover:text-ink-900",
					onClick: () => onRemove(l.id),
					children: /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" })
				})
			]
		}, l.id))
	});
}
//#endregion
export { LinkPicker as n, LinkList as t };

//# sourceMappingURL=link-picker-BAceXrns.js.map