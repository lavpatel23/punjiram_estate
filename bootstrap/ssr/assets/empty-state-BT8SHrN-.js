import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/shared/empty-state.tsx
function EmptyState({ icon: Icon, title, description, action }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col items-center justify-center gap-4 rounded-[28px] border border-ink-900/[0.07] bg-surface px-6 py-16 text-center",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "rounded-full bg-brand-50 p-3 text-brand-700",
				children: /* @__PURE__ */ jsx(Icon, {
					className: "size-6",
					"aria-hidden": true
				})
			}),
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "font-display text-xl font-semibold tracking-tight text-ink-900",
				children: title
			}), description && /* @__PURE__ */ jsx("p", {
				className: "mt-1 max-w-sm text-sm text-ink-600",
				children: description
			})] }),
			action
		]
	});
}
//#endregion
export { EmptyState as t };

//# sourceMappingURL=empty-state-BT8SHrN-.js.map