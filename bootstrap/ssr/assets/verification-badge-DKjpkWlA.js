import { n as cn, r as formatDate } from "./utils-DDbszgiv.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BTGAWafK.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { CircleHelp, Clock, ExternalLink, Landmark, Link2, MessageSquare, ShieldCheck, UserRound } from "lucide-react";
//#region resources/js/components/shared/verification-badge.tsx
/** One entry per verification_status — icon + label + colour, never colour alone (DESIGN §5.2). */
var BADGES = {
	verified: {
		label: "Verified",
		icon: ShieldCheck,
		className: "bg-emerald-50 text-emerald-800 ring-emerald-200"
	},
	source_available: {
		label: "Source available",
		icon: Link2,
		className: "bg-sky-50 text-sky-800 ring-sky-200"
	},
	developer_provided: {
		label: "Developer provided",
		icon: UserRound,
		className: "bg-violet-50 text-violet-800 ring-violet-200"
	},
	under_review: {
		label: "Under review",
		icon: Clock,
		className: "bg-amber-50 text-amber-800 ring-amber-200"
	},
	public_record: {
		label: "Public record",
		icon: Landmark,
		className: "bg-slate-100 text-slate-700 ring-slate-200"
	},
	disputed: {
		label: "Developer response on file",
		icon: MessageSquare,
		className: "bg-orange-50 text-orange-800 ring-orange-200"
	},
	unverified: {
		label: "Not verified",
		icon: CircleHelp,
		className: "bg-gray-100 text-gray-600 ring-gray-200"
	},
	rejected: {
		label: "Not verified",
		icon: CircleHelp,
		className: "bg-gray-100 text-gray-600 ring-gray-200"
	}
};
function VerificationBadge({ status, source, size = "sm", className }) {
	const badge = BADGES[status];
	const Icon = badge.icon;
	const pill = /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset", size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm", badge.className, className),
		children: [/* @__PURE__ */ jsx(Icon, {
			className: size === "sm" ? "size-3.5" : "size-4",
			"aria-hidden": true
		}), badge.label]
	});
	if (!source) return pill;
	return /* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
		className: "cursor-pointer rounded-full",
		"aria-label": `${badge.label} — show source`,
		children: pill
	}), /* @__PURE__ */ jsx(PopoverContent, { children: /* @__PURE__ */ jsx(SourceDetails, {
		status,
		source
	}) })] });
}
function SourceDetails({ status, source }) {
	return /* @__PURE__ */ jsxs("dl", {
		className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5",
		children: [
			/* @__PURE__ */ jsx("dt", {
				className: "text-ink-400",
				children: "Status"
			}),
			/* @__PURE__ */ jsx("dd", {
				className: "font-medium text-ink-900",
				children: BADGES[status].label
			}),
			/* @__PURE__ */ jsx("dt", {
				className: "text-ink-400",
				children: "Source"
			}),
			/* @__PURE__ */ jsx("dd", {
				className: "text-ink-900",
				children: source.url ? /* @__PURE__ */ jsxs("a", {
					href: source.url,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "inline-flex items-center gap-1 text-brand-500 hover:underline",
					children: [source.name, /* @__PURE__ */ jsx(ExternalLink, {
						className: "size-3",
						"aria-hidden": true
					})]
				}) : source.name
			}),
			/* @__PURE__ */ jsx("dt", {
				className: "text-ink-400",
				children: "Last checked"
			}),
			/* @__PURE__ */ jsx("dd", {
				className: "text-ink-900",
				children: formatDate(source.checkedAt)
			}),
			source.verifiedByRole && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("dt", {
				className: "text-ink-400",
				children: "Checked by"
			}), /* @__PURE__ */ jsx("dd", {
				className: "text-ink-900",
				children: source.verifiedByRole
			})] })
		]
	});
}
//#endregion
export { VerificationBadge as n, BADGES as t };

//# sourceMappingURL=verification-badge-DKjpkWlA.js.map