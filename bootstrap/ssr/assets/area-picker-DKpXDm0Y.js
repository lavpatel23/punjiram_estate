import { n as cn } from "./utils-Dwg57jGR.js";
import { router } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Building2, Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
//#region resources/js/components/public/area-picker.tsx
/**
* The search box behind "Area, project or builder": a listbox we style, not the browser's
* `datalist`, so it can group what it finds, show how many projects an area has, send the visitor
* straight to a project or builder page, and be driven from the keyboard.
*/
function AreaPicker({ areas, value, onSelect, onFreeText, freeText = "", allowFreeText = false, projects = [], developers = [], onQuery, cityName, placeholder, label, inputId, className }) {
	const chosen = areas.find((a) => a.slug === value) ?? null;
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const box = useRef(null);
	const input = useRef(null);
	const listId = useId();
	const shown = open ? query : chosen?.name ?? (allowFreeText ? freeText : "");
	const typed = query.trim();
	const matchedAreas = useMemo(() => {
		const needle = typed.toLowerCase();
		return (needle ? areas.filter((a) => a.name.toLowerCase().includes(needle)) : areas).slice(0, 60);
	}, [areas, typed]);
	const exact = matchedAreas.some((a) => a.name.toLowerCase() === typed.toLowerCase());
	const rows = [
		...allowFreeText && typed !== "" && !exact ? [{
			kind: "free",
			label: typed
		}] : [],
		...matchedAreas.map((area) => ({
			kind: "area",
			area
		})),
		...projects.map((item) => ({
			kind: "link",
			group: "project",
			item
		})),
		...developers.map((item) => ({
			kind: "link",
			group: "developer",
			item
		}))
	];
	useEffect(() => {
		if (!open) return;
		const close = (e) => !box.current?.contains(e.target) && setOpen(false);
		document.addEventListener("mousedown", close);
		return () => document.removeEventListener("mousedown", close);
	}, [open]);
	const start = () => {
		setQuery("");
		setActive(0);
		setOpen(true);
	};
	const choose = (row) => {
		if (row.kind === "link") {
			router.visit(row.item.href);
			return;
		}
		onSelect(row.kind === "area" ? row.area : null);
		onFreeText?.(row.kind === "area" ? "" : typed);
		setOpen(false);
		setQuery("");
	};
	const keys = (e) => {
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			if (!open) return start();
			setActive((i) => rows.length === 0 ? 0 : (i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
		} else if (e.key === "Enter" && open) {
			e.preventDefault();
			if (rows[active]) choose(rows[active]);
		} else if (e.key === "Escape") setOpen(false);
	};
	const index = (row) => rows.indexOf(row);
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		className: cn("relative min-w-0", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("flex min-w-0 items-center gap-2.5 rounded-[22px] border border-ink-900/[0.07] bg-surface px-4 py-2.5 transition-colors", open ? "border-brand-500" : "focus-within:border-brand-500"),
			children: [
				/* @__PURE__ */ jsx(Search, {
					className: "size-[18px] shrink-0 text-brand-700",
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "flex min-w-0 flex-1 flex-col",
					children: [label && /* @__PURE__ */ jsx("label", {
						htmlFor: inputId,
						className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
						children: label
					}), /* @__PURE__ */ jsx("input", {
						id: inputId,
						ref: input,
						role: "combobox",
						"aria-expanded": open,
						"aria-controls": listId,
						"aria-autocomplete": "list",
						autoComplete: "off",
						value: shown,
						placeholder: placeholder ?? (cityName ? `Any area in ${cityName}` : "Any area"),
						onFocus: start,
						onChange: (e) => {
							setQuery(e.target.value);
							setActive(0);
							setOpen(true);
							onQuery?.(e.target.value);
							if (allowFreeText) onFreeText?.(e.target.value);
						},
						onKeyDown: keys,
						className: "min-w-0 bg-transparent py-0.5 text-[17px] text-ink-900 outline-none placeholder:text-ink-400"
					})]
				}),
				chosen || allowFreeText && freeText ? /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": "Clear",
					onClick: () => {
						onSelect(null);
						onFreeText?.("");
						onQuery?.("");
						setQuery("");
						input.current?.focus();
					},
					className: "grid size-7 shrink-0 place-items-center rounded-full text-ink-400 transition-colors hover:bg-ink-900/[0.06] hover:text-ink-900",
					children: /* @__PURE__ */ jsx(X, { className: "size-4" })
				}) : /* @__PURE__ */ jsx(ChevronDown, {
					className: cn("size-4 shrink-0 text-ink-400 transition-transform duration-300", open && "rotate-180"),
					"aria-hidden": true
				})
			]
		}), open && /* @__PURE__ */ jsxs("ul", {
			id: listId,
			role: "listbox",
			"aria-label": "Suggestions",
			className: "absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-80 animate-rise overflow-y-auto overscroll-contain rounded-[22px] border border-ink-900/[0.07] bg-surface p-1.5 shadow-[var(--shadow-float)] [animation-duration:.25s]",
			children: [
				rows.length === 0 && /* @__PURE__ */ jsxs("li", {
					className: "px-3 py-4 text-sm text-ink-400",
					children: [
						"Nothing matches “",
						typed,
						"”."
					]
				}),
				rows.map((row, i) => {
					if (row.kind !== "free") return null;
					return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Option, {
						active: active === i,
						onHover: () => setActive(i),
						onPick: () => choose(row),
						icon: /* @__PURE__ */ jsx(Search, {
							className: "size-4 text-brand-700",
							"aria-hidden": true
						}),
						title: `Search for “${row.label}”`,
						hint: "all matches"
					}) }, "free");
				}),
				/* @__PURE__ */ jsx(Group, {
					title: cityName ? `Areas in ${cityName}` : "Areas",
					show: matchedAreas.length > 0,
					children: matchedAreas.map((area) => {
						const i = index(rows.find((r) => r.kind === "area" && r.area.slug === area.slug));
						return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Option, {
							active: active === i,
							selected: area.slug === value,
							onHover: () => setActive(i),
							onPick: () => choose({
								kind: "area",
								area
							}),
							icon: /* @__PURE__ */ jsx(MapPin, {
								className: "size-4 text-ink-400",
								"aria-hidden": true
							}),
							title: area.name,
							hint: area.count === void 0 ? void 0 : area.count === 1 ? "1 project" : `${area.count} projects`
						}) }, area.slug);
					})
				}),
				/* @__PURE__ */ jsx(Group, {
					title: "Projects",
					show: projects.length > 0,
					children: projects.map((item) => {
						const row = rows.find((r) => r.kind === "link" && r.group === "project" && r.item === item);
						const i = index(row);
						return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Option, {
							active: active === i,
							onHover: () => setActive(i),
							onPick: () => choose(row),
							icon: /* @__PURE__ */ jsx(Building2, {
								className: "size-4 text-ink-400",
								"aria-hidden": true
							}),
							title: item.label,
							hint: item.hint ?? void 0
						}) }, item.href);
					})
				}),
				/* @__PURE__ */ jsx(Group, {
					title: "Builders",
					show: developers.length > 0,
					children: developers.map((item) => {
						const row = rows.find((r) => r.kind === "link" && r.group === "developer" && r.item === item);
						const i = index(row);
						return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Option, {
							active: active === i,
							onHover: () => setActive(i),
							onPick: () => choose(row),
							icon: /* @__PURE__ */ jsx(Building2, {
								className: "size-4 text-ink-400",
								"aria-hidden": true
							}),
							title: item.label,
							hint: item.hint ?? void 0
						}) }, item.href);
					})
				})
			]
		})]
	});
}
function Group({ title, show, children }) {
	if (!show) return null;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("li", {
		className: "px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-ink-400",
		"aria-hidden": true,
		children: title
	}), children] });
}
function Option({ active, selected, onHover, onPick, icon, title, hint }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		role: "option",
		"aria-selected": !!selected,
		onMouseEnter: onHover,
		onClick: onPick,
		className: cn("flex min-h-11 w-full items-center gap-2.5 rounded-[14px] px-3 text-left text-[15px] transition-colors", active ? "bg-brand-50 text-ink-900" : "text-ink-600"),
		children: [
			icon,
			/* @__PURE__ */ jsx("span", {
				className: "min-w-0 flex-1 truncate font-medium text-ink-900",
				children: title
			}),
			hint && /* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-xs text-ink-400",
				children: hint
			}),
			selected && /* @__PURE__ */ jsx(Check, {
				className: "size-4 shrink-0 text-brand-700",
				"aria-hidden": true
			})
		]
	});
}
//#endregion
export { AreaPicker as t };

//# sourceMappingURL=area-picker-DKpXDm0Y.js.map