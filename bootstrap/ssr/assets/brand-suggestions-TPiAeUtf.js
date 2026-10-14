import { n as cn } from "./utils-DDbszgiv.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-Ci2ngwZu.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { t as Pagination } from "./pagination-D3tBGZcm.js";
import { Head, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
//#region resources/js/pages/admin/brand-suggestions/index.tsx
function BrandSuggestions({ clusters, unmapped, developers }) {
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Brand suggestions",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Brand suggestions" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Brand suggestions",
				description: `Builders usually register each project through its own LLP or firm, so one brand appears on RERA under many promoter names. These groups share a website, email domain, phone, RERA developer group or people. ${unmapped} legal entities are not linked to a brand yet.`
			}),
			clusters.data.length === 0 ? /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, {
				className: "py-10 text-center text-sm text-ink-600",
				children: "No groups to confirm. Entities that share nothing with others stay in the review queue (“Entity → brand”)."
			}) }) : /* @__PURE__ */ jsx("div", {
				className: "space-y-4",
				children: clusters.data.map((cluster) => /* @__PURE__ */ jsx(ClusterCard, {
					cluster,
					developers
				}, cluster.key))
			}),
			/* @__PURE__ */ jsx(Pagination, { page: clusters })
		]
	});
}
function ClusterCard({ cluster, developers }) {
	const existing = cluster.brands.length === 1 ? String(cluster.brands[0].id) : "";
	const [selected, setSelected] = useState(cluster.members.map((m) => m.id));
	const form = useForm({
		developer_id: existing,
		new_brand_name: existing ? "" : `${cluster.suggestedName} Group`
	});
	const creating = form.data.developer_id === "";
	const toggle = (id) => setSelected((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
	const submit = (e) => {
		e.preventDefault();
		form.transform((d) => ({
			entity_ids: selected,
			...creating ? { new_brand_name: d.new_brand_name } : { developer_id: d.developer_id }
		}));
		form.post(route("admin.brand-suggestions.store"), { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsxs(CardTitle, { children: [
		cluster.suggestedName,
		" ",
		/* @__PURE__ */ jsxs("span", {
			className: "font-normal text-ink-400",
			children: [
				"· ",
				cluster.members.length,
				" legal entities"
			]
		})
	] }), /* @__PURE__ */ jsxs(CardDescription, { children: [
		cluster.brands.length > 1 && /* @__PURE__ */ jsxs("span", {
			className: "mb-1 block font-medium text-amber-700",
			children: [
				"Members are linked to different brands (",
				cluster.brands.map((b) => b.brandName).join(", "),
				") — check before merging."
			]
		}),
		"Shared:",
		" ",
		cluster.reasons.map((r, i) => /* @__PURE__ */ jsxs("span", { children: [
			i > 0 && " · ",
			r.label,
			" ",
			/* @__PURE__ */ jsx("strong", {
				className: "text-ink-900",
				children: r.value
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "text-ink-400",
				children: [
					" (",
					r.count,
					")"
				]
			})
		] }, r.label + r.value))
	] })] }), /* @__PURE__ */ jsxs(CardContent, {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ jsx("ul", {
				className: "divide-y divide-line rounded-lg border border-line",
				children: cluster.members.map((m) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", {
					className: "flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-canvas",
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							className: "size-4 accent-brand-500",
							checked: selected.includes(m.id),
							onChange: () => toggle(m.id)
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("span", {
								className: "font-medium text-ink-900",
								children: m.legalName
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-ink-400",
								children: [
									" ",
									"· ",
									m.kind,
									" · ",
									m.projects,
									" ",
									m.projects === 1 ? "project" : "projects"
								]
							})]
						}),
						m.brand ? /* @__PURE__ */ jsx("span", {
							className: "text-xs text-emerald-800",
							children: m.brand
						}) : /* @__PURE__ */ jsx("span", {
							className: "text-xs text-amber-700",
							children: "no brand"
						}),
						/* @__PURE__ */ jsxs("span", {
							className: cn("w-12 text-right text-xs tabular-nums", m.strength >= .8 ? "text-emerald-800" : "text-ink-600"),
							title: "How strongly this entity is linked to the group",
							children: [Math.round(m.strength * 100), "%"]
						})
					]
				}) }, m.id))
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: `brand-${cluster.key}`,
						label: "Link the ticked entities to",
						error: form.errors.developer_id,
						children: /* @__PURE__ */ jsxs(Select, {
							id: `brand-${cluster.key}`,
							value: form.data.developer_id,
							onChange: (e) => form.setData("developer_id", e.target.value),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "+ Create a new brand"
							}), developers.map((d) => /* @__PURE__ */ jsx("option", {
								value: d.id,
								children: d.brandName
							}, d.id))]
						})
					}),
					creating ? /* @__PURE__ */ jsx(Field, {
						id: `name-${cluster.key}`,
						label: "New brand name",
						error: form.errors.new_brand_name,
						children: /* @__PURE__ */ jsx(Input, {
							id: `name-${cluster.key}`,
							value: form.data.new_brand_name,
							onChange: (e) => form.setData("new_brand_name", e.target.value)
						})
					}) : /* @__PURE__ */ jsx("span", {}),
					/* @__PURE__ */ jsxs(Button, {
						type: "submit",
						disabled: form.processing || selected.length === 0 || creating && form.data.new_brand_name.trim().length < 2,
						children: [
							"Link ",
							selected.length,
							" ",
							selected.length === 1 ? "entity" : "entities"
						]
					})
				]
			}),
			"entity_ids" in form.errors && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-red-700",
				children: form.errors.entity_ids
			})
		]
	})] });
}
//#endregion
export { BrandSuggestions as default };

//# sourceMappingURL=brand-suggestions-TPiAeUtf.js.map