import { t as Input } from "./input-DJE0FIpq.js";
import { router } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/components/admin/filter-bar.tsx
function FilterBar({ value = "", placeholder = "Search…", params = {}, children }) {
	const [q, setQ] = useState(value);
	const first = useRef(true);
	useEffect(() => {
		if (first.current) {
			first.current = false;
			return;
		}
		const timer = setTimeout(() => {
			router.get(window.location.pathname, {
				...params,
				q: q || void 0
			}, {
				preserveState: true,
				preserveScroll: true,
				replace: true
			});
		}, 350);
		return () => clearTimeout(timer);
	}, [q]);
	return /* @__PURE__ */ jsxs("div", {
		className: "mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center",
		children: [/* @__PURE__ */ jsxs("label", {
			className: "relative w-full sm:max-w-xs",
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
					placeholder,
					className: "pl-9"
				})
			]
		}), children]
	});
}
/** Applies one filter (e.g. ?state=published) and keeps the others. */
function applyFilter(params, key, value) {
	applyFilters(params, { [key]: value });
}
/** Applies several filters at once — e.g. picking a city also clears its locality. */
function applyFilters(params, changes) {
	const next = {
		...params,
		page: void 0
	};
	for (const [key, value] of Object.entries(changes)) next[key] = value || void 0;
	router.get(window.location.pathname, next, {
		preserveState: true,
		preserveScroll: true,
		replace: true
	});
}
//#endregion
export { applyFilter as n, applyFilters as r, FilterBar as t };

//# sourceMappingURL=filter-bar-Jl3xZ09H.js.map