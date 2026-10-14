import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/public/track-record.tsx
/**
* Factual delivery summary — counts, never a score or colour judgement on the developer.
* On time = completed by the ORIGINAL RERA completion date.
*/
function TrackRecordLine({ stats }) {
	if (!stats || stats.total === 0) return /* @__PURE__ */ jsx("span", {
		className: "text-ink-400",
		children: "Track record building up"
	});
	const measured = stats.onTime + stats.late;
	return /* @__PURE__ */ jsxs("span", { children: [
		stats.total,
		" project",
		stats.total === 1 ? "" : "s",
		" · ",
		stats.completed,
		" completed",
		measured > 0 && ` · ${stats.onTime} of ${measured} on time`
	] });
}
//#endregion
export { TrackRecordLine as t };

//# sourceMappingURL=track-record-BnYGlDXn.js.map