import { r as formatDate } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { CourtDialog, label } from "./legal-cases-B0esVha7.js";
import { n as LinkPicker } from "./link-picker-BAceXrns.js";
import { Head, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/legal-cases/show.tsx
function LegalCaseShow({ case: legalCase, courts, courtTypes, statuses, outcomes, partyRoles, eventTypes, targetTypes, targets }) {
	const [addingCourt, setAddingCourt] = useState(false);
	const form = useForm({
		court_id: legalCase.court_id,
		case_number: legalCase.case_number,
		cnr_number: legalCase.cnr_number ?? "",
		case_type: legalCase.case_type ?? "",
		title: legalCase.title ?? "",
		filed_on: legalCase.filed_on ?? "",
		status: legalCase.status,
		outcome: legalCase.outcome,
		disposed_on: legalCase.disposed_on ?? "",
		next_hearing_on: legalCase.next_hearing_on ?? "",
		nature_summary: legalCase.nature_summary ?? "",
		source_url: legalCase.source_url ?? ""
	});
	const save = (e) => {
		e.preventDefault();
		form.put(route("admin.legal-cases.update", legalCase.id), { preserveScroll: true });
	};
	const setState = (action) => router.post(route("admin.legal-cases.publish", legalCase.id), { action }, { preserveScroll: true });
	const remove = () => confirm(`Delete case ${legalCase.case_number}? Its parties and hearings go too.`) && router.delete(route("admin.legal-cases.destroy", legalCase.id));
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: legalCase.case_number,
		children: [
			/* @__PURE__ */ jsx(Head, { title: legalCase.case_number }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: legalCase.case_number,
				description: /* @__PURE__ */ jsxs(Fragment, { children: [legalCase.court, legalCase.title && ` · ${legalCase.title}`] }),
				actions: /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx(StatusPill, {
						status: legalCase.isPublished ? "published" : legalCase.reviewState,
						className: "self-center"
					}),
					legalCase.isPublished ? /* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => setState("unpublish"),
						children: "Unpublish"
					}) : /* @__PURE__ */ jsx(Button, {
						onClick: () => setState("publish"),
						children: "Publish"
					}),
					/* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						"aria-label": "Delete case",
						onClick: remove,
						children: /* @__PURE__ */ jsx(Trash2, {})
					})
				] })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-4 lg:grid-cols-[1.2fr_1fr]",
				children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Case" }) }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
					onSubmit: save,
					className: "grid gap-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "sm:col-span-2",
							children: /* @__PURE__ */ jsx(Field, {
								id: "lc-court",
								label: "Court",
								error: form.errors.court_id,
								children: /* @__PURE__ */ jsxs("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ jsx(Select, {
										id: "lc-court",
										value: form.data.court_id,
										onChange: (e) => form.setData("court_id", Number(e.target.value)),
										children: courts.map((c) => /* @__PURE__ */ jsx("option", {
											value: c.id,
											children: c.name
										}, c.id))
									}), /* @__PURE__ */ jsxs(Button, {
										type: "button",
										variant: "secondary",
										onClick: () => setAddingCourt(true),
										children: [/* @__PURE__ */ jsx(Plus, {}), " Court"]
									})]
								})
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-number",
							label: "Case number",
							error: form.errors.case_number,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-number",
								value: form.data.case_number,
								onChange: (e) => form.setData("case_number", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-cnr",
							label: "CNR number",
							error: form.errors.cnr_number,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-cnr",
								value: form.data.cnr_number,
								onChange: (e) => form.setData("cnr_number", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-type",
							label: "Case type",
							error: form.errors.case_type,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-type",
								value: form.data.case_type,
								onChange: (e) => form.setData("case_type", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-title",
							label: "Title",
							error: form.errors.title,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-title",
								value: form.data.title,
								onChange: (e) => form.setData("title", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-status",
							label: "Status",
							error: form.errors.status,
							children: /* @__PURE__ */ jsx(Select, {
								id: "lc-status",
								value: form.data.status,
								onChange: (e) => form.setData("status", e.target.value),
								children: statuses.map((s) => /* @__PURE__ */ jsx("option", {
									value: s,
									children: label(s)
								}, s))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-outcome",
							label: "Outcome",
							error: form.errors.outcome,
							hint: "Who the case went against. This is what the PUNJIRAM Score reads — a decided case weighs far more than one still running.",
							children: /* @__PURE__ */ jsx(Select, {
								id: "lc-outcome",
								value: form.data.outcome,
								onChange: (e) => form.setData("outcome", e.target.value),
								children: outcomes.map((o) => /* @__PURE__ */ jsx("option", {
									value: o.value,
									children: o.label
								}, o.value))
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-filed",
							label: "Filed on",
							error: form.errors.filed_on,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-filed",
								type: "date",
								value: form.data.filed_on,
								onChange: (e) => form.setData("filed_on", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-disposed",
							label: "Disposed on",
							error: form.errors.disposed_on,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-disposed",
								type: "date",
								value: form.data.disposed_on,
								onChange: (e) => form.setData("disposed_on", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "lc-next",
							label: "Next hearing",
							error: form.errors.next_hearing_on,
							children: /* @__PURE__ */ jsx(Input, {
								id: "lc-next",
								type: "date",
								value: form.data.next_hearing_on,
								onChange: (e) => form.setData("next_hearing_on", e.target.value)
							})
						}),
						/* @__PURE__ */ jsx("div", {
							className: "sm:col-span-2",
							children: /* @__PURE__ */ jsx(Field, {
								id: "lc-summary",
								label: "Neutral summary",
								error: form.errors.nature_summary,
								hint: "What the case is about, in one paragraph, without taking sides. Required before publishing.",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "lc-summary",
									value: form.data.nature_summary,
									onChange: (e) => form.setData("nature_summary", e.target.value)
								})
							})
						}),
						/* @__PURE__ */ jsx("div", {
							className: "sm:col-span-2",
							children: /* @__PURE__ */ jsx(Field, {
								id: "lc-source",
								label: "Source URL",
								error: form.errors.source_url,
								hint: "Court or registry page this came from.",
								children: /* @__PURE__ */ jsx(Input, {
									id: "lc-source",
									type: "url",
									value: form.data.source_url,
									onChange: (e) => form.setData("source_url", e.target.value)
								})
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2 sm:col-span-2",
							children: [legalCase.source_url ? /* @__PURE__ */ jsxs("a", {
								href: legalCase.source_url,
								target: "_blank",
								rel: "noreferrer",
								className: "text-sm text-brand-700 hover:underline",
								children: ["Open the source ", /* @__PURE__ */ jsx(ExternalLink, {
									className: "inline size-3",
									"aria-hidden": true
								})]
							}) : /* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: form.processing,
								children: "Save case"
							})]
						})
					]
				}) })] }), /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ jsx(Parties, {
						legalCase,
						partyRoles,
						targetTypes,
						targets
					}), /* @__PURE__ */ jsx(Events, {
						legalCase,
						eventTypes
					})]
				})]
			}),
			/* @__PURE__ */ jsx(CourtDialog, {
				open: addingCourt,
				courtTypes,
				onClose: () => setAddingCourt(false)
			})
		]
	});
}
function Parties({ legalCase, partyRoles, targetTypes, targets }) {
	const [open, setOpen] = useState(false);
	const [role, setRole] = useState(partyRoles[0] ?? "respondent");
	const [name, setName] = useState("");
	const add = (target) => router.post(route("admin.legal-cases.parties.store", legalCase.id), {
		party_role: role,
		party_name_display: target?.label ?? name,
		linkable_type: target?.type ?? "",
		linkable_id: target?.id ?? ""
	}, {
		preserveScroll: true,
		onSuccess: () => {
			setName("");
			setOpen(false);
		}
	});
	return /* @__PURE__ */ jsxs(Card, { children: [
		/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Parties" }) }),
		/* @__PURE__ */ jsxs(CardContent, {
			className: "space-y-3",
			children: [legalCase.parties.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-sm text-ink-400",
				children: "No parties yet. A case needs at least one before it can be published."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-line",
				children: legalCase.parties.map((p) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2 py-2",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsx("p", {
							className: "truncate text-sm text-ink-900",
							children: p.name
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-ink-400",
							children: [label(p.role), p.label ? ` · linked to ${p.label}` : " · not linked"]
						})]
					}), /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Remove ${p.name}`,
						onClick: () => router.delete(route("admin.legal-cases.parties.destroy", [legalCase.id, p.id]), { preserveScroll: true }),
						children: /* @__PURE__ */ jsx(Trash2, {})
					})]
				}, p.id))
			}), /* @__PURE__ */ jsxs(Button, {
				variant: "secondary",
				size: "sm",
				onClick: () => setOpen(true),
				children: [/* @__PURE__ */ jsx(Plus, {}), " Add party"]
			})]
		}),
		/* @__PURE__ */ jsx(Dialog, {
			open,
			onOpenChange: (o) => !o && setOpen(false),
			children: /* @__PURE__ */ jsx(DialogContent, {
				title: "Add a party",
				description: "Link the party to an entity, person or project where you can — that is what puts the case on their profile.",
				children: /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx(Field, {
							id: "party-role",
							label: "Role",
							children: /* @__PURE__ */ jsx(Select, {
								id: "party-role",
								value: role,
								onChange: (e) => setRole(e.target.value),
								children: partyRoles.map((r) => /* @__PURE__ */ jsx("option", {
									value: r,
									children: label(r)
								}, r))
							})
						}),
						/* @__PURE__ */ jsx(LinkPicker, {
							types: targetTypes,
							targets,
							onAttach: (t) => add(t)
						}),
						/* @__PURE__ */ jsx(Field, {
							id: "party-name",
							label: "Or record the name only",
							hint: "Use this for individuals who are not public figures, e.g. “A homebuyer”.",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ jsx(Input, {
									id: "party-name",
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "Name as listed"
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "secondary",
									disabled: name.trim() === "",
									onClick: () => add(),
									children: "Add"
								})]
							})
						})
					]
				})
			})
		})
	] });
}
function Events({ legalCase, eventTypes }) {
	const form = useForm({
		event_date: "",
		event_type: eventTypes[0] ?? "hearing",
		summary: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.legal-cases.events.store", legalCase.id), {
			preserveScroll: true,
			onSuccess: () => form.reset()
		});
	};
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "What happened" }) }), /* @__PURE__ */ jsxs(CardContent, {
		className: "space-y-3",
		children: [legalCase.events.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-ink-400",
			children: "No filings, hearings or orders recorded yet."
		}) : /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-line",
			children: legalCase.events.map((ev) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-start gap-2 py-2",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "text-sm text-ink-900",
						children: [
							formatDate(ev.date),
							" · ",
							label(ev.type)
						]
					}), ev.summary && /* @__PURE__ */ jsx("p", {
						className: "text-xs text-ink-600",
						children: ev.summary
					})]
				}), /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					"aria-label": "Remove entry",
					onClick: () => router.delete(route("admin.legal-cases.events.destroy", [legalCase.id, ev.id]), { preserveScroll: true }),
					children: /* @__PURE__ */ jsx(Trash2, {})
				})]
			}, ev.id))
		}), /* @__PURE__ */ jsxs("form", {
			onSubmit: submit,
			className: "grid gap-3 sm:grid-cols-2",
			children: [
				/* @__PURE__ */ jsx(Field, {
					id: "ev-date",
					label: "Date",
					error: form.errors.event_date,
					children: /* @__PURE__ */ jsx(Input, {
						id: "ev-date",
						type: "date",
						value: form.data.event_date,
						onChange: (e) => form.setData("event_date", e.target.value),
						required: true
					})
				}),
				/* @__PURE__ */ jsx(Field, {
					id: "ev-type",
					label: "Entry",
					error: form.errors.event_type,
					children: /* @__PURE__ */ jsx(Select, {
						id: "ev-type",
						value: form.data.event_type,
						onChange: (e) => form.setData("event_type", e.target.value),
						children: eventTypes.map((t) => /* @__PURE__ */ jsx("option", {
							value: t,
							children: label(t)
						}, t))
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "sm:col-span-2",
					children: /* @__PURE__ */ jsx(Field, {
						id: "ev-summary",
						label: "Summary",
						error: form.errors.summary,
						hint: "Neutral, factual — what the court did.",
						children: /* @__PURE__ */ jsx(Textarea, {
							id: "ev-summary",
							className: "min-h-20",
							value: form.data.summary,
							onChange: (e) => form.setData("summary", e.target.value)
						})
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "sm:col-span-2",
					children: /* @__PURE__ */ jsxs(Button, {
						type: "submit",
						variant: "secondary",
						size: "sm",
						disabled: form.processing,
						children: [/* @__PURE__ */ jsx(Plus, {}), " Add entry"]
					})
				})
			]
		})]
	})] });
}
//#endregion
export { LegalCaseShow as default };

//# sourceMappingURL=show-BdNfazLw.js.map