import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/admin/facts.tsx
function Facts({ facts, columns = 2 }) {
	return /* @__PURE__ */ jsx("dl", {
		className: columns === 2 ? "grid gap-x-6 gap-y-3 sm:grid-cols-2" : "grid gap-y-3",
		children: facts.map((f) => /* @__PURE__ */ jsxs("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ jsx("dt", {
				className: "text-xs uppercase tracking-wide text-ink-400",
				children: f.label
			}), /* @__PURE__ */ jsx("dd", {
				className: "break-words text-sm text-ink-900",
				children: f.value ?? "—"
			})]
		}, f.label))
	});
}
//#endregion
export { Facts as t };

//# sourceMappingURL=facts-dPRUNYtB.js.map