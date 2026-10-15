import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-Jl3xZ09H.js";
import { t as Pagination } from "./pagination-SOEfAOZ_.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { n as LinkPicker, t as LinkList } from "./link-picker-BAceXrns.js";
import { t as ReasonDialog } from "./reason-dialog-B1C-YL7V.js";
import { Head, router, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ExternalLink, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/public-records/index.tsx
var label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function PublicRecords({ records, filters, types, developers, targetTypes, targets }) {
	const [editing, setEditing] = useState(null);
	const [linking, setLinking] = useState(null);
	const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
	const typeLabels = Object.fromEntries(targetTypes.map((t) => [t.value, t.label]));
	const remove = (r) => confirm(`Delete “${r.title}”?`) && router.delete(route("admin.public-records.destroy", r.id), { preserveScroll: true });
	const setState = (r, action) => router.post(route("admin.public-records.publish", r.id), { action }, { preserveScroll: true });
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Public records",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Public records" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Public records",
				description: "News, notices and regulatory actions. Write a neutral summary in your own words, link it to the developer, entity or project it concerns, then publish.",
				actions: /* @__PURE__ */ jsxs(Button, {
					onClick: () => setEditing("new"),
					children: [/* @__PURE__ */ jsx(Plus, {}), " Add record"]
				})
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				value: filters.q,
				params,
				placeholder: "Title, source or summary",
				children: [
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.type,
						onChange: (e) => applyFilter(params, "type", e.target.value),
						"aria-label": "Record type",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All types"
						}), types.map((t) => /* @__PURE__ */ jsx("option", {
							value: t,
							children: label(t)
						}, t))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.developer,
						onChange: (e) => applyFilter(params, "developer", e.target.value),
						"aria-label": "Developer",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "All developers"
						}), developers.map((d) => /* @__PURE__ */ jsx("option", {
							value: d.value,
							children: d.label
						}, d.value))]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.impact,
						onChange: (e) => applyFilter(params, "impact", e.target.value),
						"aria-label": "Impact",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Any impact"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "adverse",
								children: "Counts against them"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "neutral",
								children: "Neutral"
							})
						]
					}),
					/* @__PURE__ */ jsxs(Select, {
						className: "w-auto",
						value: filters.state,
						onChange: (e) => applyFilter(params, "state", e.target.value),
						"aria-label": "State",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "All states"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "published",
								children: "Published"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "unpublished",
								children: "Not published"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "pending",
								children: "Awaiting review"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "rejected",
								children: "Rejected"
							})
						]
					})
				]
			}),
			records.data.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				icon: Newspaper,
				title: "No public records",
				description: "Add the first one — a news report, a public notice or a regulatory action.",
				action: /* @__PURE__ */ jsx(Button, {
					onClick: () => setEditing("new"),
					children: "Add record"
				})
			}) : /* @__PURE__ */ jsx("div", {
				className: "space-y-3",
				children: records.data.map((r) => /* @__PURE__ */ jsx(Card, {
					className: "p-4",
					children: /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-3 sm:flex-row sm:items-start",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "font-medium text-ink-900",
											children: r.title
										}),
										/* @__PURE__ */ jsx(StatusPill, { status: r.isPublished ? "published" : r.reviewState }),
										/* @__PURE__ */ jsx("span", {
											className: "text-xs text-ink-400",
											children: label(r.type)
										}),
										r.impact === "adverse" && /* @__PURE__ */ jsx("span", {
											className: "rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200",
											children: "Counts against them"
										})
									]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm text-ink-600",
									children: r.summary
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-1 text-xs text-ink-400",
									children: [
										r.sourceName,
										r.publishedOn && ` · ${formatDate(r.publishedOn)}`,
										` · ${r.language.toUpperCase()}`,
										" ·",
										" ",
										/* @__PURE__ */ jsxs("a", {
											href: r.sourceUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "hover:underline",
											children: ["source ", /* @__PURE__ */ jsx(ExternalLink, {
												className: "inline size-3",
												"aria-hidden": true
											})]
										}),
										r.reviewedBy && ` · reviewed by ${r.reviewedBy}`
									]
								}),
								r.rejectionReason && /* @__PURE__ */ jsxs("p", {
									className: "mt-1 text-xs text-red-700",
									children: ["Rejected: ", r.rejectionReason]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-3",
									children: /* @__PURE__ */ jsx(LinkList, {
										links: r.links,
										typeLabels,
										onRemove: (id) => router.delete(route("admin.public-records.links.destroy", [r.id, id]), { preserveScroll: true })
									})
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => setLinking(r),
									children: "Links"
								}),
								/* @__PURE__ */ jsxs(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => setEditing(r),
									children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
								}),
								r.isPublished ? /* @__PURE__ */ jsx(Button, {
									variant: "secondary",
									size: "sm",
									onClick: () => setState(r, "unpublish"),
									children: "Unpublish"
								}) : /* @__PURE__ */ jsx(Button, {
									size: "sm",
									onClick: () => setState(r, "publish"),
									children: "Publish"
								}),
								!r.isPublished && /* @__PURE__ */ jsx(ReasonDialog, {
									url: route("admin.public-records.publish", r.id),
									title: `Reject “${r.title}”`,
									description: "Say why this record should not be shown. It stays in the list, marked rejected.",
									trigger: "Reject",
									submitLabel: "Reject record",
									variant: "ghost",
									extra: { action: "reject" }
								}),
								/* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									"aria-label": `Delete ${r.title}`,
									onClick: () => remove(r),
									children: /* @__PURE__ */ jsx(Trash2, {})
								})
							]
						})]
					})
				}, r.id))
			}),
			/* @__PURE__ */ jsx(Pagination, { page: records }),
			/* @__PURE__ */ jsx(RecordDialog, {
				record: editing,
				types,
				onClose: () => setEditing(null)
			}, editing === "new" ? "new" : editing?.id),
			/* @__PURE__ */ jsx(LinksDialog, {
				record: linking,
				targetTypes,
				targets,
				typeLabels,
				onClose: () => setLinking(null)
			})
		]
	});
}
function RecordDialog({ record, types, onClose }) {
	const existing = record && record !== "new" ? record : null;
	const form = useForm({
		record_type: existing?.type ?? "news",
		impact: existing?.impact ?? "neutral",
		title: existing?.title ?? "",
		summary: existing?.summary ?? "",
		source_name: existing?.sourceName ?? "",
		source_url: existing?.sourceUrl ?? "",
		published_on: existing?.publishedOn ?? "",
		language: existing?.language ?? "en"
	});
	const submit = (e) => {
		e.preventDefault();
		const options = {
			preserveScroll: true,
			onSuccess: onClose
		};
		if (existing) form.put(route("admin.public-records.update", existing.id), options);
		else form.post(route("admin.public-records.store"), options);
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: record !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: existing ? "Edit record" : "Add a public record",
			className: "sm:max-w-2xl",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "pr-title",
						label: "Title",
						error: form.errors.title,
						children: /* @__PURE__ */ jsx(Input, {
							id: "pr-title",
							value: form.data.title,
							onChange: (e) => form.setData("title", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-type",
						label: "Record type",
						error: form.errors.record_type,
						children: /* @__PURE__ */ jsx(Select, {
							id: "pr-type",
							value: form.data.record_type,
							onChange: (e) => form.setData("record_type", e.target.value),
							children: types.map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: label(t)
							}, t))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-impact",
						label: "Impact",
						error: form.errors.impact,
						hint: "“Counts against them” feeds the PUNJIRAM Score. Use it only for records that reflect badly on the developer.",
						children: /* @__PURE__ */ jsxs(Select, {
							id: "pr-impact",
							value: form.data.impact,
							onChange: (e) => form.setData("impact", e.target.value),
							children: [/* @__PURE__ */ jsx("option", {
								value: "neutral",
								children: "Neutral — context only"
							}), /* @__PURE__ */ jsx("option", {
								value: "adverse",
								children: "Counts against them"
							})]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "pr-summary",
							label: "Summary",
							error: form.errors.summary,
							hint: "Your own neutral words — never copied article text. State what happened and who it concerns.",
							children: /* @__PURE__ */ jsx(Textarea, {
								id: "pr-summary",
								value: form.data.summary,
								onChange: (e) => form.setData("summary", e.target.value),
								required: true
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-source",
						label: "Source name",
						error: form.errors.source_name,
						hint: "Publication or authority.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "pr-source",
							value: form.data.source_name,
							onChange: (e) => form.setData("source_name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-url",
						label: "Source URL",
						error: form.errors.source_url,
						children: /* @__PURE__ */ jsx(Input, {
							id: "pr-url",
							type: "url",
							value: form.data.source_url,
							onChange: (e) => form.setData("source_url", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-date",
						label: "Published on",
						error: form.errors.published_on,
						children: /* @__PURE__ */ jsx(Input, {
							id: "pr-date",
							type: "date",
							value: form.data.published_on,
							onChange: (e) => form.setData("published_on", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "pr-lang",
						label: "Language",
						error: form.errors.language,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "pr-lang",
							value: form.data.language,
							onChange: (e) => form.setData("language", e.target.value),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "en",
									children: "English"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "gu",
									children: "Gujarati"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "hi",
									children: "Hindi"
								})
							]
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Cancel"
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing,
							children: existing ? "Save record" : "Add record"
						})]
					})
				]
			})
		})
	});
}
function LinksDialog({ record, targetTypes, targets, typeLabels, onClose }) {
	const [relevance, setRelevance] = useState("primary");
	return /* @__PURE__ */ jsx(Dialog, {
		open: record !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: "Who this record is about",
			description: record?.title,
			className: "sm:max-w-2xl",
			children: record && /* @__PURE__ */ jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsx(LinkList, {
						links: record.links,
						typeLabels,
						onRemove: (id) => router.delete(route("admin.public-records.links.destroy", [record.id, id]), { preserveScroll: true })
					}),
					/* @__PURE__ */ jsx(LinkPicker, {
						types: targetTypes,
						targets,
						extra: /* @__PURE__ */ jsxs(Select, {
							className: "sm:w-40",
							value: relevance,
							onChange: (e) => setRelevance(e.target.value),
							"aria-label": "Relevance",
							children: [/* @__PURE__ */ jsx("option", {
								value: "primary",
								children: "Primary"
							}), /* @__PURE__ */ jsx("option", {
								value: "mentioned",
								children: "Mentioned"
							})]
						}),
						onAttach: (t) => router.post(route("admin.public-records.links.store", record.id), {
							linkable_type: t.type,
							linkable_id: t.id,
							relevance
						}, { preserveScroll: true })
					}),
					/* @__PURE__ */ jsx("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Done"
						})
					})
				]
			})
		})
	});
}
//#endregion
export { PublicRecords as default };

//# sourceMappingURL=public-records-DKfHDns2.js.map