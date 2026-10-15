import { i as formatDateTime, n as cn, o as formatPrice } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as Tabs } from "./tabs-PKLyT5T4.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { t as Blockers } from "./blockers-lOlRFolx.js";
import { t as Facts } from "./facts-dPRUNYtB.js";
import { Head, Link, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Archive, ChevronDown, CircleCheck, CircleDashed, ExternalLink, ImagePlus, Pencil, Star, Trash2 } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/projects/edit.tsx
/** Fields RERA keeps current, and fields RERA fills only while empty (ReraProjectSync). */
var RERA_FIELDS = [
	"status",
	"total_units",
	"total_towers",
	"land_area_sqm",
	"open_space_pct"
];
var FILLED_FIELDS = [
	"developer_id",
	"latitude",
	"longitude",
	"pincode",
	"address_line",
	"locality_id"
];
var PROJECT_TYPES = [
	"residential",
	"commercial",
	"mixed_use",
	"plotted",
	"villa",
	"township",
	"industrial",
	"other"
];
var UNIT_TYPES = [
	"apartment",
	"penthouse",
	"duplex",
	"villa",
	"row_house",
	"bungalow",
	"plot",
	"office",
	"shop",
	"showroom",
	"warehouse",
	"other"
];
var label = (v) => v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function ProjectEdit(props) {
	const { project, can, blockers } = props;
	const [tab, setTab] = useState("overview");
	const published = project.publishState === "published";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Project",
		children: [
			/* @__PURE__ */ jsx(Head, { title: project.name }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: project.name,
				description: /* @__PURE__ */ jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Link, {
							href: route("admin.projects.index"),
							className: "text-brand-500 hover:underline",
							children: "Projects"
						}),
						"· ",
						project.city,
						" ",
						/* @__PURE__ */ jsx(StatusPill, { status: project.status }),
						" ",
						/* @__PURE__ */ jsx(StatusPill, { status: project.publishState })
					]
				}),
				actions: project.archived ? can.manage && /* @__PURE__ */ jsx(Button, {
					onClick: () => router.post(route("admin.projects.restore", project.id)),
					children: "Restore project"
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [can.manage && !published && /* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					className: "text-red-700",
					onClick: () => confirm("Archive this project? It disappears from lists and searches; you can restore it later.") && router.post(route("admin.projects.archive", project.id)),
					children: [/* @__PURE__ */ jsx(Archive, {}), " Archive"]
				}), can.publish && (published ? /* @__PURE__ */ jsx(Button, {
					variant: "secondary",
					onClick: () => confirm("Hide this project from the site?") && router.post(route("admin.projects.unpublish", project.id)),
					children: "Unpublish"
				}) : /* @__PURE__ */ jsx(Button, {
					onClick: () => router.post(route("admin.projects.publish", project.id), {}, { preserveScroll: true }),
					disabled: blockers.length > 0,
					children: "Publish"
				}))] })
			}),
			project.archived && /* @__PURE__ */ jsx("p", {
				className: "mb-6 rounded-xl bg-canvas p-4 text-sm text-ink-600",
				children: "This project is archived: hidden from admin lists and the website. Restore it to edit or publish."
			}),
			!published && !project.archived && /* @__PURE__ */ jsx("div", {
				className: "mb-6",
				children: /* @__PURE__ */ jsx(Blockers, { blockers })
			}),
			/* @__PURE__ */ jsx(Completeness, {
				items: props.completeness,
				onGo: setTab
			}),
			/* @__PURE__ */ jsx(Tabs, {
				value: tab,
				onChange: setTab,
				tabs: [
					{
						key: "overview",
						label: "Overview"
					},
					{
						key: "rera",
						label: "RERA"
					},
					{
						key: "configurations",
						label: "Configurations & pricing",
						count: props.configurations.length
					},
					{
						key: "amenities",
						label: "Amenities",
						count: props.amenities.filter((a) => a.selected).length
					},
					{
						key: "media",
						label: "Images",
						count: props.media.length
					},
					{
						key: "activity",
						label: "Activity",
						count: props.activity.length
					}
				]
			}),
			tab === "overview" && /* @__PURE__ */ jsx(OverviewForm, { ...props }),
			tab === "rera" && /* @__PURE__ */ jsx(ReraTab, { ...props }),
			tab === "configurations" && /* @__PURE__ */ jsx(ConfigurationsTab, { ...props }),
			tab === "amenities" && /* @__PURE__ */ jsx(AmenitiesTab, { ...props }),
			tab === "media" && /* @__PURE__ */ jsx(MediaTab, { ...props }),
			tab === "activity" && /* @__PURE__ */ jsx(ActivityTab, { ...props })
		]
	});
}
function OverviewForm({ project, localities, developers, statuses, can }) {
	const form = useForm({
		name: project.name,
		slug: project.slug,
		tagline: project.tagline ?? "",
		description: project.description ?? "",
		developer_id: project.developer_id,
		project_type: project.project_type,
		status: project.status,
		locality_id: project.locality_id,
		address_line: project.address_line ?? "",
		pincode: project.pincode ?? "",
		total_units: project.total_units,
		total_towers: project.total_towers,
		land_area_sqm: project.land_area_sqm,
		open_space_pct: project.open_space_pct,
		latitude: project.latitude,
		longitude: project.longitude,
		max_floors: project.max_floors,
		launch_date: project.launch_date ?? "",
		marketed_possession_date: project.marketed_possession_date ?? ""
	});
	const disabled = !can.manage;
	const submit = (e) => {
		e.preventDefault();
		form.put(route("admin.projects.update", project.id), { preserveScroll: true });
	};
	const num = (v) => v === "" ? null : Number(v);
	return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "grid gap-4 md:grid-cols-2",
		children: [
			/* @__PURE__ */ jsx(Field, {
				id: "name",
				label: "Project name",
				error: form.errors.name,
				children: /* @__PURE__ */ jsx(Input, {
					id: "name",
					value: form.data.name,
					onChange: (e) => form.setData("name", e.target.value),
					disabled
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "slug",
				label: "URL slug",
				error: form.errors.slug,
				hint: `/projects/${form.data.slug}`,
				children: /* @__PURE__ */ jsx(Input, {
					id: "slug",
					value: form.data.slug,
					onChange: (e) => form.setData("slug", e.target.value),
					disabled
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Field, {
					id: "tagline",
					label: "Tagline",
					error: form.errors.tagline,
					children: /* @__PURE__ */ jsx(Input, {
						id: "tagline",
						value: form.data.tagline ?? "",
						onChange: (e) => form.setData("tagline", e.target.value),
						disabled
					})
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Field, {
					id: "description",
					label: "Description",
					error: form.errors.description,
					hint: "Factual, from public material. No superlatives.",
					children: /* @__PURE__ */ jsx(Textarea, {
						id: "description",
						rows: 6,
						value: form.data.description ?? "",
						onChange: (e) => form.setData("description", e.target.value),
						disabled
					})
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "developer_id",
					label: "Developer brand",
					error: form.errors.developer_id,
					children: /* @__PURE__ */ jsxs(Select, {
						id: "developer_id",
						value: form.data.developer_id ?? "",
						onChange: (e) => form.setData("developer_id", num(e.target.value)),
						disabled,
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "— Not mapped —"
						}), developers.map((d) => /* @__PURE__ */ jsx("option", {
							value: d.id,
							children: d.brand_name
						}, d.id))]
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "developer_id"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "locality_id",
					label: "Locality",
					error: form.errors.locality_id,
					children: /* @__PURE__ */ jsxs(Select, {
						id: "locality_id",
						value: form.data.locality_id ?? "",
						onChange: (e) => form.setData("locality_id", num(e.target.value)),
						disabled,
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "—"
						}), localities.map((l) => /* @__PURE__ */ jsx("option", {
							value: l.id,
							children: l.name
						}, l.id))]
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "locality_id"
				})]
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "project_type",
				label: "Project type",
				error: form.errors.project_type,
				children: /* @__PURE__ */ jsx(Select, {
					id: "project_type",
					value: form.data.project_type,
					onChange: (e) => form.setData("project_type", e.target.value),
					disabled,
					children: PROJECT_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
						value: t,
						children: label(t)
					}, t))
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "status",
					label: "Construction status",
					error: form.errors.status,
					children: /* @__PURE__ */ jsx(Select, {
						id: "status",
						value: form.data.status,
						onChange: (e) => form.setData("status", e.target.value),
						disabled,
						children: statuses.map((s) => /* @__PURE__ */ jsx("option", {
							value: s,
							children: label(s)
						}, s))
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "status"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "address_line",
					label: "Address",
					error: form.errors.address_line,
					children: /* @__PURE__ */ jsx(Input, {
						id: "address_line",
						value: form.data.address_line ?? "",
						onChange: (e) => form.setData("address_line", e.target.value),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "address_line"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "pincode",
					label: "PIN code",
					error: form.errors.pincode,
					children: /* @__PURE__ */ jsx(Input, {
						id: "pincode",
						inputMode: "numeric",
						maxLength: 6,
						value: form.data.pincode ?? "",
						onChange: (e) => form.setData("pincode", e.target.value),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "pincode"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "total_units",
					label: "Total units",
					error: form.errors.total_units,
					children: /* @__PURE__ */ jsx(Input, {
						id: "total_units",
						type: "number",
						value: form.data.total_units ?? "",
						onChange: (e) => form.setData("total_units", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "total_units"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "total_towers",
					label: "Towers / blocks",
					error: form.errors.total_towers,
					children: /* @__PURE__ */ jsx(Input, {
						id: "total_towers",
						type: "number",
						value: form.data.total_towers ?? "",
						onChange: (e) => form.setData("total_towers", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "total_towers"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "land_area_sqm",
					label: "Land area (sq m)",
					error: form.errors.land_area_sqm,
					children: /* @__PURE__ */ jsx(Input, {
						id: "land_area_sqm",
						type: "number",
						step: "0.01",
						value: form.data.land_area_sqm ?? "",
						onChange: (e) => form.setData("land_area_sqm", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "land_area_sqm"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "open_space_pct",
					label: "Open space (%)",
					error: form.errors.open_space_pct,
					children: /* @__PURE__ */ jsx(Input, {
						id: "open_space_pct",
						type: "number",
						step: "0.01",
						value: form.data.open_space_pct ?? "",
						onChange: (e) => form.setData("open_space_pct", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "open_space_pct"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "latitude",
					label: "Latitude",
					error: form.errors.latitude,
					children: /* @__PURE__ */ jsx(Input, {
						id: "latitude",
						type: "number",
						step: "0.000001",
						value: form.data.latitude ?? "",
						onChange: (e) => form.setData("latitude", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "latitude"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(Field, {
					id: "longitude",
					label: "Longitude",
					error: form.errors.longitude,
					children: /* @__PURE__ */ jsx(Input, {
						id: "longitude",
						type: "number",
						step: "0.000001",
						value: form.data.longitude ?? "",
						onChange: (e) => form.setData("longitude", num(e.target.value)),
						disabled
					})
				}), /* @__PURE__ */ jsx(ReraNote, {
					project,
					field: "longitude"
				})]
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "max_floors",
				label: "Max floors",
				error: form.errors.max_floors,
				children: /* @__PURE__ */ jsx(Input, {
					id: "max_floors",
					type: "number",
					value: form.data.max_floors ?? "",
					onChange: (e) => form.setData("max_floors", num(e.target.value)),
					disabled
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "launch_date",
				label: "Launch date",
				error: form.errors.launch_date,
				children: /* @__PURE__ */ jsx(Input, {
					id: "launch_date",
					type: "date",
					value: form.data.launch_date ?? "",
					onChange: (e) => form.setData("launch_date", e.target.value),
					disabled
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "marketed_possession_date",
				label: "Possession (as marketed)",
				error: form.errors.marketed_possession_date,
				hint: "The RERA completion date is shown separately.",
				children: /* @__PURE__ */ jsx(Input, {
					id: "marketed_possession_date",
					type: "date",
					value: form.data.marketed_possession_date ?? "",
					onChange: (e) => form.setData("marketed_possession_date", e.target.value),
					disabled
				})
			}),
			can.manage && /* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: form.processing || !form.isDirty,
					children: "Save overview"
				})
			})
		]
	}) }) });
}
/** Where a field's value comes from, and a way back to RERA once it was corrected by hand. */
function ReraNote({ project, field }) {
	const locked = project.lockedFields.includes(field);
	const owned = RERA_FIELDS.includes(field);
	const reraValue = project.reraValues[field];
	if (!owned && !FILLED_FIELDS.includes(field)) return null;
	if (locked) return /* @__PURE__ */ jsxs("p", {
		className: "flex flex-wrap items-center gap-x-2 text-xs text-amber-800",
		children: ["Corrected by hand — RERA imports won't change it.", /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "font-medium text-brand-500 hover:underline",
			onClick: () => router.post(route("admin.projects.unlock", [project.id, field]), {}, { preserveScroll: true }),
			children: owned ? `Use RERA value (${reraValue ?? "—"})` : "Let RERA fill it again"
		})]
	});
	return /* @__PURE__ */ jsx("p", {
		className: "text-xs text-ink-400",
		children: owned ? `From RERA: ${reraValue ?? "—"} · kept in step on every import` : "Filled from RERA while empty"
	});
}
function ReraTab({ rera }) {
	if (!rera) return /* @__PURE__ */ jsx("p", {
		className: "rounded-md bg-amber-50 p-4 text-sm text-amber-900",
		children: "No RERA registration is linked. Only RERA-registered projects can be listed."
	});
	const slug = (title) => "rera-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsxs(CardTitle, {
			className: "flex flex-wrap items-center gap-2",
			children: [
				rera.registrationNumber,
				" ",
				/* @__PURE__ */ jsx(StatusPill, { status: rera.reviewState })
			]
		}), /* @__PURE__ */ jsxs(CardDescription, {
			className: "flex flex-wrap gap-3",
			children: [/* @__PURE__ */ jsx("span", { children: "Everything imported from the RERA portal (no documents). Read-only here: each import refreshes it. To correct a value for the website, edit it on the Overview tab — the field is then locked against imports." }), /* @__PURE__ */ jsxs("a", {
				href: rera.sourceUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "inline-flex items-center gap-1 text-brand-500 hover:underline",
				children: ["Official page ", /* @__PURE__ */ jsx(ExternalLink, { className: "size-3" })]
			})]
		})] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsx("nav", {
			"aria-label": "RERA sections",
			className: "flex flex-wrap gap-2",
			children: rera.sections.map((section) => /* @__PURE__ */ jsxs("a", {
				href: `#${slug(section.title)}`,
				className: "rounded-full border border-line px-3 py-1 text-xs text-ink-600 hover:border-brand-500 hover:text-brand-700",
				children: [section.title, "rows" in section && /* @__PURE__ */ jsx("span", {
					className: "ml-1 text-ink-400",
					children: section.rows.length
				})]
			}, section.title))
		}) })] }), rera.sections.map((section) => /* @__PURE__ */ jsxs(Card, {
			id: slug(section.title),
			className: "scroll-mt-20",
			children: [/* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, {
				className: "text-base",
				children: section.title
			}) }), /* @__PURE__ */ jsx(CardContent, { children: "facts" in section ? /* @__PURE__ */ jsx(Facts, { facts: section.facts }) : /* @__PURE__ */ jsx(ReraTable, { section }) })]
		}, section.title))]
	});
}
var PAGE_SIZE = 50;
function ReraTable({ section }) {
	const [query, setQuery] = useState("");
	const [page, setPage] = useState(0);
	const needle = query.trim().toLowerCase();
	const rows = needle ? section.rows.filter((row) => Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(needle))) : section.rows;
	const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
	const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [
			section.searchable && /* @__PURE__ */ jsx(Input, {
				type: "search",
				placeholder: "Search units, e.g. A-302, booked, Shop",
				value: query,
				onChange: (e) => {
					setQuery(e.target.value);
					setPage(0);
				},
				className: "max-w-sm",
				"aria-label": `Search ${section.title}`
			}),
			/* @__PURE__ */ jsx("div", {
				className: "overflow-x-auto rounded-md border border-line",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "bg-canvas text-xs uppercase tracking-wide text-ink-400",
						children: /* @__PURE__ */ jsx("tr", { children: section.columns.map((c) => /* @__PURE__ */ jsx("th", {
							className: "whitespace-nowrap px-3 py-2 font-medium",
							children: c.label
						}, c.key)) })
					}), /* @__PURE__ */ jsx("tbody", {
						className: "divide-y divide-line",
						children: visible.map((row, i) => /* @__PURE__ */ jsx("tr", { children: section.columns.map((c) => /* @__PURE__ */ jsx("td", {
							className: cn("px-3 py-2 align-top", typeof row[c.key] === "number" && "tabular-nums"),
							children: row[c.key] ?? "—"
						}, c.key)) }, i))
					})]
				})
			}),
			rows.length > PAGE_SIZE && /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-3 text-sm text-ink-600",
				children: [
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "secondary",
						size: "sm",
						disabled: page === 0,
						onClick: () => setPage(page - 1),
						children: "Previous"
					}),
					/* @__PURE__ */ jsxs("span", { children: [
						page * PAGE_SIZE + 1,
						"–",
						Math.min(rows.length, (page + 1) * PAGE_SIZE),
						" of ",
						rows.length
					] }),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "secondary",
						size: "sm",
						disabled: page >= pages - 1,
						onClick: () => setPage(page + 1),
						children: "Next"
					})
				]
			})
		]
	});
}
var emptyConfig = {
	unit_type: "apartment",
	bhk: 3,
	label: "3 BHK Apartment",
	carpet_sqft_min: null,
	carpet_sqft_max: null,
	builtup_sqft: null,
	super_builtup_sqft: null,
	total_units: null,
	available_units: null,
	price_on_request: false,
	price_min: null,
	price_max: null,
	price_per_sqft: null,
	source_kind: "developer_document"
};
function ConfigurationsTab({ project, configurations, can }) {
	const [editing, setEditing] = useState(null);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-sm text-ink-600",
				children: [
					"Search uses these: ",
					project.priceSummary.bhk.length ? `${project.priceSummary.bhk.join(", ")} BHK` : "no BHK yet",
					" ·",
					" ",
					project.priceSummary.onRequest ? "price on request" : project.priceSummary.min ? `${formatPrice(Number(project.priceSummary.min))} – ${formatPrice(Number(project.priceSummary.max))}` : "no price yet"
				]
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "divide-y divide-line",
				children: [configurations.length === 0 && /* @__PURE__ */ jsx("p", {
					className: "p-5 text-sm text-ink-400",
					children: "No configurations yet. Add unit types from the brochure or price sheet."
				}), configurations.map((c) => /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "font-medium text-ink-900",
						children: c.label
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-xs text-ink-400",
						children: [
							c.carpet_sqft_min ? `${c.carpet_sqft_min}${c.carpet_sqft_max ? `–${c.carpet_sqft_max}` : ""} sq ft carpet · ` : "",
							c.price_on_request ? "Price on request" : c.price_min ? `${formatPrice(c.price_min)}${c.price_max ? ` – ${formatPrice(c.price_max)}` : ""}` : "No price",
							c.total_units ? ` · ${c.total_units} units` : ""
						]
					})] }), can.manage && /* @__PURE__ */ jsxs("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setEditing(c),
							children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
						}), /* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => confirm(`Remove ${c.label}?`) && router.delete(route("admin.projects.configurations.destroy", [project.id, c.id]), { preserveScroll: true }),
							children: [/* @__PURE__ */ jsx(Trash2, {}), " Remove"]
						})]
					})]
				}, c.id))]
			}),
			can.manage && /* @__PURE__ */ jsx(Button, {
				variant: "secondary",
				onClick: () => setEditing(emptyConfig),
				children: "Add configuration"
			}),
			editing && /* @__PURE__ */ jsx(ConfigurationDialog, {
				projectId: project.id,
				config: editing,
				onClose: () => setEditing(null)
			})
		]
	});
}
function ConfigurationDialog({ projectId, config, onClose }) {
	const form = useForm({ ...config });
	const num = (v) => v === "" ? null : Number(v);
	const submit = (e) => {
		e.preventDefault();
		const options = {
			preserveScroll: true,
			onSuccess: onClose
		};
		if (config.id) form.put(route("admin.projects.configurations.update", [projectId, config.id]), options);
		else form.post(route("admin.projects.configurations.store", projectId), options);
	};
	const numberField = (key, text, hint) => /* @__PURE__ */ jsx(Field, {
		id: `cfg-${key}`,
		label: text,
		error: form.errors[key],
		hint,
		children: /* @__PURE__ */ jsx(Input, {
			id: `cfg-${key}`,
			type: "number",
			step: "any",
			value: form.data[key] ?? "",
			onChange: (e) => form.setData(key, num(e.target.value))
		})
	});
	return /* @__PURE__ */ jsx(Dialog, {
		open: true,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: config.id ? `Edit ${config.label}` : "Add configuration",
			className: "sm:max-w-2xl",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "cfg-unit_type",
						label: "Unit type",
						error: form.errors.unit_type,
						children: /* @__PURE__ */ jsx(Select, {
							id: "cfg-unit_type",
							value: form.data.unit_type,
							onChange: (e) => form.setData("unit_type", e.target.value),
							children: UNIT_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: label(t)
							}, t))
						})
					}),
					numberField("bhk", "BHK", "e.g. 2, 2.5, 3 — blank for plots / commercial"),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "cfg-label",
							label: "Label",
							error: form.errors.label,
							children: /* @__PURE__ */ jsx(Input, {
								id: "cfg-label",
								value: form.data.label,
								onChange: (e) => form.setData("label", e.target.value)
							})
						})
					}),
					numberField("carpet_sqft_min", "Carpet area from (sq ft)"),
					numberField("carpet_sqft_max", "Carpet area to (sq ft)"),
					numberField("builtup_sqft", "Built-up (sq ft)"),
					numberField("super_builtup_sqft", "Super built-up (sq ft)"),
					numberField("total_units", "Units of this type"),
					numberField("available_units", "Available units"),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm sm:col-span-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.price_on_request,
							onChange: (e) => form.setData("price_on_request", e.target.checked),
							className: "size-4 accent-brand-700"
						}), "Price on request"]
					}),
					!form.data.price_on_request && /* @__PURE__ */ jsxs(Fragment, { children: [
						numberField("price_min", "Price from (₹)"),
						numberField("price_max", "Price to (₹)"),
						numberField("price_per_sqft", "Price per sq ft (₹)")
					] }),
					/* @__PURE__ */ jsx(Field, {
						id: "cfg-source",
						label: "Source",
						error: form.errors.source_kind,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "cfg-source",
							value: form.data.source_kind,
							onChange: (e) => form.setData("source_kind", e.target.value),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "developer_document",
									children: "Developer document (brochure / price sheet)"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "public_source",
									children: "Public source"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "admin_entry",
									children: "Admin entry"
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
							children: "Save"
						})]
					})
				]
			})
		})
	});
}
function AmenitiesTab({ project, amenities, can }) {
	const [selected, setSelected] = useState(amenities.filter((a) => a.selected).map((a) => a.id));
	const groups = Object.entries(amenities.reduce((acc, a) => {
		(acc[a.category] ??= []).push(a);
		return acc;
	}, {}));
	const toggle = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
	return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
		className: "space-y-5",
		children: [groups.map(([category, items]) => /* @__PURE__ */ jsxs("fieldset", { children: [/* @__PURE__ */ jsx("legend", {
			className: "mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400",
			children: label(category)
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap gap-2",
			children: items.map((a) => /* @__PURE__ */ jsxs("label", {
				className: cn("flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm", selected.includes(a.id) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line bg-surface text-ink-600"),
				children: [
					/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						className: "sr-only",
						checked: selected.includes(a.id),
						onChange: () => toggle(a.id),
						disabled: !can.manage
					}),
					a.name,
					a.fromRera && /* @__PURE__ */ jsx("span", {
						className: "text-[10px] font-semibold text-ink-400",
						children: "RERA"
					})
				]
			}, a.id))
		})] }, category)), can.manage && /* @__PURE__ */ jsx(Button, {
			onClick: () => router.put(route("admin.projects.amenities.update", project.id), { amenity_ids: selected }, { preserveScroll: true }),
			children: "Save amenities"
		})]
	}) });
}
var COLLECTIONS = [
	"gallery",
	"exterior",
	"interior",
	"amenity",
	"master_plan",
	"layout_plan",
	"floor_plan",
	"construction",
	"sample_flat",
	"location_map"
];
/**
* Images, section by section. The cover is a single image — whichever one is marked primary —
* and every other section takes as many as you like.
*/
function MediaTab({ project, media, can }) {
	const [section, setSection] = useState("gallery");
	const cover = media.find((m) => m.isPrimary) ?? null;
	const groups = COLLECTIONS.map((c) => ({
		collection: c,
		items: media.filter((m) => m.collection === c)
	})).filter((g) => g.items.length > 0 || g.collection === section);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Cover image" }), /* @__PURE__ */ jsx(CardDescription, { children: "One image. It is what the project card, the search results and the page header use." })] }), /* @__PURE__ */ jsxs(CardContent, {
				className: "flex flex-col gap-4 sm:flex-row sm:items-start",
				children: [cover ? /* @__PURE__ */ jsx("img", {
					src: cover.url,
					alt: cover.caption ?? project.name,
					className: "aspect-[4/3] w-full max-w-[280px] rounded-[var(--radius-card)] border border-line object-cover"
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid aspect-[4/3] w-full max-w-[280px] place-items-center rounded-[var(--radius-card)] border border-dashed border-line bg-canvas text-sm text-ink-400",
					children: "No cover yet"
				}), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1 text-sm text-ink-600",
					children: [cover ? /* @__PURE__ */ jsxs("p", { children: [
						"Taken from ",
						/* @__PURE__ */ jsx("span", {
							className: "font-medium text-ink-900",
							children: label(cover.collection)
						}),
						". To change it, use “Make cover” on any image below."
					] }) : /* @__PURE__ */ jsx("p", { children: "Upload an image below, then press “Make cover” on the one buyers should see first." }), can.manage && /* @__PURE__ */ jsx(UploadForm, {
						project,
						collection: "gallery",
						compact: true
					})]
				})]
			})] }),
			can.manage && /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Add images" }), /* @__PURE__ */ jsx(CardDescription, { children: "Developer-supplied or licensed images only — never files downloaded from the RERA portal. JPG, PNG or WebP, at least 600 × 400, up to 8 MB. Pick the section first; you can select many files at once." })] }), /* @__PURE__ */ jsxs(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1.5",
					role: "group",
					"aria-label": "Section",
					children: COLLECTIONS.map((c) => /* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-pressed": section === c,
						onClick: () => setSection(c),
						className: cn("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors", section === c ? "border-brand-700 bg-brand-700 font-semibold text-canvas" : "border-ink-900/12 text-ink-600 hover:border-brand-500"),
						children: [label(c), /* @__PURE__ */ jsx("span", {
							className: cn("text-xs", section === c ? "text-canvas/70" : "text-ink-400"),
							children: media.filter((m) => m.collection === c).length
						})]
					}, c))
				}), /* @__PURE__ */ jsx(UploadForm, {
					project,
					collection: section
				})]
			})] }),
			media.length === 0 ? /* @__PURE__ */ jsx(Card, {
				className: "p-6 text-sm text-ink-600",
				children: "No images yet. A project needs at least one before it can be published."
			}) : groups.filter((g) => g.items.length > 0).map((group) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("h3", {
				className: "mb-2 flex items-baseline gap-2 text-sm font-semibold uppercase tracking-wider text-ink-400",
				children: [
					label(group.collection),
					" ",
					/* @__PURE__ */ jsxs("span", {
						className: "text-xs normal-case text-ink-400",
						children: [
							"(",
							group.items.length,
							")"
						]
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4",
				children: group.items.map((m) => /* @__PURE__ */ jsxs("figure", {
					className: "overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface",
					children: [/* @__PURE__ */ jsx("img", {
						src: m.url,
						alt: m.caption ?? project.name,
						className: "aspect-[4/3] w-full object-cover",
						loading: "lazy"
					}), /* @__PURE__ */ jsxs("figcaption", {
						className: "flex items-center justify-between gap-2 p-2 text-xs",
						children: [/* @__PURE__ */ jsx("span", {
							className: "truncate text-ink-600",
							children: m.isPrimary ? /* @__PURE__ */ jsx("span", {
								className: "font-semibold text-brand-700",
								children: "Cover"
							}) : label(m.collection)
						}), can.manage && /* @__PURE__ */ jsxs("span", {
							className: "flex shrink-0 gap-1",
							children: [!m.isPrimary && /* @__PURE__ */ jsx("button", {
								onClick: () => router.post(route("admin.projects.media.primary", [project.id, m.id]), {}, { preserveScroll: true }),
								title: "Make this the cover",
								"aria-label": "Make cover",
								className: "text-ink-400 hover:text-brand-700",
								children: /* @__PURE__ */ jsx(Star, { className: "size-4" })
							}), /* @__PURE__ */ jsx("button", {
								onClick: () => confirm("Delete this image?") && router.delete(route("admin.projects.media.destroy", [project.id, m.id]), { preserveScroll: true }),
								"aria-label": "Delete",
								className: "text-ink-400 hover:text-red-600",
								children: /* @__PURE__ */ jsx(Trash2, { className: "size-4" })
							})]
						})]
					})]
				}, m.id))
			})] }, group.collection))
		]
	});
}
/** One upload, into one section. `compact` is the small version next to the cover. */
function UploadForm({ project, collection, compact = false }) {
	const form = useForm({
		files: [],
		collection,
		source_kind: "developer_document",
		caption: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.transform((d) => ({
			...d,
			collection
		}));
		form.post(route("admin.projects.media.store", project.id), {
			preserveScroll: true,
			forceFormData: true,
			onSuccess: () => form.reset("files", "caption")
		});
	};
	const fileErrors = Object.entries(form.errors).filter(([k]) => k.startsWith("files"));
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: cn("grid gap-3", compact ? "mt-4" : "md:grid-cols-[2fr_1fr_1fr_auto] md:items-end"),
		children: [
			/* @__PURE__ */ jsx(Field, {
				id: `files-${collection}-${compact}`,
				label: compact ? "Upload an image for the cover" : "Images",
				children: /* @__PURE__ */ jsx(Input, {
					id: `files-${collection}-${compact}`,
					type: "file",
					multiple: !compact,
					accept: "image/jpeg,image/png,image/webp",
					onChange: (e) => form.setData("files", Array.from(e.target.files ?? [])),
					className: "pt-2"
				})
			}),
			!compact && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Field, {
				id: `caption-${collection}`,
				label: "Caption (optional)",
				children: /* @__PURE__ */ jsx(Input, {
					id: `caption-${collection}`,
					value: form.data.caption,
					onChange: (e) => form.setData("caption", e.target.value)
				})
			}), /* @__PURE__ */ jsx(Field, {
				id: `source-${collection}`,
				label: "Source",
				children: /* @__PURE__ */ jsxs(Select, {
					id: `source-${collection}`,
					value: form.data.source_kind,
					onChange: (e) => form.setData("source_kind", e.target.value),
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "developer_document",
							children: "From developer"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "licensed_provider",
							children: "Licensed"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "admin_entry",
							children: "Own photo"
						})
					]
				})
			})] }),
			/* @__PURE__ */ jsxs(Button, {
				type: "submit",
				disabled: form.processing || form.data.files.length === 0,
				children: [
					/* @__PURE__ */ jsx(ImagePlus, {}),
					" ",
					compact ? "Upload" : `Upload to ${label(collection)}`
				]
			}),
			fileErrors.map(([k, v]) => /* @__PURE__ */ jsx("p", {
				className: "text-xs text-red-600 md:col-span-4",
				children: v
			}, k))
		]
	});
}
/**
* What this project still needs, grouped the way the tabs are. Shown when the editor opens so the
* desk can see the gaps before hunting through five tabs.
*/
function Completeness({ items, onGo }) {
	const [open, setOpen] = useState(false);
	const missing = items.filter((i) => !i.done);
	const done = items.length - missing.length;
	const pct = Math.round(done / Math.max(1, items.length) * 100);
	const TAB_FOR = {
		Overview: "overview",
		RERA: "rera",
		Configurations: "configurations",
		Amenities: "amenities",
		Images: "media"
	};
	return /* @__PURE__ */ jsxs(Card, {
		className: "mb-6 overflow-hidden",
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			"aria-expanded": open,
			onClick: () => setOpen(!open),
			className: "flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-canvas sm:p-5",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: "flex flex-wrap items-baseline gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-semibold text-ink-900",
							children: missing.length === 0 ? "Everything we ask for is filled in" : `${missing.length} things still missing`
						}), /* @__PURE__ */ jsxs("span", {
							className: "text-sm text-ink-400",
							children: [
								done,
								" of ",
								items.length,
								" complete"
							]
						})]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-900/[0.07]",
						children: /* @__PURE__ */ jsx("span", {
							className: "block h-full rounded-full bg-brand-700 transition-[width] duration-700",
							style: { width: `${pct}%` }
						})
					}),
					!open && missing.length > 0 && /* @__PURE__ */ jsxs("span", {
						className: "mt-2 block truncate text-xs text-ink-400",
						children: [missing.slice(0, 5).map((m) => m.label).join(" · "), missing.length > 5 && ` · +${missing.length - 5} more`]
					})
				]
			}), /* @__PURE__ */ jsx(ChevronDown, {
				className: cn("size-5 shrink-0 text-ink-400 transition-transform duration-300", open && "rotate-180"),
				"aria-hidden": true
			})]
		}), open && /* @__PURE__ */ jsx("div", {
			className: "grid gap-x-8 gap-y-1.5 border-t border-line p-4 sm:grid-cols-2 sm:p-5",
			children: items.map((item) => /* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-2.5 py-1",
				children: [item.done ? /* @__PURE__ */ jsx(CircleCheck, {
					className: "mt-0.5 size-4 shrink-0 text-emerald-600",
					"aria-hidden": true
				}) : /* @__PURE__ */ jsx(CircleDashed, {
					className: cn("mt-0.5 size-4 shrink-0", item.required ? "text-amber-600" : "text-ink-400"),
					"aria-hidden": true
				}), /* @__PURE__ */ jsxs("span", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => onGo(TAB_FOR[item.group] ?? "overview"),
						className: cn("text-left text-sm hover:underline", item.done ? "text-ink-600" : "font-medium text-ink-900"),
						children: item.label
					}), /* @__PURE__ */ jsxs("span", {
						className: "block text-xs text-ink-400",
						children: [
							item.group,
							item.required && " · required to publish",
							!item.done && item.hint ? ` · ${item.hint}` : ""
						]
					})]
				})]
			}, `${item.group}-${item.label}`))
		})]
	});
}
/** Who did what to this project, its configurations and its images. */
function ActivityTab({ activity }) {
	if (activity.length === 0) return /* @__PURE__ */ jsx(Card, {
		className: "p-6 text-sm text-ink-600",
		children: "Nothing has been recorded against this project yet."
	});
	return /* @__PURE__ */ jsx(Card, {
		className: "divide-y divide-line",
		children: activity.map((a) => /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-4",
			children: [/* @__PURE__ */ jsx("p", {
				className: "w-44 shrink-0 text-xs text-ink-400",
				children: formatDateTime(a.at)
			}), /* @__PURE__ */ jsxs("p", {
				className: "min-w-0 flex-1 text-sm text-ink-900",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "font-medium",
						children: a.actor
					}),
					" ",
					label(a.action).toLowerCase(),
					a.subject && /* @__PURE__ */ jsxs("span", {
						className: "text-ink-600",
						children: [" a ", a.subject]
					}),
					a.fields.length > 0 && /* @__PURE__ */ jsx("span", {
						className: "block text-xs text-ink-400",
						children: a.fields.join(", ")
					})
				]
			})]
		}, a.id))
	});
}
//#endregion
export { ProjectEdit as default };

//# sourceMappingURL=edit-DSDdmYKv.js.map