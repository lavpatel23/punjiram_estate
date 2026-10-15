import { n as cn } from "./utils-Dwg57jGR.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { useForm, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { CalendarCheck, CheckCircle2, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
//#region resources/js/components/public/enquiry-dialog.tsx
function tomorrow() {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + 1);
	return d.toISOString().slice(0, 10);
}
/**
* Enquiry / site-visit form. Consent is required and its exact text is shown; the hidden
* "website" field is a honeypot for bots. Requests go to PUNJIRAM first, then to the developer.
*/
function EnquiryDialog({ project, projects = [], configurations = [], mode: initialMode = "enquiry", sourcePage = "project_detail", trigger, variant = "primary", size = "md", className }) {
	const { auth, consent } = usePage().props;
	const [open, setOpen] = useState(false);
	const [mode, setMode] = useState(initialMode);
	const [done, setDone] = useState(false);
	const [slug, setSlug] = useState(project?.slug ?? projects[0]?.slug ?? "");
	const form = useForm({
		lead_type: initialMode,
		name: auth.user?.name ?? "",
		phone: "",
		email: auth.user?.email ?? "",
		configuration_interest: "",
		message: "",
		preferred_contact: "phone",
		visit_date: "",
		visit_slot: "morning",
		visitors_count: 1,
		consent: false,
		website: "",
		source_page: sourcePage
	});
	const switchMode = (m) => {
		setMode(m);
		form.setData("lead_type", m);
	};
	const submit = (e) => {
		e.preventDefault();
		form.post(route("enquiries.store", slug), {
			preserveScroll: true,
			onSuccess: () => {
				setDone(true);
				form.reset("message", "visit_date", "consent", "phone");
			}
		});
	};
	const projectName = project?.name ?? projects.find((p) => p.slug === slug)?.name ?? "";
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange: (o) => {
			setOpen(o);
			if (!o) setDone(false);
			if (o) switchMode(initialMode);
		},
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx(Button, {
				variant,
				size,
				className,
				children: trigger
			})
		}), /* @__PURE__ */ jsx(DialogContent, {
			className: "sm:max-w-xl sm:rounded-[28px] sm:p-8",
			title: done ? "Request received" : mode === "site_visit" ? "Book a site visit" : "Send an enquiry",
			description: projectName ? `for ${projectName}` : void 0,
			children: done ? /* @__PURE__ */ jsxs("div", {
				className: "space-y-4 text-sm",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "flex items-start gap-2.5 rounded-[18px] bg-emerald-50 p-4 text-emerald-900 ring-1 ring-inset ring-emerald-200",
						children: [/* @__PURE__ */ jsx(CheckCircle2, {
							className: "mt-0.5 size-5 shrink-0",
							"aria-hidden": true
						}), mode === "site_visit" ? "We have your site visit request and will confirm a time with you." : "We have your enquiry. Our team will get back to you shortly."]
					}),
					/* @__PURE__ */ jsx("p", { children: "PUNJIRAM receives your request first and then shares your details with the developer, as you agreed." }),
					auth.user ? /* @__PURE__ */ jsx("a", {
						href: route("account.enquiries"),
						className: "inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline",
						children: "Track it in your account →"
					}) : /* @__PURE__ */ jsx("a", {
						href: route("register"),
						className: "inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline",
						children: "Create an account to track your enquiries →"
					}),
					/* @__PURE__ */ jsx(Button, {
						className: "w-full",
						size: "lg",
						variant: "secondary",
						onClick: () => setOpen(false),
						children: "Close"
					})
				]
			}) : /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				noValidate: true,
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-2 gap-1 rounded-full bg-canvas p-1 ring-1 ring-inset ring-ink-900/[0.06]",
						role: "tablist",
						children: [[
							"enquiry",
							"Enquiry",
							MessageSquare
						], [
							"site_visit",
							"Site visit",
							CalendarCheck
						]].map(([m, text, Icon]) => /* @__PURE__ */ jsxs("button", {
							type: "button",
							role: "tab",
							"aria-selected": mode === m,
							onClick: () => switchMode(m),
							className: cn("flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-all duration-300 ease-[var(--ease-out-soft)]", mode === m ? "bg-brand-700 text-canvas shadow-[0_8px_20px_-12px_rgb(18_38_25/0.6)]" : "text-ink-600 hover:text-ink-900"),
							children: [
								/* @__PURE__ */ jsx(Icon, {
									className: "size-4",
									"aria-hidden": true
								}),
								" ",
								text
							]
						}, m))
					}),
					projects.length > 0 && !project && /* @__PURE__ */ jsx(Field, {
						id: "enq-project",
						label: "Project",
						children: /* @__PURE__ */ jsx(Select, {
							id: "enq-project",
							value: slug,
							onChange: (e) => setSlug(e.target.value),
							children: projects.map((p) => /* @__PURE__ */ jsx("option", {
								value: p.slug,
								children: p.name
							}, p.slug))
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ jsx(Field, {
							id: "enq-name",
							label: "Your name",
							error: form.errors.name,
							children: /* @__PURE__ */ jsx(Input, {
								id: "enq-name",
								autoComplete: "name",
								value: form.data.name,
								onChange: (e) => form.setData("name", e.target.value),
								"aria-invalid": !!form.errors.name
							})
						}), /* @__PURE__ */ jsx(Field, {
							id: "enq-phone",
							label: "Mobile number",
							error: form.errors.phone,
							children: /* @__PURE__ */ jsx(Input, {
								id: "enq-phone",
								type: "tel",
								inputMode: "tel",
								autoComplete: "tel",
								placeholder: "98765 43210",
								value: form.data.phone,
								onChange: (e) => form.setData("phone", e.target.value),
								"aria-invalid": !!form.errors.phone
							})
						})]
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "enq-email",
						label: "Email (optional)",
						error: form.errors.email,
						children: /* @__PURE__ */ jsx(Input, {
							id: "enq-email",
							type: "email",
							autoComplete: "email",
							value: form.data.email ?? "",
							onChange: (e) => form.setData("email", e.target.value),
							"aria-invalid": !!form.errors.email
						})
					}),
					mode === "site_visit" ? /* @__PURE__ */ jsxs("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ jsx(Field, {
								id: "enq-date",
								label: "Preferred date",
								error: form.errors.visit_date,
								children: /* @__PURE__ */ jsx(Input, {
									id: "enq-date",
									type: "date",
									min: tomorrow(),
									value: form.data.visit_date,
									onChange: (e) => form.setData("visit_date", e.target.value),
									"aria-invalid": !!form.errors.visit_date
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								id: "enq-slot",
								label: "Time",
								error: form.errors.visit_slot,
								children: /* @__PURE__ */ jsxs(Select, {
									id: "enq-slot",
									value: form.data.visit_slot,
									onChange: (e) => form.setData("visit_slot", e.target.value),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "morning",
											children: "Morning"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "afternoon",
											children: "Afternoon"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "evening",
											children: "Evening"
										})
									]
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								id: "enq-visitors",
								label: "Visitors",
								error: form.errors.visitors_count,
								children: /* @__PURE__ */ jsx(Input, {
									id: "enq-visitors",
									type: "number",
									min: 1,
									max: 10,
									value: form.data.visitors_count,
									onChange: (e) => form.setData("visitors_count", Number(e.target.value))
								})
							})
						]
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [configurations.length > 0 && /* @__PURE__ */ jsx(Field, {
						id: "enq-config",
						label: "Interested in",
						children: /* @__PURE__ */ jsxs(Select, {
							id: "enq-config",
							value: form.data.configuration_interest,
							onChange: (e) => form.setData("configuration_interest", e.target.value),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Any"
							}), configurations.map((c) => /* @__PURE__ */ jsx("option", {
								value: c,
								children: c
							}, c))]
						})
					}), /* @__PURE__ */ jsx(Field, {
						id: "enq-message",
						label: "Message (optional)",
						error: form.errors.message,
						children: /* @__PURE__ */ jsx(Textarea, {
							id: "enq-message",
							className: "min-h-20",
							maxLength: 1e3,
							value: form.data.message,
							onChange: (e) => form.setData("message", e.target.value)
						})
					})] }),
					/* @__PURE__ */ jsx(Field, {
						id: "enq-contact",
						label: "Best way to reach you",
						error: form.errors.preferred_contact,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "enq-contact",
							value: form.data.preferred_contact,
							onChange: (e) => form.setData("preferred_contact", e.target.value),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "phone",
									children: "Phone call"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "whatsapp",
									children: "WhatsApp"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "email",
									children: "Email"
								})
							]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						className: "absolute -left-[9999px] h-0 w-0 overflow-hidden",
						children: /* @__PURE__ */ jsxs("label", { children: ["Website", /* @__PURE__ */ jsx("input", {
							tabIndex: -1,
							autoComplete: "off",
							value: form.data.website,
							onChange: (e) => form.setData("website", e.target.value)
						})] })
					}),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsxs("label", {
							className: "flex items-start gap-3 rounded-[18px] bg-canvas p-4 text-sm leading-relaxed",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: form.data.consent,
								onChange: (e) => form.setData("consent", e.target.checked),
								className: "mt-0.5 size-4 shrink-0 accent-brand-700"
							}), /* @__PURE__ */ jsx("span", { children: consent.text })]
						}),
						form.errors.consent && /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-xs text-red-600",
							children: form.errors.consent
						}),
						form.errors.lead_type && /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-xs text-red-600",
							children: form.errors.lead_type
						})
					] }),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						size: "lg",
						className: "w-full",
						disabled: form.processing || !form.data.consent || !slug,
						children: form.processing ? "Sending…" : mode === "site_visit" ? "Request site visit" : "Send enquiry"
					})
				]
			})
		})]
	});
}
//#endregion
//#region resources/js/components/public/section-nav.tsx
/** Sticky glass pill of in-page links; the section in view is highlighted as you scroll. */
function SectionNav({ sections, className }) {
	const [active, setActive] = useState(sections[0]?.id);
	useEffect(() => {
		const visible = /* @__PURE__ */ new Map();
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((e) => e.isIntersecting ? visible.set(e.target.id, e.boundingClientRect.top) : visible.delete(e.target.id));
			const first = sections.find((s) => visible.has(s.id));
			if (first) setActive(first.id);
		}, { rootMargin: "-120px 0px -55% 0px" });
		sections.forEach((s) => {
			const el = document.getElementById(s.id);
			if (el) observer.observe(el);
		});
		return () => observer.disconnect();
	}, [sections]);
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "On this page",
		className: cn("sticky top-[84px] z-30 py-2", className),
		children: /* @__PURE__ */ jsx("ul", {
			className: "glass flex gap-1 overflow-x-auto rounded-full p-1.5 text-sm shadow-[0_10px_30px_-20px_rgb(31_31_27/0.35)] [scrollbar-width:none]",
			children: sections.map((s) => /* @__PURE__ */ jsx("li", {
				className: "shrink-0",
				children: /* @__PURE__ */ jsx("a", {
					href: `#${s.id}`,
					"aria-current": active === s.id ? "true" : void 0,
					className: cn("block rounded-full px-4 py-2 transition-colors duration-300", active === s.id ? "bg-brand-700 font-semibold text-canvas" : "text-ink-600 hover:text-brand-700"),
					children: s.label
				})
			}, s.id))
		})
	});
}
/** A page section: display title (with optional eyebrow), entering as it scrolls into view. */
function Section({ id, title, eyebrow, children, aside, className }) {
	return /* @__PURE__ */ jsxs("section", {
		id,
		className: cn("scroll-mt-40 border-t border-ink-900/[0.08] py-14 first:border-0 md:py-16", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "reveal-on-scroll mb-7 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ jsxs("div", { children: [eyebrow && /* @__PURE__ */ jsx("p", {
				className: "mb-2 text-xs font-semibold uppercase tracking-[.12em] text-brand-700",
				children: eyebrow
			}), /* @__PURE__ */ jsx("h2", {
				className: "font-display text-3xl font-semibold tracking-[-0.03em] text-ink-900 md:text-[40px] md:leading-[1.05]",
				children: title
			})] }), aside]
		}), /* @__PURE__ */ jsx("div", {
			className: "reveal-on-scroll",
			children
		})]
	});
}
//#endregion
export { SectionNav as n, EnquiryDialog as r, Section as t };

//# sourceMappingURL=section-nav-Crv2dehs.js.map