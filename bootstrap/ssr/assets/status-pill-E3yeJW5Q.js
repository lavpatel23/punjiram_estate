import { n as cn } from "./utils-DDbszgiv.js";
import { jsx } from "react/jsx-runtime";
//#region resources/js/components/shared/status-pill.tsx
var TONES = {
	published: "bg-emerald-50 text-emerald-800 ring-emerald-200",
	approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
	verified: "bg-emerald-50 text-emerald-800 ring-emerald-200",
	succeeded: "bg-emerald-50 text-emerald-800 ring-emerald-200",
	completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
	draft: "bg-slate-100 text-slate-700 ring-slate-200",
	pending: "bg-slate-100 text-slate-700 ring-slate-200",
	pending_review: "bg-amber-50 text-amber-800 ring-amber-200",
	open: "bg-sky-50 text-sky-800 ring-sky-200",
	in_progress: "bg-sky-50 text-sky-800 ring-sky-200",
	running: "bg-sky-50 text-sky-800 ring-sky-200",
	queued: "bg-sky-50 text-sky-800 ring-sky-200",
	ongoing: "bg-sky-50 text-sky-800 ring-sky-200",
	in_review: "bg-amber-50 text-amber-800 ring-amber-200",
	needs_info: "bg-amber-50 text-amber-800 ring-amber-200",
	partially_verified: "bg-amber-50 text-amber-800 ring-amber-200",
	partial: "bg-amber-50 text-amber-800 ring-amber-200",
	extended: "bg-amber-50 text-amber-800 ring-amber-200",
	upcoming: "bg-violet-50 text-violet-800 ring-violet-200",
	rejected: "bg-red-50 text-red-800 ring-red-200",
	failed: "bg-red-50 text-red-800 ring-red-200",
	suspended: "bg-red-50 text-red-800 ring-red-200",
	unpublished: "bg-gray-100 text-gray-600 ring-gray-200",
	archived: "bg-gray-100 text-gray-600 ring-gray-200"
};
/** Workflow status (publish state, review status, run status …). Not for verification badges. */
function StatusPill({ status, className }) {
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset", TONES[status] ?? TONES.pending, className),
		children: status.replace(/_/g, " ")
	});
}
//#endregion
export { StatusPill as t };

//# sourceMappingURL=status-pill-E3yeJW5Q.js.map