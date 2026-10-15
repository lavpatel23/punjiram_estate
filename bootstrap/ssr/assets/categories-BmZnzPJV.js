import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Tabs } from "./tabs-PKLyT5T4.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { Head, router, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
//#region resources/js/pages/admin/categories/index.tsx
function Categories({ cities, city, pages, orphans }) {
	const [editing, setEditing] = useState(null);
	const [q, setQ] = useState("");
	const [onlyWritten, setOnlyWritten] = useState(false);
	const visible = useMemo(() => {
		const needle = q.trim().toLowerCase();
		return pages.filter((p) => (!onlyWritten || p.copy) && (!needle || p.label.toLowerCase().includes(needle) || p.path.toLowerCase().includes(needle)));
	}, [
		pages,
		q,
		onlyWritten
	]);
	const written = pages.filter((p) => p.copy).length;
	const remove = (row) => row.copy && confirm(`Remove the copy for ${row.path}? The page falls back to the generated text.`) && router.delete(route("admin.categories.destroy", row.copy.id), { preserveScroll: true });
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Categories & SEO",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Categories & SEO" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Categories & SEO",
				description: "Every category URL PUNJIRAM serves. Without copy a page uses its generated heading and intro; published copy replaces them."
			}),
			city && cities.length > 1 && /* @__PURE__ */ jsx(Tabs, {
				tabs: cities.map((c) => ({
					key: String(c.id),
					label: c.name
				})),
				value: String(city.id),
				onChange: (key) => router.get(route("admin.categories.index"), { city: key }, { preserveScroll: true })
			}),
			orphans.length > 0 && /* @__PURE__ */ jsxs(Card, {
				className: "mb-4 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: "Copy without a page"
				}), /* @__PURE__ */ jsx("ul", {
					className: "mt-1 space-y-1",
					children: orphans.map((o) => /* @__PURE__ */ jsxs("li", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ jsx("code", { children: o.path }),
							" no longer resolves — the locality may have been renamed or deactivated.",
							/* @__PURE__ */ jsxs(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => router.delete(route("admin.categories.destroy", o.id)),
								children: [/* @__PURE__ */ jsx(Trash2, {}), " Remove"]
							})
						]
					}, o.id))
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-4 flex flex-col gap-2 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ jsx(Input, {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Search category or URL",
					"aria-label": "Search categories",
					className: "sm:max-w-xs"
				}), /* @__PURE__ */ jsxs("label", {
					className: "flex min-h-11 items-center gap-2.5 text-sm text-ink-900",
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: onlyWritten,
							onChange: (e) => setOnlyWritten(e.target.checked)
						}),
						"Only pages with copy (",
						written,
						")"
					]
				})]
			}),
			visible.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "py-10 text-center text-sm text-ink-400",
				children: "No category pages match."
			}) : /* @__PURE__ */ jsx(Card, {
				className: "divide-y divide-line",
				children: visible.map((p) => /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-2 p-4 sm:flex-row sm:items-center",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "flex flex-wrap items-center gap-2 font-medium text-ink-900",
							children: [
								p.copy?.heading || p.label,
								p.copy && /* @__PURE__ */ jsx(StatusPill, { status: p.copy.isPublished ? "published" : "draft" }),
								p.copy && !p.copy.isIndexed && /* @__PURE__ */ jsx(StatusPill, {
									status: "unpublished",
									className: "normal-case"
								})
							]
						}), /* @__PURE__ */ jsxs("p", {
							className: "truncate text-xs text-ink-400",
							children: [/* @__PURE__ */ jsxs("a", {
								href: p.path,
								target: "_blank",
								rel: "noreferrer",
								className: "hover:underline",
								children: [
									p.path,
									" ",
									/* @__PURE__ */ jsx(ExternalLink, {
										className: "inline size-3",
										"aria-hidden": true
									})
								]
							}), p.copy?.updatedBy && ` · last edited by ${p.copy.updatedBy}`]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setEditing(p),
							children: [
								/* @__PURE__ */ jsx(Pencil, {}),
								" ",
								p.copy ? "Edit copy" : "Write copy"
							]
						}), p.copy && /* @__PURE__ */ jsx(Button, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Remove copy for ${p.path}`,
							onClick: () => remove(p),
							children: /* @__PURE__ */ jsx(Trash2, {})
						})]
					})]
				}, p.slug))
			}),
			city && /* @__PURE__ */ jsx(CopyDialog, {
				row: editing,
				city,
				onClose: () => setEditing(null)
			}, editing?.slug ?? "none")
		]
	});
}
function CopyDialog({ row, city, onClose }) {
	const copy = row?.copy ?? null;
	const form = useForm({
		city_id: city.id,
		slug: row?.slug ?? "",
		heading: copy?.heading ?? "",
		meta_title: copy?.metaTitle ?? "",
		meta_description: copy?.metaDescription ?? "",
		intro: copy?.intro ?? "",
		is_indexed: copy?.isIndexed ?? true,
		is_published: copy?.isPublished ?? false
	});
	const submit = (e) => {
		e.preventDefault();
		const options = {
			preserveScroll: true,
			onSuccess: onClose
		};
		if (copy) form.put(route("admin.categories.update", copy.id), options);
		else form.post(route("admin.categories.store"), options);
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: row !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: row?.label ?? "Category copy",
			description: row?.path,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "cat-heading",
						label: "Heading (H1)",
						error: form.errors.heading,
						hint: "Leave empty to keep the generated heading.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "cat-heading",
							value: form.data.heading,
							onChange: (e) => form.setData("heading", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "cat-title",
						label: "Meta title",
						error: form.errors.meta_title,
						hint: "Browser tab and search result title. Defaults to the heading.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "cat-title",
							value: form.data.meta_title,
							onChange: (e) => form.setData("meta_title", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "cat-desc",
						label: "Meta description",
						error: form.errors.meta_description,
						hint: "Around 150–160 characters.",
						children: /* @__PURE__ */ jsx(Textarea, {
							id: "cat-desc",
							className: "min-h-20",
							value: form.data.meta_description,
							onChange: (e) => form.setData("meta_description", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "cat-intro",
						label: "Intro",
						error: form.errors.intro,
						hint: "Shown under the heading. Facts only — no claims we can't source.",
						children: /* @__PURE__ */ jsx(Textarea, {
							id: "cat-intro",
							value: form.data.intro,
							onChange: (e) => form.setData("intro", e.target.value)
						})
					}),
					form.errors.slug && /* @__PURE__ */ jsx("p", {
						className: "text-xs text-red-600",
						children: form.errors.slug
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2.5 text-sm text-ink-900",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.is_published,
							onChange: (e) => form.setData("is_published", e.target.checked)
						}), "Use this copy on the live page"]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2.5 text-sm text-ink-900",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.is_indexed,
							onChange: (e) => form.setData("is_indexed", e.target.checked)
						}), "Let search engines index this page"]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Cancel"
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing,
							children: "Save copy"
						})]
					})
				]
			})
		})
	});
}
//#endregion
export { Categories as default };

//# sourceMappingURL=categories-BmZnzPJV.js.map