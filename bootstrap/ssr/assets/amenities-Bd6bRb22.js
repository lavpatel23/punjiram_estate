import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { Head, router, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
//#region resources/js/pages/admin/amenities/index.tsx
var label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function Amenities({ amenities, categories }) {
	const [editing, setEditing] = useState(null);
	const [q, setQ] = useState("");
	const groups = useMemo(() => {
		const needle = q.trim().toLowerCase();
		const visible = amenities.filter((a) => !needle || a.name.toLowerCase().includes(needle) || (a.portalLabel ?? "").toLowerCase().includes(needle));
		return categories.map((c) => ({
			category: c,
			items: visible.filter((a) => a.category === c)
		})).filter((g) => g.items.length > 0);
	}, [
		amenities,
		categories,
		q
	]);
	const remove = (a) => confirm(`Delete ${a.name}? This can't be undone.`) && router.delete(route("admin.amenities.destroy", a.id), { preserveScroll: true });
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Amenities",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Amenities" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Amenities",
				description: "The amenity catalogue. The GujRERA label maps amenities from imported RERA data; amenities used by a project can't be deleted.",
				actions: /* @__PURE__ */ jsxs(Button, {
					onClick: () => setEditing("new"),
					children: [/* @__PURE__ */ jsx(Plus, {}), " Add amenity"]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mb-4 sm:max-w-xs",
				children: /* @__PURE__ */ jsx(Input, {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Name or GujRERA label",
					"aria-label": "Search amenities"
				})
			}),
			groups.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "py-10 text-center text-sm text-ink-400",
				children: "No amenities found."
			}),
			/* @__PURE__ */ jsx("div", {
				className: "space-y-6",
				children: groups.map((g) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
					className: "mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400",
					children: label(g.category)
				}), /* @__PURE__ */ jsx(Card, {
					className: "divide-y divide-line",
					children: g.items.map((a) => /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-2 p-4 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-medium text-ink-900",
								children: a.name
							}), /* @__PURE__ */ jsxs("p", {
								className: "truncate text-xs text-ink-400",
								children: [
									"/",
									a.slug,
									a.portalLabel && ` · GujRERA “${a.portalLabel}”`,
									a.icon && ` · icon ${a.icon}`,
									` · order ${a.sortOrder}`
								]
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ jsxs("span", {
									className: "mr-2 text-sm text-ink-600",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "font-semibold text-ink-900",
											children: a.projects
										}),
										" ",
										a.projects === 1 ? "project" : "projects"
									]
								}),
								/* @__PURE__ */ jsxs(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => setEditing(a),
									children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
								}),
								a.projects === 0 && /* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									"aria-label": `Delete ${a.name}`,
									onClick: () => remove(a),
									children: /* @__PURE__ */ jsx(Trash2, {})
								})
							]
						})]
					}, a.id))
				})] }, g.category))
			}),
			/* @__PURE__ */ jsx(AmenityDialog, {
				amenity: editing,
				categories,
				onClose: () => setEditing(null)
			}, editing === "new" ? "new" : editing?.id)
		]
	});
}
function AmenityDialog({ amenity, categories, onClose }) {
	const existing = amenity && amenity !== "new" ? amenity : null;
	const form = useForm({
		name: existing?.name ?? "",
		slug: existing?.slug ?? "",
		category: existing?.category ?? categories[0] ?? "other",
		icon: existing?.icon ?? "",
		portal_label: existing?.portalLabel ?? "",
		sort_order: existing?.sortOrder ?? 0
	});
	const submit = (e) => {
		e.preventDefault();
		const options = {
			preserveScroll: true,
			onSuccess: onClose
		};
		if (existing) form.put(route("admin.amenities.update", existing.id), options);
		else form.post(route("admin.amenities.store"), options);
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: amenity !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: existing ? `Edit ${existing.name}` : "Add an amenity",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "am-name",
						label: "Name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "am-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "am-slug",
						label: "Slug",
						error: form.errors.slug,
						hint: "Leave empty to use the name.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "am-slug",
							value: form.data.slug,
							onChange: (e) => form.setData("slug", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "am-category",
						label: "Category",
						error: form.errors.category,
						children: /* @__PURE__ */ jsx(Select, {
							id: "am-category",
							value: form.data.category,
							onChange: (e) => form.setData("category", e.target.value),
							children: categories.map((c) => /* @__PURE__ */ jsx("option", {
								value: c,
								children: label(c)
							}, c))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "am-order",
						label: "Sort order",
						error: form.errors.sort_order,
						hint: "Lower shows first within the category.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "am-order",
							type: "number",
							min: 0,
							value: form.data.sort_order,
							onChange: (e) => form.setData("sort_order", e.target.value === "" ? "" : Number(e.target.value))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "am-icon",
						label: "Icon",
						error: form.errors.icon,
						hint: "Lucide icon name, e.g. dumbbell.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "am-icon",
							value: form.data.icon,
							onChange: (e) => form.setData("icon", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "am-portal",
						label: "GujRERA label",
						error: form.errors.portal_label,
						hint: "Exact “common amenities” label on GujRERA that maps to this amenity.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "am-portal",
							value: form.data.portal_label,
							onChange: (e) => form.setData("portal_label", e.target.value)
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
							children: existing ? "Save amenity" : "Add amenity"
						})]
					})
				]
			})
		})
	});
}
//#endregion
export { Amenities as default };

//# sourceMappingURL=amenities-Bd6bRb22.js.map