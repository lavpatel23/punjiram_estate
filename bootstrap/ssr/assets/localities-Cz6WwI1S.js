import { t as EmptyState } from "./empty-state-BT8SHrN-.js";
import { n as cn } from "./utils-DDbszgiv.js";
import { t as Card } from "./card-Ci2ngwZu.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { n as DialogContent, t as Dialog } from "./dialog-CTjJLkOd.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { n as applyFilter, t as FilterBar } from "./filter-bar-B-6NjPxa.js";
import { t as Pagination } from "./pagination-D3tBGZcm.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { t as Tabs } from "./tabs-DX0Lwm5n.js";
import { Head, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { MapPin, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { createElement, useState } from "react";
//#region resources/js/pages/admin/localities/index.tsx
var label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
/** Payload for a locality row as stored, used by quick actions (activate / deactivate). */
var localityPayload = (l, cityId) => ({
	city_id: cityId,
	name: l.name,
	slug: l.slug,
	locality_type: l.type,
	parent_id: l.parentId ?? "",
	aliases: l.aliases,
	pincode: l.pincode ?? "",
	latitude: l.latitude ?? "",
	longitude: l.longitude ?? "",
	is_active: l.isActive
});
function Localities(props) {
	const { cities, city: cityId, localities, unmatched, filters } = props;
	const city = cities.find((c) => c.id === cityId) ?? null;
	const [cityDialog, setCityDialog] = useState(null);
	const [localityDialog, setLocalityDialog] = useState(null);
	const [suggestRematch, setSuggestRematch] = useState(false);
	const [rematching, setRematching] = useState(false);
	const params = {
		city: cityId ?? void 0,
		status: filters.status || void 0,
		q: filters.q || void 0
	};
	const rematch = () => {
		if (!city) return;
		router.post(route("admin.cities.rematch", city.id), {}, {
			preserveScroll: true,
			onStart: () => setRematching(true),
			onFinish: () => setRematching(false),
			onSuccess: () => setSuggestRematch(false)
		});
	};
	const toggleLocality = (l) => city && router.put(route("admin.localities.update", l.id), {
		...localityPayload(l, city.id),
		is_active: !l.isActive
	}, { preserveScroll: true });
	const deleteLocality = (l) => confirm(`Delete ${l.name}? This can't be undone.`) && router.delete(route("admin.localities.destroy", l.id), { preserveScroll: true });
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Cities & localities",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Cities & localities" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Cities & localities",
				description: "Where projects are listed. Localities in use can be deactivated but not deleted.",
				actions: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Button, {
					variant: "secondary",
					onClick: () => setCityDialog("new"),
					children: [/* @__PURE__ */ jsx(Plus, {}), " Add city"]
				}), city && /* @__PURE__ */ jsxs(Button, {
					onClick: () => setLocalityDialog("new"),
					children: [/* @__PURE__ */ jsx(Plus, {}), " Add locality"]
				})] })
			}),
			cities.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				icon: MapPin,
				title: "No cities yet",
				description: "Add a city first, then its localities.",
				action: /* @__PURE__ */ jsx(Button, {
					onClick: () => setCityDialog("new"),
					children: "Add city"
				})
			}) : /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(Tabs, {
					tabs: cities.map((c) => ({
						key: String(c.id),
						label: c.isActive ? c.name : `${c.name} (inactive)`,
						count: c.localities
					})),
					value: String(cityId ?? ""),
					onChange: (key) => router.get(route("admin.localities.index"), { city: key }, { preserveScroll: true })
				}),
				city && /* @__PURE__ */ jsxs(Card, {
					className: "mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "flex flex-wrap items-center gap-2 font-semibold text-ink-900",
							children: [
								city.name,
								!city.isActive && /* @__PURE__ */ jsx(StatusPill, {
									status: "unpublished",
									className: "normal-case"
								}),
								city.tier && /* @__PURE__ */ jsxs("span", {
									className: "text-xs font-normal text-ink-400",
									children: ["Tier ", city.tier]
								})
							]
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-ink-400",
							children: [
								"/",
								city.slug,
								" · ",
								city.localities,
								" localities · ",
								city.projects,
								" projects"
							]
						})]
					}), /* @__PURE__ */ jsxs(Button, {
						variant: "secondary",
						size: "sm",
						onClick: () => setCityDialog(city),
						children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit city"]
					})]
				}),
				city && unmatched > 0 && /* @__PURE__ */ jsxs("div", {
					className: cn("mb-4 flex flex-col gap-3 rounded-[var(--radius-card)] border p-4 text-sm sm:flex-row sm:items-center", suggestRematch ? "border-brand-500 bg-brand-50" : "border-line bg-surface"),
					children: [/* @__PURE__ */ jsxs("p", {
						className: "flex-1 text-ink-600",
						children: [
							/* @__PURE__ */ jsxs("span", {
								className: "font-semibold text-ink-900",
								children: [
									unmatched,
									" ",
									unmatched === 1 ? "project" : "projects",
									" in ",
									city.name
								]
							}),
							" ",
							"have no locality.",
							suggestRematch ? " Localities changed — re-match to fill them in from their RERA addresses." : " Re-matching compares their RERA address with locality names and aliases. Fields an admin locked are skipped."
						]
					}), /* @__PURE__ */ jsxs(Button, {
						size: "sm",
						variant: suggestRematch ? "primary" : "secondary",
						onClick: rematch,
						disabled: rematching,
						children: [/* @__PURE__ */ jsx(RefreshCw, { className: cn(rematching && "animate-spin") }), " Re-match projects"]
					})]
				}),
				/* @__PURE__ */ jsx(FilterBar, {
					value: filters.q,
					params,
					placeholder: "Name, alias or pincode",
					children: /* @__PURE__ */ jsxs(Select, {
						className: "sm:w-auto",
						value: filters.status,
						onChange: (e) => applyFilter(params, "status", e.target.value),
						"aria-label": "Status",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Active & inactive"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "active",
								children: "Active"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "inactive",
								children: "Inactive"
							})
						]
					})
				}),
				localities && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Card, {
					className: "divide-y divide-line",
					children: [localities.data.length === 0 && /* @__PURE__ */ jsx("p", {
						className: "px-4 py-10 text-center text-sm text-ink-400",
						children: "No localities found."
					}), localities.data.map((l) => /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-3 p-4 md:flex-row md:items-start",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "flex flex-wrap items-center gap-2 font-medium text-ink-900",
									children: [l.name, !l.isActive && /* @__PURE__ */ jsx(StatusPill, {
										status: "unpublished",
										className: "normal-case"
									})]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs text-ink-400",
									children: [
										label(l.type),
										l.parent && ` · in ${l.parent}`,
										l.pincode && ` · ${l.pincode}`
									]
								}),
								l.aliases.length > 0 && /* @__PURE__ */ jsx("ul", {
									className: "mt-2 flex flex-wrap gap-1",
									"aria-label": "Aliases",
									children: l.aliases.map((a) => /* @__PURE__ */ jsx("li", {
										className: "rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-600",
										children: a
									}, a))
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ jsxs("span", {
									className: "mr-2 text-sm text-ink-600",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "font-semibold text-ink-900",
											children: l.projects
										}),
										" ",
										l.projects === 1 ? "project" : "projects"
									]
								}),
								/* @__PURE__ */ jsxs(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => setLocalityDialog(l),
									children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
								}),
								/* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => toggleLocality(l),
									children: l.isActive ? "Deactivate" : "Activate"
								}),
								l.projects === 0 && /* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									"aria-label": `Delete ${l.name}`,
									onClick: () => deleteLocality(l),
									children: /* @__PURE__ */ jsx(Trash2, {})
								})
							]
						})]
					}, l.id))]
				}), /* @__PURE__ */ jsx(Pagination, { page: localities })] })
			] }),
			/* @__PURE__ */ createElement(CityDialog, {
				...props,
				key: cityDialog === "new" ? "new" : cityDialog?.id,
				city: cityDialog,
				onClose: () => setCityDialog(null)
			}),
			city && /* @__PURE__ */ createElement(LocalityDialog, {
				...props,
				key: localityDialog === "new" ? "new" : localityDialog?.id,
				locality: localityDialog,
				city,
				onClose: () => setLocalityDialog(null),
				onSaved: (aliasesChanged) => aliasesChanged && setSuggestRematch(true)
			})
		]
	});
}
function CityDialog({ city, onClose, states, districts }) {
	const existing = city && city !== "new" ? city : null;
	const form = useForm({
		name: existing?.name ?? "",
		slug: existing?.slug ?? "",
		state_id: existing?.stateId ?? states[0]?.id ?? "",
		district_id: existing?.districtId ?? "",
		tier: existing?.tier ?? "",
		latitude: existing?.latitude ?? "",
		longitude: existing?.longitude ?? "",
		is_active: existing?.isActive ?? true
	});
	const submit = (e) => {
		e.preventDefault();
		const options = {
			preserveScroll: true,
			onSuccess: onClose
		};
		if (existing) form.put(route("admin.cities.update", existing.id), options);
		else form.post(route("admin.cities.store"), options);
	};
	const remove = () => existing && confirm(`Delete ${existing.name}? This can't be undone.`) && router.delete(route("admin.cities.destroy", existing.id), { onSuccess: onClose });
	return /* @__PURE__ */ jsx(Dialog, {
		open: city !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: existing ? `Edit ${existing.name}` : "Add a city",
			description: "Cities group localities and projects.",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "city-name",
						label: "Name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "city-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-slug",
						label: "URL slug",
						error: form.errors.slug,
						hint: "Leave empty to use the name.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "city-slug",
							value: form.data.slug,
							onChange: (e) => form.setData("slug", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-state",
						label: "State",
						error: form.errors.state_id,
						children: /* @__PURE__ */ jsx(Select, {
							id: "city-state",
							value: form.data.state_id,
							onChange: (e) => form.setData({
								...form.data,
								state_id: Number(e.target.value),
								district_id: ""
							}),
							children: states.map((s) => /* @__PURE__ */ jsx("option", {
								value: s.id,
								children: s.name
							}, s.id))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-district",
						label: "District",
						error: form.errors.district_id,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "city-district",
							value: form.data.district_id,
							onChange: (e) => form.setData("district_id", e.target.value ? Number(e.target.value) : ""),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "—"
							}), districts.filter((d) => d.state_id === form.data.state_id).map((d) => /* @__PURE__ */ jsx("option", {
								value: d.id,
								children: d.name
							}, d.id))]
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-tier",
						label: "Tier",
						error: form.errors.tier,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "city-tier",
							value: form.data.tier,
							onChange: (e) => form.setData("tier", e.target.value ? Number(e.target.value) : ""),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "—"
							}), [
								1,
								2,
								3
							].map((t) => /* @__PURE__ */ jsxs("option", {
								value: t,
								children: ["Tier ", t]
							}, t))]
						})
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 self-end pb-2 text-sm",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.is_active,
							onChange: (e) => form.setData("is_active", e.target.checked),
							className: "size-4 accent-brand-700"
						}), "Active (shown on the site)"]
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-lat",
						label: "Latitude",
						error: form.errors.latitude,
						children: /* @__PURE__ */ jsx(Input, {
							id: "city-lat",
							inputMode: "decimal",
							value: form.data.latitude,
							onChange: (e) => form.setData("latitude", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "city-lng",
						label: "Longitude",
						error: form.errors.longitude,
						children: /* @__PURE__ */ jsx(Input, {
							id: "city-lng",
							inputMode: "decimal",
							value: form.data.longitude,
							onChange: (e) => form.setData("longitude", e.target.value)
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap justify-between gap-2 sm:col-span-2",
						children: [existing && existing.localities === 0 && existing.projects === 0 ? /* @__PURE__ */ jsxs(Button, {
							type: "button",
							variant: "ghost",
							onClick: remove,
							children: [/* @__PURE__ */ jsx(Trash2, {}), " Delete city"]
						}) : /* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing,
							children: existing ? "Save city" : "Add city"
						})]
					})
				]
			})
		})
	});
}
function LocalityDialog({ locality, city, onClose, onSaved, parents, types }) {
	const existing = locality && locality !== "new" ? locality : null;
	const form = useForm(existing ? localityPayload(existing, city.id) : {
		city_id: city.id,
		name: "",
		slug: "",
		locality_type: "locality",
		parent_id: "",
		aliases: [],
		pincode: "",
		latitude: "",
		longitude: "",
		is_active: true
	});
	const [draft, setDraft] = useState("");
	const submit = (e) => {
		e.preventDefault();
		const pending = splitAliases(draft);
		const aliases = [...form.data.aliases, ...pending.filter((a) => !form.data.aliases.includes(a))];
		const aliasesChanged = !existing || aliases.join("|") !== existing.aliases.join("|");
		const options = {
			preserveScroll: true,
			onSuccess: () => {
				onSaved(aliasesChanged);
				onClose();
			}
		};
		form.transform((data) => ({
			...data,
			aliases
		}));
		if (existing) form.put(route("admin.localities.update", existing.id), options);
		else form.post(route("admin.localities.store"), options);
	};
	const aliasError = Object.entries(form.errors).find(([key]) => key.startsWith("aliases"))?.[1];
	return /* @__PURE__ */ jsx(Dialog, {
		open: locality !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: existing ? `Edit ${existing.name}` : `Add a locality to ${city.name}`,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "loc-name",
						label: "Name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "loc-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-slug",
						label: "URL slug",
						error: form.errors.slug,
						hint: "Leave empty to use the name.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "loc-slug",
							value: form.data.slug,
							onChange: (e) => form.setData("slug", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-type",
						label: "Type",
						error: form.errors.locality_type,
						children: /* @__PURE__ */ jsx(Select, {
							id: "loc-type",
							value: form.data.locality_type,
							onChange: (e) => form.setData("locality_type", e.target.value),
							children: types.map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: label(t)
							}, t))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-parent",
						label: "Part of (micro-market)",
						error: form.errors.parent_id,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "loc-parent",
							value: form.data.parent_id,
							onChange: (e) => form.setData("parent_id", e.target.value ? Number(e.target.value) : ""),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "—"
							}), parents.filter((p) => p.id !== existing?.id).map((p) => /* @__PURE__ */ jsx("option", {
								value: p.id,
								children: p.name
							}, p.id))]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "loc-aliases",
							label: "Aliases",
							error: aliasError,
							hint: "Other spellings found in RERA addresses (e.g. “S G Highway”, “Prahladnagar”). Projects are matched to this locality when their address contains the name or an alias. Press Enter or comma to add.",
							children: /* @__PURE__ */ jsx(AliasInput, {
								id: "loc-aliases",
								value: form.data.aliases,
								onChange: (aliases) => form.setData("aliases", aliases),
								draft,
								onDraft: setDraft
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-pincode",
						label: "Pincode",
						error: form.errors.pincode,
						children: /* @__PURE__ */ jsx(Input, {
							id: "loc-pincode",
							inputMode: "numeric",
							maxLength: 6,
							value: form.data.pincode,
							onChange: (e) => form.setData("pincode", e.target.value)
						})
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 self-end pb-2 text-sm",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.is_active,
							onChange: (e) => form.setData("is_active", e.target.checked),
							className: "size-4 accent-brand-700"
						}), "Active (used for matching and filters)"]
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-lat",
						label: "Latitude",
						error: form.errors.latitude,
						children: /* @__PURE__ */ jsx(Input, {
							id: "loc-lat",
							inputMode: "decimal",
							value: form.data.latitude,
							onChange: (e) => form.setData("latitude", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "loc-lng",
						label: "Longitude",
						error: form.errors.longitude,
						children: /* @__PURE__ */ jsx(Input, {
							id: "loc-lng",
							inputMode: "decimal",
							value: form.data.longitude,
							onChange: (e) => form.setData("longitude", e.target.value)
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
							children: existing ? "Save locality" : "Add locality"
						})]
					})
				]
			})
		})
	});
}
var splitAliases = (text) => text.split(",").map((a) => a.trim().replace(/\s+/g, " ")).filter(Boolean);
/** Chip input: Enter / comma adds, Backspace on an empty field removes the last chip, pasted lists are split. */
function AliasInput({ id, value, onChange, draft, onDraft }) {
	const add = (text) => {
		const next = [...value];
		for (const alias of splitAliases(text)) if (!next.some((a) => a.toLowerCase() === alias.toLowerCase())) next.push(alias);
		onChange(next);
		onDraft("");
	};
	const onKeyDown = (e) => {
		if (e.key === "Enter" || e.key === ",") {
			e.preventDefault();
			add(draft);
		} else if (e.key === "Backspace" && draft === "" && value.length > 0) onChange(value.slice(0, -1));
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-h-10 flex-wrap items-center gap-1 rounded-[var(--radius-field)] border border-line bg-surface px-2 py-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100",
		children: [value.map((alias) => /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pl-2 pr-1 text-xs text-brand-900",
			children: [alias, /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "rounded-full p-0.5 hover:bg-brand-100",
				"aria-label": `Remove alias ${alias}`,
				onClick: () => onChange(value.filter((a) => a !== alias)),
				children: /* @__PURE__ */ jsx(X, { className: "size-3" })
			})]
		}, alias)), /* @__PURE__ */ jsx("input", {
			id,
			value: draft,
			onChange: (e) => e.target.value.includes(",") ? add(e.target.value) : onDraft(e.target.value),
			onKeyDown,
			onBlur: () => draft.trim() && add(draft),
			placeholder: value.length ? "" : "Add an alias…",
			className: "min-w-24 flex-1 bg-transparent px-1 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
		})]
	});
}
//#endregion
export { Localities as default };

//# sourceMappingURL=localities-Cz6WwI1S.js.map