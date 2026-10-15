import { n as cn, r as formatDate } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowLeft, ArrowRight, Check, CircleAlert, DatabaseZap, ExternalLink, Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
//#region resources/js/pages/admin/projects/new.tsx
var label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
var STEPS = [
	"RERA number",
	"Project",
	"Where",
	"Size"
];
/** Which step a field lives on, so a rejected save lands back where the problem is. */
var FIELD_STEP = {
	name: 1,
	developer_id: 1,
	new_developer: 1,
	project_type: 1,
	status: 1,
	city_id: 2,
	locality_id: 2,
	address_line: 2,
	pincode: 2,
	total_units: 3,
	total_towers: 3
};
function NewProject({ city, cities, localities, developers, types, statuses, lookup, addedToday }) {
	const { errors } = usePage().props;
	const [step, setStep] = useState(0);
	const [rera, setRera] = useState("");
	const [addingDeveloper, setAddingDeveloper] = useState(false);
	const lastLookup = useRef("");
	const problems = Object.entries(errors).filter(([, message]) => !!message);
	const form = useForm({
		name: "",
		developer_id: "",
		new_developer: "",
		project_type: types[0] ?? "residential",
		status: "upcoming",
		city_id: city,
		locality_id: "",
		address_line: "",
		pincode: "",
		total_units: "",
		total_towers: "",
		registration_number: "",
		again: false
	});
	useEffect(() => {
		if (rera.trim() === lastLookup.current) return;
		const timer = setTimeout(() => {
			lastLookup.current = rera.trim();
			router.reload({
				only: ["lookup"],
				data: { rera: rera.trim() || void 0 }
			});
		}, 350);
		return () => clearTimeout(timer);
	}, [rera]);
	const chooseCity = (id) => {
		form.setData((d) => ({
			...d,
			city_id: id,
			locality_id: ""
		}));
		router.reload({
			only: ["localities"],
			data: { city: id }
		});
	};
	const submit = (again) => (e) => {
		e.preventDefault();
		form.transform((d) => ({
			...d,
			again,
			registration_number: rera.trim()
		}));
		form.post(route("admin.projects.store"), { onError: (failed) => {
			const first = Object.keys(failed).map((field) => FIELD_STEP[field]).filter((n) => n !== void 0).sort()[0];
			if (first !== void 0) setStep(first);
		} });
	};
	const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
	const back = () => setStep((s) => Math.max(0, s - 1));
	const canContinue = step === 0 || (step === 1 ? form.data.name.trim().length > 1 : true);
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Add a project",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Add a project" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Add a project",
				description: "Start with the RERA number — if GujRERA has it we import the record instead of typing it again.",
				actions: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					asChild: true,
					children: /* @__PURE__ */ jsx(Link, {
						href: route("admin.data-entry.index"),
						children: "Data entry desk"
					})
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-5 lg:grid-cols-[1fr_280px]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("ol", {
						className: "mb-5 flex flex-wrap gap-1.5",
						"aria-label": "Steps",
						children: STEPS.map((s, i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => i <= step && setStep(i),
							"aria-current": i === step ? "step" : void 0,
							disabled: i > step,
							className: cn("inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors", i === step ? "bg-brand-700 text-canvas" : i < step ? "bg-brand-50 text-brand-700" : "text-ink-400"),
							children: [/* @__PURE__ */ jsx("span", {
								className: "grid size-5 place-items-center rounded-full bg-black/10 text-[11px]",
								children: i < step ? /* @__PURE__ */ jsx(Check, {
									className: "size-3",
									"aria-hidden": true
								}) : i + 1
							}), s]
						}) }, s))
					}), /* @__PURE__ */ jsxs(Card, {
						className: "p-5 sm:p-6",
						children: [
							step === 0 && /* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsx(Field, {
										id: "rera",
										label: "RERA registration number or GujRERA link",
										hint: "Paste either. We check what we have already imported, then the scraped GujRERA rows.",
										children: /* @__PURE__ */ jsxs("div", {
											className: "relative",
											children: [/* @__PURE__ */ jsx(Search, {
												className: "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400",
												"aria-hidden": true
											}), /* @__PURE__ */ jsx(Input, {
												id: "rera",
												autoFocus: true,
												value: rera,
												onChange: (e) => setRera(e.target.value),
												placeholder: "PR/GJ/AHMEDABAD/… or https://gujrera.gujarat.gov.in/…",
												className: "pl-10"
											})]
										})
									}),
									/* @__PURE__ */ jsx(LookupResult, { lookup }),
									/* @__PURE__ */ jsxs("div", {
										className: "flex flex-wrap justify-end gap-2",
										children: [/* @__PURE__ */ jsx(Button, {
											type: "button",
											variant: "ghost",
											onClick: next,
											children: "No RERA number yet — type it in"
										}), lookup?.state !== "imported" && /* @__PURE__ */ jsxs(Button, {
											type: "button",
											onClick: next,
											children: ["Continue ", /* @__PURE__ */ jsx(ArrowRight, {})]
										})]
									})
								]
							}),
							step === 1 && /* @__PURE__ */ jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ jsx("div", {
										className: "sm:col-span-2",
										children: /* @__PURE__ */ jsx(Field, {
											id: "name",
											label: "Project name",
											error: errors.name,
											children: /* @__PURE__ */ jsx(Input, {
												id: "name",
												autoFocus: true,
												value: form.data.name,
												onChange: (e) => form.setData("name", e.target.value),
												onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), next()),
												required: true
											})
										})
									}),
									/* @__PURE__ */ jsx("div", {
										className: "sm:col-span-2",
										children: /* @__PURE__ */ jsx(Field, {
											id: "developer_id",
											label: "Developer brand",
											error: errors.developer_id ?? errors.new_developer,
											hint: "Not listed yet? Add the brand here — a reviewer maps it to the RERA promoter later.",
											children: addingDeveloper ? /* @__PURE__ */ jsxs("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ jsx(Input, {
													id: "new_developer",
													autoFocus: true,
													value: form.data.new_developer,
													onChange: (e) => form.setData("new_developer", e.target.value),
													placeholder: "New brand name"
												}), /* @__PURE__ */ jsx(Button, {
													type: "button",
													variant: "ghost",
													onClick: () => {
														setAddingDeveloper(false);
														form.setData("new_developer", "");
													},
													children: "Pick existing"
												})]
											}) : /* @__PURE__ */ jsxs("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ jsxs(Select, {
													id: "developer_id",
													value: form.data.developer_id,
													onChange: (e) => form.setData("developer_id", e.target.value),
													children: [/* @__PURE__ */ jsx("option", {
														value: "",
														children: "— Not known yet —"
													}), developers.map((d) => /* @__PURE__ */ jsx("option", {
														value: d.value,
														children: d.label
													}, d.value))]
												}), /* @__PURE__ */ jsxs(Button, {
													type: "button",
													variant: "secondary",
													onClick: () => setAddingDeveloper(true),
													children: [/* @__PURE__ */ jsx(Plus, {}), " New"]
												})]
											})
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										id: "project_type",
										label: "Property type",
										error: errors.project_type,
										children: /* @__PURE__ */ jsx(Select, {
											id: "project_type",
											value: form.data.project_type,
											onChange: (e) => form.setData("project_type", e.target.value),
											children: types.map((t) => /* @__PURE__ */ jsx("option", {
												value: t,
												children: label(t)
											}, t))
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										id: "status",
										label: "Construction status",
										error: errors.status,
										children: /* @__PURE__ */ jsx(Select, {
											id: "status",
											value: form.data.status,
											onChange: (e) => form.setData("status", e.target.value),
											children: statuses.map((s) => /* @__PURE__ */ jsx("option", {
												value: s,
												children: label(s)
											}, s))
										})
									})
								]
							}),
							step === 2 && /* @__PURE__ */ jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ jsx(Field, {
										id: "city_id",
										label: "City",
										error: errors.city_id,
										children: /* @__PURE__ */ jsx(Select, {
											id: "city_id",
											autoFocus: true,
											value: form.data.city_id,
											onChange: (e) => chooseCity(Number(e.target.value)),
											children: cities.map((c) => /* @__PURE__ */ jsx("option", {
												value: c.id,
												children: c.name
											}, c.id))
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										id: "locality_id",
										label: "Area",
										error: errors.locality_id,
										children: /* @__PURE__ */ jsxs(Select, {
											id: "locality_id",
											value: form.data.locality_id,
											onChange: (e) => form.setData("locality_id", e.target.value),
											children: [/* @__PURE__ */ jsx("option", {
												value: "",
												children: "— Not known yet —"
											}), localities.map((l) => /* @__PURE__ */ jsx("option", {
												value: l.id,
												children: l.name
											}, l.id))]
										})
									}),
									/* @__PURE__ */ jsx("div", {
										className: "sm:col-span-2",
										children: /* @__PURE__ */ jsx(Field, {
											id: "address_line",
											label: "Address",
											error: errors.address_line,
											children: /* @__PURE__ */ jsx(Input, {
												id: "address_line",
												value: form.data.address_line,
												onChange: (e) => form.setData("address_line", e.target.value),
												onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), next())
											})
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										id: "pincode",
										label: "Pincode",
										error: errors.pincode,
										children: /* @__PURE__ */ jsx(Input, {
											id: "pincode",
											inputMode: "numeric",
											value: form.data.pincode,
											onChange: (e) => form.setData("pincode", e.target.value)
										})
									})
								]
							}),
							step === 3 && /* @__PURE__ */ jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ jsx(Field, {
										id: "total_units",
										label: "Total units",
										error: errors.total_units,
										children: /* @__PURE__ */ jsx(Input, {
											id: "total_units",
											type: "number",
											min: 0,
											autoFocus: true,
											value: form.data.total_units,
											onChange: (e) => form.setData("total_units", e.target.value)
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										id: "total_towers",
										label: "Towers / blocks",
										error: errors.total_towers,
										children: /* @__PURE__ */ jsx(Input, {
											id: "total_towers",
											type: "number",
											min: 0,
											value: form.data.total_towers,
											onChange: (e) => form.setData("total_towers", e.target.value)
										})
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-ink-400 sm:col-span-2",
										children: "Everything else — pricing, configurations, amenities, images — is on the project editor. The draft is not published until a reviewer checks it."
									})
								]
							}),
							problems.length > 0 && /* @__PURE__ */ jsxs("div", {
								className: "mt-5 rounded-[var(--radius-field)] border border-red-200 bg-red-50 p-3 text-sm text-red-800",
								role: "alert",
								children: [/* @__PURE__ */ jsx("p", {
									className: "font-semibold",
									children: "This could not be saved:"
								}), /* @__PURE__ */ jsx("ul", {
									className: "mt-1 list-disc pl-5",
									children: problems.map(([field, message]) => /* @__PURE__ */ jsx("li", { children: message }, field))
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4",
								children: [/* @__PURE__ */ jsxs(Button, {
									type: "button",
									variant: "ghost",
									onClick: back,
									disabled: step === 0,
									children: [/* @__PURE__ */ jsx(ArrowLeft, {}), " Back"]
								}), step < STEPS.length - 1 ? /* @__PURE__ */ jsxs(Button, {
									type: "button",
									onClick: next,
									disabled: !canContinue,
									children: ["Next ", /* @__PURE__ */ jsx(ArrowRight, {})]
								}) : /* @__PURE__ */ jsxs("span", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ jsx(Button, {
										type: "button",
										variant: "secondary",
										disabled: form.processing,
										onClick: submit(true),
										children: "Save & add another"
									}), /* @__PURE__ */ jsx(Button, {
										type: "button",
										disabled: form.processing,
										onClick: submit(false),
										children: "Save & open editor"
									})]
								})]
							})
						]
					})]
				}), /* @__PURE__ */ jsx("aside", {
					className: "min-w-0",
					children: /* @__PURE__ */ jsxs(Card, {
						className: "p-4",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-ink-400",
							children: "Added today"
						}), addedToday.length === 0 ? /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-ink-400",
							children: "Nothing yet today."
						}) : /* @__PURE__ */ jsx("ul", {
							className: "mt-2 divide-y divide-line text-sm",
							children: addedToday.map((p) => /* @__PURE__ */ jsxs("li", {
								className: "py-2",
								children: [/* @__PURE__ */ jsx(Link, {
									href: route("admin.projects.edit", p.id),
									className: "font-medium text-brand-700 hover:underline",
									children: p.name
								}), /* @__PURE__ */ jsx("span", {
									className: "block text-xs text-ink-400",
									children: formatDate(p.at)
								})]
							}, p.id))
						})]
					})
				})]
			})
		]
	});
}
/** What the RERA box found: already ours, waiting in the scraped rows, or nowhere. */
function LookupResult({ lookup }) {
	if (!lookup) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-ink-400",
		children: "Type at least four characters of the number."
	});
	if (lookup.state === "imported") return /* @__PURE__ */ jsxs(Card, {
		className: "border-brand-500 bg-brand-50 p-4",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "flex flex-wrap items-center gap-2 font-semibold text-ink-900",
				children: ["Already on PUNJIRAM ", /* @__PURE__ */ jsx(StatusPill, { status: lookup.publishState })]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-sm text-ink-600",
				children: [
					lookup.registrationNumber,
					" is ",
					lookup.projectName,
					". Don't add it twice — open it and fill in what is missing."
				]
			}),
			/* @__PURE__ */ jsx(Button, {
				className: "mt-3",
				asChild: true,
				children: /* @__PURE__ */ jsxs(Link, {
					href: route("admin.projects.edit", lookup.projectId),
					children: ["Open ", lookup.projectName]
				})
			})
		]
	});
	if (lookup.state === "staged") return /* @__PURE__ */ jsxs(Card, {
		className: "border-brand-500 p-4",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "flex items-center gap-2 font-semibold text-ink-900",
				children: [/* @__PURE__ */ jsx(DatabaseZap, {
					className: "size-4 text-brand-700",
					"aria-hidden": true
				}), " Found in our GujRERA data"]
			}),
			/* @__PURE__ */ jsx("dl", {
				className: "mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-ink-600 sm:grid-cols-3",
				children: [
					["Project", lookup.projectName],
					["Promoter", lookup.promoter],
					["District", lookup.district],
					["Type", lookup.type],
					["Status", lookup.status],
					["Units", lookup.units?.toString()]
				].map(([term, value]) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
					className: "text-xs text-ink-400",
					children: term
				}), /* @__PURE__ */ jsx("dd", {
					className: "text-ink-900",
					children: value || "—"
				})] }, term))
			}),
			lookup.importError && /* @__PURE__ */ jsxs("p", {
				className: "mt-2 flex items-start gap-1.5 text-sm text-amber-800",
				children: [
					/* @__PURE__ */ jsx(CircleAlert, {
						className: "mt-0.5 size-4 shrink-0",
						"aria-hidden": true
					}),
					" Last import said: ",
					lookup.importError
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsxs(Button, {
					type: "button",
					onClick: () => router.post(route("admin.projects.import"), { staged: lookup.id }, { preserveScroll: true }),
					children: [/* @__PURE__ */ jsx(DatabaseZap, {}), " Import from GujRERA"]
				}), lookup.sourceUrl && /* @__PURE__ */ jsxs("a", {
					href: lookup.sourceUrl,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline",
					children: ["Official page ", /* @__PURE__ */ jsx(ExternalLink, {
						className: "size-3.5",
						"aria-hidden": true
					})]
				})]
			})
		]
	});
	return /* @__PURE__ */ jsxs(Card, {
		className: "p-4",
		children: [/* @__PURE__ */ jsx("p", {
			className: "font-semibold text-ink-900",
			children: "Not in our GujRERA data"
		}), /* @__PURE__ */ jsxs("p", {
			className: "mt-1 text-sm text-ink-600",
			children: [
				"We have nothing for “",
				lookup.registrationNumber,
				"”. Type the project in — the number is kept on the draft so a reviewer can link the official record once it is scraped."
			]
		})]
	});
}
//#endregion
export { NewProject as default };

//# sourceMappingURL=new-DSoDv4aY.js.map