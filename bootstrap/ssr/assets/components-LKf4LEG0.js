import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn, o as formatPrice } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-r0o9QNA4.js";
import { t as StatTile } from "./stat-tile-BA7cpCUi.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as DataTable } from "./data-table-D2BVrFp6.js";
import { Head } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Building2, Inbox } from "lucide-react";
//#region resources/js/components/ui/skeleton.tsx
function Skeleton({ className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("animate-pulse rounded-md bg-line", className),
		"aria-hidden": true
	});
}
//#endregion
//#region resources/js/pages/dev/components.tsx
var rows = [{
	project: "Sample Residences",
	rera: "PR/GJ/AHMEDABAD/…/RAA00000",
	status: "verified"
}, {
	project: "Sample Heights",
	rera: "PR/GJ/AHMEDABAD/…/RAA00001",
	status: "under_review"
}];
var columns = [
	{
		header: "Project",
		accessorKey: "project"
	},
	{
		header: "RERA number",
		accessorKey: "rera"
	},
	{
		header: "Status",
		accessorKey: "status",
		cell: ({ getValue }) => /* @__PURE__ */ jsx(VerificationBadge, { status: getValue() })
	}
];
function Section({ title, description, children }) {
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: title }), description && /* @__PURE__ */ jsx(CardDescription, { children: description })] }), /* @__PURE__ */ jsx(CardContent, { children })] });
}
function Components({ statuses }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-[1100px] space-y-6 px-4 py-10",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Component gallery" }),
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "text-3xl font-bold",
				children: "Component gallery"
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-ink-400",
				children: "Local only. Every shared component in its states (DESIGN.md §5)."
			})] }),
			/* @__PURE__ */ jsxs(Section, {
				title: "Verification badges",
				description: "Click a badge with a source to see the source popover.",
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					children: statuses.map((s) => /* @__PURE__ */ jsx(VerificationBadge, { status: s }, s))
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(VerificationBadge, {
						status: "verified",
						size: "md",
						source: {
							name: "GujRERA portal",
							url: "https://gujrera.gujarat.gov.in/",
							checkedAt: "2026-10-01",
							verifiedByRole: "Data / RERA reviewer"
						}
					}), /* @__PURE__ */ jsx(VerificationBadge, {
						status: "developer_provided",
						size: "md",
						source: {
							name: "Developer submission",
							checkedAt: "2026-09-20"
						}
					})]
				})]
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Buttons",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ jsx(Button, { children: "Primary" }),
						/* @__PURE__ */ jsx(Button, {
							variant: "secondary",
							children: "Secondary"
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "accent",
							children: "Accent"
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "ghost",
							children: "Ghost"
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "link",
							children: "Link"
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "danger",
							children: "Danger"
						}),
						/* @__PURE__ */ jsx(Button, {
							disabled: true,
							children: "Disabled"
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Form fields",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ jsx(Field, {
						id: "g-name",
						label: "Name",
						hint: "Helper text",
						children: /* @__PURE__ */ jsx(Input, {
							id: "g-name",
							placeholder: "Type here"
						})
					}), /* @__PURE__ */ jsx(Field, {
						id: "g-err",
						label: "With error",
						error: "This field is required.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "g-err",
							"aria-invalid": true
						})
					})]
				})
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Stat tiles",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid gap-4 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ jsx(StatTile, {
							label: "Total projects",
							value: 12,
							icon: Building2
						}),
						/* @__PURE__ */ jsx(StatTile, {
							label: "Starting price",
							value: formatPrice(125e5),
							hint: "₹ in Indian units"
						}),
						/* @__PURE__ */ jsx(StatTile, {
							label: "Leads (7d)",
							value: 4,
							icon: Inbox
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Data table",
				children: /* @__PURE__ */ jsx(DataTable, {
					columns,
					data: rows
				})
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Dialog",
				children: /* @__PURE__ */ jsxs(Dialog, { children: [/* @__PURE__ */ jsx(DialogTrigger, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						children: "Open dialog"
					})
				}), /* @__PURE__ */ jsx(DialogContent, {
					title: "Send an enquiry",
					description: "Bottom sheet on mobile, centred dialog on desktop.",
					children: /* @__PURE__ */ jsx("p", {
						className: "text-sm",
						children: "Dialog body."
					})
				})] })
			}),
			/* @__PURE__ */ jsx(Section, {
				title: "Empty state and skeleton",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ jsx(EmptyState, {
						icon: Inbox,
						title: "No enquiries yet",
						description: "Leads will appear here."
					}), /* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" }),
							/* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-2/3" }),
							/* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-1/2" })
						]
					})]
				})
			})
		]
	});
}
//#endregion
export { Components as default };

//# sourceMappingURL=components-LKf4LEG0.js.map