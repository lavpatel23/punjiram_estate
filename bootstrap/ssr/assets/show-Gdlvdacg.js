import { r as formatDate } from "./utils-DDbszgiv.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-Ci2ngwZu.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { t as Textarea } from "./textarea-B1VKgqly.js";
import { t as Facts } from "./facts-dPRUNYtB.js";
import { Head, Link, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ExternalLink, Send } from "lucide-react";
//#region resources/js/pages/admin/leads/show.tsx
var label = (v) => v.replace(/_/g, " ");
function LeadShow({ lead, activity, recipients, statuses, staff }) {
	const update = useForm({
		status: lead.status,
		assigned_to: lead.assigneeId,
		note: ""
	});
	const note = useForm({
		type: "call",
		note: ""
	});
	const handover = useForm({
		email: recipients[0] ?? "",
		note: ""
	});
	const visit = useForm({ confirmed_for: "" });
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Enquiry",
		children: [
			/* @__PURE__ */ jsx(Head, { title: `Lead · ${lead.name}` }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: lead.name,
				description: /* @__PURE__ */ jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Link, {
							href: route("admin.leads.index"),
							className: "text-brand-500 hover:underline",
							children: "Enquiries"
						}),
						"· ",
						lead.type === "site_visit" ? "Site visit request" : "Enquiry",
						" · received ",
						formatDate(lead.createdAt),
						" ",
						/* @__PURE__ */ jsx(StatusPill, { status: lead.status })
					]
				})
			}),
			lead.duplicateOf && /* @__PURE__ */ jsxs("p", {
				className: "mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900",
				children: [
					"Repeat enquiry from the same phone within 24 hours —",
					" ",
					/* @__PURE__ */ jsxs(Link, {
						href: route("admin.leads.show", lead.duplicateOf),
						className: "underline",
						children: ["open the original lead #", lead.duplicateOf]
					}),
					". Nobody was notified again."
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-6 xl:grid-cols-[1fr_380px]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 space-y-6",
					children: [
						/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Buyer" }), /* @__PURE__ */ jsxs(CardDescription, { children: [
							"Consent given ",
							formatDate(lead.consent.at),
							" (text version ",
							lead.consent.version,
							"). Reference ",
							lead.reference,
							"."
						] })] }), /* @__PURE__ */ jsxs(CardContent, { children: [
							/* @__PURE__ */ jsx(Facts, { facts: [
								{
									label: "Phone",
									value: lead.phone
								},
								{
									label: "Email",
									value: lead.email
								},
								{
									label: "Preferred contact",
									value: lead.preferredContact
								},
								{
									label: "Interested in",
									value: lead.configurationInterest
								},
								{
									label: "City",
									value: lead.buyerCity
								},
								{
									label: "Account",
									value: lead.registeredUser ?? "Guest"
								},
								{
									label: "Project",
									value: lead.project?.name ?? null
								},
								{
									label: "Developer",
									value: lead.developer
								},
								{
									label: "Source",
									value: Object.entries(lead.source).map(([k, v]) => `${label(k)}: ${v}`).join(" · ") || null
								},
								{
									label: "Sent to developer",
									value: lead.deliveredAt ? formatDate(lead.deliveredAt) : "Not yet"
								}
							] }),
							lead.message && /* @__PURE__ */ jsx("p", {
								className: "mt-4 whitespace-pre-line rounded-md bg-canvas p-3 text-sm",
								children: lead.message
							}),
							lead.project && /* @__PURE__ */ jsxs("a", {
								href: route("projects.show", lead.project.slug),
								target: "_blank",
								rel: "noopener noreferrer",
								className: "mt-3 inline-flex items-center gap-1 text-sm text-brand-500 hover:underline",
								children: ["View project ", /* @__PURE__ */ jsx(ExternalLink, { className: "size-3" })]
							})
						] })] }),
						lead.visit && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsxs(CardTitle, {
							className: "flex items-center gap-2",
							children: ["Site visit ", /* @__PURE__ */ jsx(StatusPill, { status: lead.visit.status === "confirmed" ? "approved" : lead.visit.status })]
						}), /* @__PURE__ */ jsxs(CardDescription, { children: [
							"Requested ",
							formatDate(lead.visit.date),
							", ",
							lead.visit.slot,
							", ",
							lead.visit.visitors,
							" visitor",
							lead.visit.visitors === 1 ? "" : "s",
							lead.visit.confirmedFor && ` · confirmed for ${new Date(lead.visit.confirmedFor).toLocaleString("en-IN", {
								dateStyle: "medium",
								timeStyle: "short"
							})}`
						] })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
							onSubmit: (e) => {
								e.preventDefault();
								visit.post(route("admin.leads.confirm-visit", lead.id), { preserveScroll: true });
							},
							className: "flex flex-col gap-2 sm:flex-row sm:items-end",
							children: [/* @__PURE__ */ jsx(Field, {
								id: "confirmed_for",
								label: "Confirmed date & time",
								error: visit.errors.confirmed_for,
								children: /* @__PURE__ */ jsx(Input, {
									id: "confirmed_for",
									type: "datetime-local",
									value: visit.data.confirmed_for,
									onChange: (e) => visit.setData("confirmed_for", e.target.value)
								})
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								variant: "secondary",
								disabled: visit.processing || !visit.data.confirmed_for,
								children: "Confirm visit"
							})]
						}) })] }),
						/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Activity" }) }), /* @__PURE__ */ jsxs(CardContent, {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxs("form", {
								onSubmit: (e) => {
									e.preventDefault();
									note.post(route("admin.leads.note", lead.id), {
										preserveScroll: true,
										onSuccess: () => note.reset("note")
									});
								},
								className: "grid gap-2 sm:grid-cols-[140px_1fr_auto]",
								children: [
									/* @__PURE__ */ jsxs(Select, {
										value: note.data.type,
										onChange: (e) => note.setData("type", e.target.value),
										"aria-label": "Activity type",
										children: [
											/* @__PURE__ */ jsx("option", {
												value: "call",
												children: "Call"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "whatsapp",
												children: "WhatsApp"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "email",
												children: "Email"
											}),
											/* @__PURE__ */ jsx("option", {
												value: "note",
												children: "Note"
											})
										]
									}),
									/* @__PURE__ */ jsx(Input, {
										placeholder: "What happened?",
										value: note.data.note,
										onChange: (e) => note.setData("note", e.target.value),
										"aria-label": "Activity note"
									}),
									/* @__PURE__ */ jsx(Button, {
										type: "submit",
										variant: "secondary",
										disabled: note.processing || !note.data.note.trim(),
										children: "Log"
									})
								]
							}), /* @__PURE__ */ jsx("ol", {
								className: "space-y-3 text-sm",
								children: activity.map((a) => /* @__PURE__ */ jsxs("li", {
									className: "border-l-2 border-line pl-3",
									children: [
										/* @__PURE__ */ jsxs("p", {
											className: "text-ink-900",
											children: [
												/* @__PURE__ */ jsx("span", {
													className: "font-medium",
													children: a.actor
												}),
												" · ",
												label(a.type),
												a.from && a.to && a.from !== a.to && ` · ${label(a.from)} → ${label(a.to)}`
											]
										}),
										a.note && /* @__PURE__ */ jsx("p", {
											className: "text-ink-600",
											children: a.note
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-ink-400",
											children: formatDate(a.at)
										})
									]
								}, a.id))
							})]
						})] })
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Status" }) }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
						onSubmit: (e) => {
							e.preventDefault();
							update.put(route("admin.leads.update", lead.id), {
								preserveScroll: true,
								onSuccess: () => update.reset("note")
							});
						},
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsx(Field, {
								id: "status",
								label: "Status",
								error: update.errors.status,
								children: /* @__PURE__ */ jsx(Select, {
									id: "status",
									value: update.data.status,
									onChange: (e) => update.setData("status", e.target.value),
									children: statuses.map((s) => /* @__PURE__ */ jsx("option", {
										value: s,
										children: label(s)
									}, s))
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								id: "assigned_to",
								label: "Assigned to",
								children: /* @__PURE__ */ jsxs(Select, {
									id: "assigned_to",
									value: update.data.assigned_to ?? "",
									onChange: (e) => update.setData("assigned_to", e.target.value ? Number(e.target.value) : null),
									children: [/* @__PURE__ */ jsx("option", {
										value: "",
										children: "Unassigned"
									}), staff.map((s) => /* @__PURE__ */ jsx("option", {
										value: s.id,
										children: s.name
									}, s.id))]
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								id: "update-note",
								label: "Note",
								error: update.errors.note,
								hint: "Required when closing as lost, invalid or spam.",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "update-note",
									className: "min-h-16",
									value: update.data.note,
									onChange: (e) => update.setData("note", e.target.value)
								})
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: update.processing || !update.isDirty,
								children: "Save"
							})
						]
					}) })] }), /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Hand over to developer" }), /* @__PURE__ */ jsx(CardDescription, { children: "Sends the buyer's details to the developer's contact. The buyer agreed to this on the form." })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
						onSubmit: (e) => {
							e.preventDefault();
							handover.post(route("admin.leads.handover", lead.id), { preserveScroll: true });
						},
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsxs(Field, {
								id: "handover-email",
								label: "Developer contact email",
								error: handover.errors.email,
								hint: recipients.length ? void 0 : "No contact on file — enter the developer’s sales email.",
								children: [/* @__PURE__ */ jsx(Input, {
									id: "handover-email",
									type: "email",
									list: "lead-recipients",
									value: handover.data.email,
									onChange: (e) => handover.setData("email", e.target.value)
								}), /* @__PURE__ */ jsx("datalist", {
									id: "lead-recipients",
									children: recipients.map((r) => /* @__PURE__ */ jsx("option", { value: r }, r))
								})]
							}),
							/* @__PURE__ */ jsx(Field, {
								id: "handover-note",
								label: "Note to developer (optional)",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "handover-note",
									className: "min-h-16",
									value: handover.data.note,
									onChange: (e) => handover.setData("note", e.target.value)
								})
							}),
							/* @__PURE__ */ jsxs(Button, {
								type: "submit",
								disabled: handover.processing || !handover.data.email || !!lead.duplicateOf,
								children: [
									/* @__PURE__ */ jsx(Send, {}),
									" ",
									lead.deliveredAt ? "Send again" : "Send to developer"
								]
							})
						]
					}) })] })]
				})]
			})
		]
	});
}
//#endregion
export { LeadShow as default };

//# sourceMappingURL=show-Gdlvdacg.js.map