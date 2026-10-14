import { n as cn, r as formatDate } from "./utils-DDbszgiv.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-Ci2ngwZu.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CTjJLkOd.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { t as Textarea } from "./textarea-B1VKgqly.js";
import { t as Facts } from "./facts-dPRUNYtB.js";
import { Head, Link, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { useState } from "react";
//#region resources/js/components/admin/reason-dialog.tsx
/** Button + dialog that POSTs a mandatory reason (reject, request information …). */
function ReasonDialog({ url, title, description, trigger, submitLabel, variant = "secondary", field = "reason", required = true }) {
	const [open, setOpen] = useState(false);
	const form = useForm({ [field]: "" });
	const submit = (e) => {
		e.preventDefault();
		form.post(url, {
			preserveScroll: true,
			onSuccess: () => {
				form.reset();
				setOpen(false);
			}
		});
	};
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx(Button, {
				variant,
				children: trigger
			})
		}), /* @__PURE__ */ jsx(DialogContent, {
			title,
			description,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [/* @__PURE__ */ jsx(Field, {
					id: `dialog-${field}`,
					label: required ? "Reason (required)" : "Comment (optional)",
					error: form.errors[field],
					children: /* @__PURE__ */ jsx(Textarea, {
						id: `dialog-${field}`,
						value: form.data[field],
						onChange: (e) => form.setData(field, e.target.value),
						required,
						autoFocus: true
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => setOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						type: "submit",
						variant: variant === "danger" ? "danger" : "primary",
						disabled: form.processing || required && form.data[field].trim().length < 5,
						children: submitLabel
					})]
				})]
			})
		})]
	});
}
//#endregion
//#region resources/js/pages/admin/review/show.tsx
var fieldLabel = (f) => f.replace(/_/g, " ");
function ReviewShow({ item, subject, history, staff, blockedReason }) {
	const approve = useForm({ comment: "" });
	const comment = useForm({ comment: "" });
	const needsMapping = subject?.type === "developer_entity" && !subject.brand;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Review",
		children: [
			/* @__PURE__ */ jsx(Head, { title: `Review · ${item.title}` }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: item.title,
				description: /* @__PURE__ */ jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Link, {
							href: route("admin.review.index", { queue: item.queue }),
							className: "text-brand-500 hover:underline",
							children: item.queueLabel
						}),
						"· P",
						item.priority,
						" · opened ",
						formatDate(item.createdAt),
						" ",
						/* @__PURE__ */ jsx(StatusPill, { status: item.status })
					]
				})
			}),
			item.meta.notes && item.meta.notes.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900",
				children: item.meta.notes.map((n) => /* @__PURE__ */ jsx("p", { children: n }, n))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-6 xl:grid-cols-[1fr_360px]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 space-y-6",
					children: [
						subject?.type === "rera_registration" && /* @__PURE__ */ jsx(RegistrationPanel, { subject }),
						subject?.type === "developer_entity" && /* @__PURE__ */ jsx(EntityPanel, {
							subject,
							canMap: item.isOpen || !subject.brand
						}),
						subject?.type === "project" && /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, { children: [/* @__PURE__ */ jsxs(Link, {
							href: route("admin.projects.edit", subject.id),
							className: "text-brand-500 hover:underline",
							children: [
								"Open ",
								subject.name,
								" in the project editor"
							]
						}), item.meta.unmapped_amenities && /* @__PURE__ */ jsxs("p", {
							className: "mt-2 text-sm",
							children: ["Amenities on the portal we couldn't map: ", item.meta.unmapped_amenities.join(", ")]
						})] }) })
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Decision" }), !item.isOpen && /* @__PURE__ */ jsxs(CardDescription, { children: [
						"Closed by ",
						item.closedBy ?? "—",
						" on ",
						formatDate(item.closedAt),
						item.decisionReason && /* @__PURE__ */ jsxs("span", {
							className: "mt-1 block",
							children: [
								"“",
								item.decisionReason,
								"”"
							]
						})
					] })] }), /* @__PURE__ */ jsx(CardContent, {
						className: "space-y-4",
						children: item.isOpen ? /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx(Field, {
								id: "assignee",
								label: "Assigned to",
								children: /* @__PURE__ */ jsxs(Select, {
									id: "assignee",
									value: item.assignee?.id ?? "",
									onChange: (e) => router.post(route("admin.review.assign", item.id), { user_id: e.target.value || null }, { preserveScroll: true }),
									children: [/* @__PURE__ */ jsx("option", {
										value: "",
										children: "Unassigned"
									}), staff.map((s) => /* @__PURE__ */ jsx("option", {
										value: s.id,
										children: s.name
									}, s.id))]
								})
							}),
							blockedReason && /* @__PURE__ */ jsxs("p", {
								className: "flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800",
								children: [
									/* @__PURE__ */ jsx(ShieldAlert, {
										className: "size-4 shrink-0",
										"aria-hidden": true
									}),
									" ",
									blockedReason
								]
							}),
							needsMapping && /* @__PURE__ */ jsx("p", {
								className: "rounded-md bg-amber-50 p-3 text-sm text-amber-900",
								children: "Link the entity to a brand (left) — that closes this item."
							}),
							/* @__PURE__ */ jsxs("form", {
								onSubmit: (e) => {
									e.preventDefault();
									approve.post(route("admin.review.approve", item.id));
								},
								className: "space-y-2",
								children: [
									/* @__PURE__ */ jsx(Textarea, {
										placeholder: "Optional note for the record",
										value: approve.data.comment,
										onChange: (e) => approve.setData("comment", e.target.value),
										className: "min-h-16"
									}),
									Object.values(approve.errors).map((err) => /* @__PURE__ */ jsx("p", {
										className: "text-xs text-red-600",
										children: err
									}, err)),
									/* @__PURE__ */ jsx(Button, {
										type: "submit",
										className: "w-full",
										disabled: approve.processing || !!blockedReason || needsMapping,
										children: "Approve"
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ jsx(ReasonDialog, {
									url: route("admin.review.request-info", item.id),
									title: "Ask for more information",
									trigger: "Needs info",
									submitLabel: "Mark as needs info"
								}), /* @__PURE__ */ jsx(ReasonDialog, {
									url: route("admin.review.reject", item.id),
									title: "Reject",
									description: "The reason is kept with the record and shown to other reviewers.",
									trigger: "Reject",
									submitLabel: "Reject",
									variant: "danger"
								})]
							})
						] }) : /* @__PURE__ */ jsx("p", {
							className: "text-sm text-ink-400",
							children: "This item is closed."
						})
					})] }), /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "History" }) }), /* @__PURE__ */ jsxs(CardContent, {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsxs("form", {
							onSubmit: (e) => {
								e.preventDefault();
								comment.post(route("admin.review.comment", item.id), {
									preserveScroll: true,
									onSuccess: () => comment.reset()
								});
							},
							className: "flex gap-2",
							children: [/* @__PURE__ */ jsx(Input, {
								placeholder: "Add a comment",
								value: comment.data.comment,
								onChange: (e) => comment.setData("comment", e.target.value),
								"aria-label": "Comment"
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								variant: "secondary",
								disabled: comment.processing || !comment.data.comment.trim(),
								children: "Add"
							})]
						}), /* @__PURE__ */ jsxs("ol", {
							className: "space-y-3 text-sm",
							children: [history.length === 0 && /* @__PURE__ */ jsx("li", {
								className: "text-ink-400",
								children: "No activity yet."
							}), history.map((h) => /* @__PURE__ */ jsxs("li", {
								className: "border-l-2 border-line pl-3",
								children: [
									/* @__PURE__ */ jsxs("p", {
										className: "text-ink-900",
										children: [
											/* @__PURE__ */ jsx("span", {
												className: "font-medium",
												children: h.actor ?? "System"
											}),
											" · ",
											h.action.replace(/_/g, " ")
										]
									}),
									h.comment && /* @__PURE__ */ jsx("p", {
										className: "text-ink-600",
										children: h.comment
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs text-ink-400",
										children: formatDate(h.at)
									})
								]
							}, h.id))]
						})]
					})] })]
				})]
			})
		]
	});
}
function RegistrationPanel({ subject }) {
	const pending = subject.changes.filter((c) => !c.acknowledged);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		pending.length > 0 && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Changes on the RERA portal" }), /* @__PURE__ */ jsx(CardDescription, { children: "Approving accepts these values and updates the project status. The original completion date is never changed." })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsx("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full text-left text-sm",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "text-xs uppercase text-ink-400",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Field"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Before"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2",
							children: "After"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", {
					className: "divide-y divide-line",
					children: pending.map((c) => /* @__PURE__ */ jsxs("tr", {
						className: cn(c.significant && "bg-amber-50/60"),
						children: [
							/* @__PURE__ */ jsxs("td", {
								className: "py-2 pr-4 font-medium capitalize text-ink-900",
								children: [fieldLabel(c.field), c.significant && /* @__PURE__ */ jsx("span", {
									className: "ml-2 text-xs font-semibold text-amber-700",
									children: "significant"
								})]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 pr-4 text-red-700 line-through decoration-red-300",
								children: c.old ?? "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-2 text-emerald-800",
								children: c.new ?? "—"
							})
						]
					}, c.id))
				})]
			})
		}) })] }),
		subject.needsOriginalDate && /* @__PURE__ */ jsx(OriginalDateForm, { subject }),
		/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsxs(CardTitle, {
			className: "flex flex-wrap items-center gap-2",
			children: ["RERA registration ", /* @__PURE__ */ jsx(StatusPill, { status: subject.reviewState })]
		}), /* @__PURE__ */ jsx(CardDescription, { children: /* @__PURE__ */ jsxs("a", {
			href: subject.sourceUrl,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "inline-flex items-center gap-1 text-brand-500 hover:underline",
			children: ["Check against the official GujRERA page ", /* @__PURE__ */ jsx(ExternalLink, { className: "size-3" })]
		}) })] }), /* @__PURE__ */ jsxs(CardContent, { children: [/* @__PURE__ */ jsx(Facts, { facts: subject.facts }), /* @__PURE__ */ jsxs("p", {
			className: "mt-4 text-xs text-ink-400",
			children: [
				subject.counts.blocks,
				" blocks · ",
				subject.counts.approvals,
				" approvals on record · ",
				subject.counts.quarterlyReports,
				" quarterly reports · ",
				subject.counts.complaints,
				" complaints (need neutral summaries before publishing)"
			]
		})] })] }),
		/* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
			className: "grid gap-4 sm:grid-cols-2",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "text-xs uppercase tracking-wide text-ink-400",
				children: "Draft project"
			}), subject.project ? /* @__PURE__ */ jsx(Link, {
				href: route("admin.projects.edit", subject.project.id),
				className: "text-brand-500 hover:underline",
				children: subject.project.name
			}) : /* @__PURE__ */ jsx("p", {
				className: "text-sm",
				children: "Not created (city not set up)"
			})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "text-xs uppercase tracking-wide text-ink-400",
				children: "Legal entity → brand"
			}), subject.entity ? /* @__PURE__ */ jsxs("p", {
				className: "text-sm text-ink-900",
				children: [
					subject.entity.legalName,
					" → ",
					subject.entity.brand ?? /* @__PURE__ */ jsx("span", {
						className: "text-amber-700",
						children: "not mapped yet"
					})
				]
			}) : /* @__PURE__ */ jsx("p", {
				className: "text-sm",
				children: "—"
			})] })]
		}) })
	] });
}
function OriginalDateForm({ subject }) {
	const form = useForm({
		original_completion_date: "",
		evidence: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.registrations.original-completion", subject.id), { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(Card, {
		className: "border-amber-200",
		children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Original completion date" }), /* @__PURE__ */ jsxs(CardDescription, { children: [
			"The portal only shows the extended date",
			subject.revisedDate ? ` (${subject.revisedDate})` : "",
			". Enter the completion date from the first RERA certificate — it can't be changed later."
		] })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
			onSubmit: submit,
			className: "grid gap-3 sm:grid-cols-[200px_1fr_auto] sm:items-end",
			children: [
				/* @__PURE__ */ jsx(Field, {
					id: "original_completion_date",
					label: "Original completion",
					error: form.errors.original_completion_date,
					children: /* @__PURE__ */ jsx(Input, {
						id: "original_completion_date",
						type: "date",
						min: subject.registrationDate ?? void 0,
						max: subject.revisedDate ?? void 0,
						value: form.data.original_completion_date,
						onChange: (e) => form.setData("original_completion_date", e.target.value)
					})
				}),
				/* @__PURE__ */ jsx(Field, {
					id: "evidence",
					label: "Evidence",
					error: form.errors.evidence,
					children: /* @__PURE__ */ jsx(Input, {
						id: "evidence",
						placeholder: "e.g. GujRERA certificate dated 19 Jul 2019",
						value: form.data.evidence,
						onChange: (e) => form.setData("evidence", e.target.value)
					})
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: form.processing || !form.data.original_completion_date || form.data.evidence.trim().length < 5,
					children: "Save"
				})
			]
		}) })]
	});
}
function EntityPanel({ subject, canMap }) {
	const form = useForm({
		developer_id: subject.suggestions[0] ? String(subject.suggestions[0].id) : "",
		new_brand_name: subject.suggestions.length === 0 ? subject.suggestedBrandName : ""
	});
	const creating = form.data.developer_id === "";
	const submit = (e) => {
		e.preventDefault();
		form.transform((d) => creating ? { new_brand_name: d.new_brand_name } : { developer_id: d.developer_id });
		form.post(route("admin.entities.brand", subject.id), { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: subject.legalName }), /* @__PURE__ */ jsx(CardDescription, { children: "Legal entity imported from RERA. Buyers see the brand; track record rolls up across all of a brand's entities." })] }), /* @__PURE__ */ jsxs(CardContent, {
		className: "space-y-5",
		children: [/* @__PURE__ */ jsx(Facts, { facts: subject.facts }), /* @__PURE__ */ jsxs("div", {
			className: "grid gap-4 text-sm sm:grid-cols-3",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-xs uppercase tracking-wide text-ink-400",
					children: "RERA promoter"
				}), subject.promoters.map((p) => /* @__PURE__ */ jsxs("p", { children: [
					p.name,
					" ",
					/* @__PURE__ */ jsxs("span", {
						className: "text-ink-400",
						children: ["#", p.ref]
					})
				] }, p.ref))] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-xs uppercase tracking-wide text-ink-400",
					children: "Projects"
				}), subject.projects.length ? subject.projects.map((p) => /* @__PURE__ */ jsx("p", { children: p.name }, p.id)) : /* @__PURE__ */ jsx("p", {
					className: "text-ink-400",
					children: "—"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-xs uppercase tracking-wide text-ink-400",
					children: "People"
				}), subject.people.map((p) => /* @__PURE__ */ jsxs("p", { children: [
					p.name,
					" ",
					/* @__PURE__ */ jsxs("span", {
						className: "text-ink-400",
						children: ["· ", p.role]
					})
				] }, p.name + p.role))] })
			]
		})]
	})] }), /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Developer brand" }), /* @__PURE__ */ jsx(CardDescription, { children: subject.brand ? /* @__PURE__ */ jsxs(Fragment, { children: [
		"Currently linked to ",
		/* @__PURE__ */ jsx("strong", { children: subject.brand.brandName }),
		". Choose another brand to move it."
	] }) : "Pick the brand buyers know this company as, or create a new one." })] }), /* @__PURE__ */ jsx(CardContent, { children: canMap && /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "space-y-4",
		children: [
			subject.suggestions.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "text-sm text-ink-600",
				children: [/* @__PURE__ */ jsx("p", { children: "Possible brands:" }), /* @__PURE__ */ jsx("ul", {
					className: "mt-1 space-y-1",
					children: subject.suggestions.map((s) => /* @__PURE__ */ jsxs("li", { children: [
						/* @__PURE__ */ jsx("strong", {
							className: "text-ink-900",
							children: s.brandName
						}),
						" (",
						Math.round(s.score * 100),
						"%)",
						/* @__PURE__ */ jsxs("span", {
							className: "text-ink-400",
							children: [" — ", s.reasons.join(" · ")]
						})
					] }, s.id))
				})]
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "developer_id",
				label: "Brand",
				error: form.errors.developer_id,
				children: /* @__PURE__ */ jsxs(Select, {
					id: "developer_id",
					value: form.data.developer_id,
					onChange: (e) => form.setData("developer_id", e.target.value),
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "+ Create a new brand"
					}), subject.developers.map((d) => /* @__PURE__ */ jsx("option", {
						value: d.id,
						children: d.brandName
					}, d.id))]
				})
			}),
			creating && /* @__PURE__ */ jsx(Field, {
				id: "new_brand_name",
				label: "New brand name",
				error: form.errors.new_brand_name,
				hint: "As buyers know it, e.g. “Shivalik Group”.",
				children: /* @__PURE__ */ jsx(Input, {
					id: "new_brand_name",
					value: form.data.new_brand_name,
					onChange: (e) => form.setData("new_brand_name", e.target.value)
				})
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "submit",
				disabled: form.processing || creating && form.data.new_brand_name.trim().length < 2,
				children: creating ? "Create brand and link" : "Link to brand"
			})
		]
	}) })] })] });
}
//#endregion
export { ReviewShow as default };

//# sourceMappingURL=show-7eg89sCG.js.map