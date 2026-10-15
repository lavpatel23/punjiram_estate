import { i as formatDateTime, n as cn, r as formatDate } from "./utils-Dwg57jGR.js";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-r0o9QNA4.js";
import { t as StatTile } from "./stat-tile-BA7cpCUi.js";
import { n as VerificationBadge } from "./verification-badge-CdWbm-fJ.js";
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
import { Head, Link, router, useForm } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Building2, ExternalLink, ImagePlus, Mail, MessageCircle, Pencil, Phone, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
//#region resources/js/components/admin/image-input.tsx
/** File picker with a live preview of the chosen (or current) image. */
function ImageInput({ current, file, onChange, shape = "square", label = "Choose image", accept = "image/png,image/jpeg,image/webp", disabled }) {
	const id = useId();
	const preview = useMemo(() => file ? URL.createObjectURL(file) : null, [file]);
	useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
	const src = preview ?? current ?? null;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex gap-4", shape === "wide" ? "flex-col" : "items-center"),
		children: [/* @__PURE__ */ jsx("label", {
			htmlFor: id,
			className: cn("relative grid shrink-0 cursor-pointer place-items-center overflow-hidden border border-dashed border-line bg-canvas text-ink-400 hover:border-brand-500 hover:text-brand-500", shape === "square" && "size-24 rounded-xl", shape === "round" && "size-24 rounded-full", shape === "wide" && "aspect-[3/1] w-full rounded-xl", disabled && "pointer-events-none opacity-60"),
			children: src ? /* @__PURE__ */ jsx("img", {
				src,
				alt: "",
				className: cn("size-full", shape === "square" ? "object-contain p-2" : "object-cover")
			}) : /* @__PURE__ */ jsx(ImagePlus, {
				className: "size-6",
				"aria-hidden": true
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-2 text-sm",
			children: [
				/* @__PURE__ */ jsx("label", {
					htmlFor: id,
					className: cn("cursor-pointer font-semibold text-brand-500 hover:underline", disabled && "pointer-events-none opacity-60"),
					children: src ? "Replace" : label
				}),
				file && /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => onChange(null),
					className: "inline-flex items-center gap-1 text-ink-400 hover:text-ink-900",
					children: [
						/* @__PURE__ */ jsx(X, { className: "size-3.5" }),
						" ",
						file.name
					]
				}),
				/* @__PURE__ */ jsx("input", {
					id,
					type: "file",
					accept,
					className: "sr-only",
					disabled,
					onChange: (e) => onChange(e.target.files?.[0] ?? null)
				})
			]
		})]
	});
}
var SOURCE_LABELS = {
	developer_document: "Supplied by the developer",
	licensed_provider: "Licensed provider",
	admin_entry: "Our own photo"
};
//#endregion
//#region resources/js/components/admin/developer/branding.tsx
/** Logo, cover and gallery. Images come from the developer or a licensed source, never from RERA. */
function BrandingTab({ developerId, images, imageSources, canManage }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
			children: [/* @__PURE__ */ jsx(SingleImageCard, {
				developerId,
				kind: "logo",
				title: "Logo",
				description: "Square, transparent PNG or SVG works best. At least 96 × 96 px.",
				image: images.logo,
				imageSources,
				canManage
			}), /* @__PURE__ */ jsx(SingleImageCard, {
				developerId,
				kind: "cover",
				title: "Cover image",
				description: "Shown at the top of the developer profile. At least 1200 × 400 px.",
				image: images.cover,
				imageSources,
				canManage
			})]
		}), /* @__PURE__ */ jsx(GalleryCard, {
			developerId,
			gallery: images.gallery,
			imageSources,
			canManage
		})]
	});
}
function SourceSelect({ id, value, onChange, sources, error }) {
	return /* @__PURE__ */ jsx(Field, {
		id,
		label: "Image source",
		error,
		children: /* @__PURE__ */ jsx(Select, {
			id,
			value,
			onChange: (e) => onChange(e.target.value),
			children: sources.map((s) => /* @__PURE__ */ jsx("option", {
				value: s,
				children: SOURCE_LABELS[s] ?? s
			}, s))
		})
	});
}
function SingleImageCard({ developerId, kind, title, description, image, imageSources, canManage }) {
	const form = useForm({
		file: null,
		source_kind: imageSources[0]
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.developers.images.store", [developerId, kind]), {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: () => form.reset("file")
		});
	};
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: title }), /* @__PURE__ */ jsx(CardDescription, { children: description })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsx(ImageInput, {
				current: image?.url,
				file: form.data.file,
				onChange: (f) => form.setData("file", f),
				shape: kind === "logo" ? "square" : "wide",
				accept: kind === "logo" ? "image/png,image/jpeg,image/webp,image/svg+xml" : "image/png,image/jpeg,image/webp",
				label: `Upload ${kind}`,
				disabled: !canManage
			}),
			form.errors.file && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-red-600",
				children: form.errors.file
			}),
			image && !form.data.file && /* @__PURE__ */ jsxs("p", {
				className: "text-xs text-ink-400",
				children: [image.width && `${image.width} × ${image.height} px · `, SOURCE_LABELS[image.sourceKind] ?? image.sourceKind]
			}),
			canManage && form.data.file && /* @__PURE__ */ jsx(SourceSelect, {
				id: `${kind}-source`,
				value: form.data.source_kind,
				onChange: (v) => form.setData("source_kind", v),
				sources: imageSources,
				error: form.errors.source_kind
			}),
			canManage && /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [form.data.file && /* @__PURE__ */ jsxs(Button, {
					type: "submit",
					size: "sm",
					disabled: form.processing,
					children: ["Save ", kind]
				}), image && !form.data.file && /* @__PURE__ */ jsxs(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					onClick: () => confirm(`Remove the ${kind}?`) && router.delete(route("admin.developers.images.destroy", [developerId, kind]), { preserveScroll: true }),
					children: [/* @__PURE__ */ jsx(Trash2, {}), " Remove"]
				})]
			})
		]
	}) })] });
}
function GalleryCard({ developerId, gallery, imageSources, canManage }) {
	const form = useForm({
		files: [],
		source_kind: imageSources[0],
		caption: ""
	});
	const fileError = Object.entries(form.errors).find(([key]) => key.startsWith("files"))?.[1];
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.developers.gallery.store", developerId), {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: () => form.reset()
		});
	};
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, { children: "Gallery" }), /* @__PURE__ */ jsx(CardDescription, { children: "Office, completed projects, team events. At least 600 × 400 px each, up to 20 at a time." })] }), /* @__PURE__ */ jsxs(CardContent, {
		className: "space-y-5",
		children: [gallery.length > 0 ? /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
			children: gallery.map((image) => /* @__PURE__ */ jsx(GalleryItem, {
				developerId,
				image,
				canManage
			}, image.id))
		}) : /* @__PURE__ */ jsx("p", {
			className: "text-sm text-ink-400",
			children: "No gallery images yet."
		}), canManage && /* @__PURE__ */ jsxs("form", {
			onSubmit: submit,
			className: "grid gap-3 rounded-xl border border-dashed border-line p-4 sm:grid-cols-3 sm:items-end",
			children: [
				/* @__PURE__ */ jsx(Field, {
					id: "gallery-files",
					label: "Images",
					error: fileError,
					children: /* @__PURE__ */ jsx(Input, {
						id: "gallery-files",
						type: "file",
						multiple: true,
						accept: "image/png,image/jpeg,image/webp",
						onChange: (e) => form.setData("files", Array.from(e.target.files ?? []))
					})
				}),
				/* @__PURE__ */ jsx(Field, {
					id: "gallery-caption",
					label: "Caption (optional)",
					error: form.errors.caption,
					children: /* @__PURE__ */ jsx(Input, {
						id: "gallery-caption",
						value: form.data.caption,
						onChange: (e) => form.setData("caption", e.target.value)
					})
				}),
				/* @__PURE__ */ jsx(SourceSelect, {
					id: "gallery-source",
					value: form.data.source_kind,
					onChange: (v) => form.setData("source_kind", v),
					sources: imageSources,
					error: form.errors.source_kind
				}),
				/* @__PURE__ */ jsx("div", {
					className: "sm:col-span-3",
					children: /* @__PURE__ */ jsxs(Button, {
						type: "submit",
						size: "sm",
						disabled: form.processing || form.data.files.length === 0,
						children: ["Upload ", form.data.files.length > 0 ? `${form.data.files.length} image(s)` : "images"]
					})
				})
			]
		})]
	})] });
}
function GalleryItem({ developerId, image, canManage }) {
	const [caption, setCaption] = useState(image.caption ?? "");
	return /* @__PURE__ */ jsxs("figure", {
		className: "group overflow-hidden rounded-xl border border-line",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "relative aspect-[4/3] bg-canvas",
			children: [/* @__PURE__ */ jsx("img", {
				src: image.url,
				alt: image.caption ?? "",
				className: "size-full object-cover",
				loading: "lazy"
			}), canManage && /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-surface/95 text-red-700 shadow",
				"aria-label": "Remove image",
				onClick: () => confirm("Remove this image?") && router.delete(route("admin.developers.gallery.destroy", [developerId, image.id]), { preserveScroll: true }),
				children: /* @__PURE__ */ jsx(Trash2, { className: "size-4" })
			})]
		}), /* @__PURE__ */ jsx("figcaption", {
			className: "p-2",
			children: /* @__PURE__ */ jsx(Input, {
				value: caption,
				placeholder: "Caption",
				className: "h-8 text-xs",
				disabled: !canManage,
				"aria-label": "Caption",
				onChange: (e) => setCaption(e.target.value),
				onBlur: () => caption !== (image.caption ?? "") && router.patch(route("admin.developers.gallery.update", [developerId, image.id]), { caption }, { preserveScroll: true })
			})
		})]
	});
}
//#endregion
//#region resources/js/components/admin/developer/types.ts
var humanize = (v) => v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
//#endregion
//#region resources/js/components/admin/developer/contacts.tsx
var VERIFICATION = [
	"developer_provided",
	"verified",
	"under_review",
	"unverified"
];
/** Contacts (lead hand-over goes to the sales contacts), memberships (CREDAI, GIHED …) and awards. */
function ContactsTab({ developerId, contacts, memberships, awards, contactTypes, projects, canManage }) {
	const [editing, setEditing] = useState(null);
	const remove = (name, id) => confirm("Remove this entry?") && router.delete(route(`admin.developers.${name}.destroy`, [developerId, id]), { preserveScroll: true });
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsx(Section, {
				title: "Contacts",
				description: "Sales contacts receive enquiry hand-overs. Private contacts are never shown on the site.",
				onAdd: canManage ? () => setEditing({
					kind: "contact",
					record: {
						contact_type: "sales",
						label: "",
						phone: "",
						email: "",
						whatsapp: "",
						is_public: false
					}
				}) : void 0,
				empty: contacts.length === 0 ? "No contacts yet." : null,
				children: contacts.map((c) => /* @__PURE__ */ jsx(Row, {
					title: /* @__PURE__ */ jsxs(Fragment, { children: [humanize(c.contact_type), c.label && /* @__PURE__ */ jsxs("span", {
						className: "font-normal text-ink-400",
						children: [" · ", c.label]
					})] }),
					meta: /* @__PURE__ */ jsxs("span", {
						className: "flex flex-wrap gap-x-4 gap-y-1",
						children: [
							c.phone && /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1",
								children: [
									/* @__PURE__ */ jsx(Phone, { className: "size-3.5" }),
									" ",
									c.phone
								]
							}),
							c.whatsapp && /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1",
								children: [
									/* @__PURE__ */ jsx(MessageCircle, { className: "size-3.5" }),
									" ",
									c.whatsapp
								]
							}),
							c.email && /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1",
								children: [
									/* @__PURE__ */ jsx(Mail, { className: "size-3.5" }),
									" ",
									c.email
								]
							})
						]
					}),
					badge: /* @__PURE__ */ jsx(StatusPill, {
						status: c.is_public ? "published" : "draft",
						className: "capitalize"
					}),
					onEdit: canManage ? () => setEditing({
						kind: "contact",
						record: c
					}) : void 0,
					onDelete: canManage ? () => remove("contacts", c.id) : void 0
				}, c.id))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsx(Section, {
					title: "Memberships",
					description: "CREDAI, GIHED and similar bodies.",
					onAdd: canManage ? () => setEditing({
						kind: "membership",
						record: {
							organisation: "",
							membership_no: "",
							valid_from: "",
							valid_to: "",
							verification_status: "developer_provided"
						}
					}) : void 0,
					empty: memberships.length === 0 ? "No memberships recorded." : null,
					children: memberships.map((m) => /* @__PURE__ */ jsx(Row, {
						title: m.organisation,
						meta: [m.membership_no && `No. ${m.membership_no}`, m.valid_to && `valid to ${m.valid_to}`].filter(Boolean).join(" · "),
						badge: /* @__PURE__ */ jsx(StatusPill, { status: m.verification_status }),
						onEdit: canManage ? () => setEditing({
							kind: "membership",
							record: m
						}) : void 0,
						onDelete: canManage ? () => remove("memberships", m.id) : void 0
					}, m.id))
				}), /* @__PURE__ */ jsx(Section, {
					title: "Awards",
					description: "Only with a source link or the developer's certificate.",
					onAdd: canManage ? () => setEditing({
						kind: "award",
						record: {
							title: "",
							awarded_by: "",
							award_year: null,
							project_id: null,
							source_url: "",
							verification_status: "developer_provided"
						}
					}) : void 0,
					empty: awards.length === 0 ? "No awards recorded." : null,
					children: awards.map((a) => /* @__PURE__ */ jsx(Row, {
						title: a.title,
						meta: [a.awarded_by, a.award_year].filter(Boolean).join(" · "),
						badge: /* @__PURE__ */ jsx(StatusPill, { status: a.verification_status }),
						onEdit: canManage ? () => setEditing({
							kind: "award",
							record: a
						}) : void 0,
						onDelete: canManage ? () => remove("awards", a.id) : void 0
					}, a.id))
				})]
			}),
			editing?.kind === "contact" && /* @__PURE__ */ jsx(ContactDialog, {
				developerId,
				record: editing.record,
				types: contactTypes,
				onClose: () => setEditing(null)
			}),
			editing?.kind === "membership" && /* @__PURE__ */ jsx(MembershipDialog, {
				developerId,
				record: editing.record,
				onClose: () => setEditing(null)
			}),
			editing?.kind === "award" && /* @__PURE__ */ jsx(AwardDialog, {
				developerId,
				record: editing.record,
				projects,
				onClose: () => setEditing(null)
			})
		]
	});
}
function Section({ title, description, onAdd, empty, children }) {
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, {
		className: "flex-row items-start justify-between gap-3",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(CardTitle, { children: title }), /* @__PURE__ */ jsx(CardDescription, { children: description })] }), onAdd && /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			variant: "secondary",
			onClick: onAdd,
			children: [/* @__PURE__ */ jsx(Plus, {}), " Add"]
		})]
	}), /* @__PURE__ */ jsx(CardContent, {
		className: "space-y-2",
		children: empty ? /* @__PURE__ */ jsx("p", {
			className: "text-sm text-ink-400",
			children: empty
		}) : children
	})] });
}
function Row({ title, meta, badge, onEdit, onDelete }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2 rounded-xl border border-line p-3 sm:flex-row sm:items-center",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ jsx("p", {
				className: "font-medium text-ink-900",
				children: title
			}), meta && /* @__PURE__ */ jsx("div", {
				className: "mt-0.5 text-xs text-ink-400",
				children: meta
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [
				badge,
				onEdit && /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					onClick: onEdit,
					"aria-label": "Edit",
					children: /* @__PURE__ */ jsx(Pencil, {})
				}),
				onDelete && /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					className: "text-red-700",
					onClick: onDelete,
					"aria-label": "Remove",
					children: /* @__PURE__ */ jsx(Trash2, {})
				})
			]
		})]
	});
}
function save(form, name, developerId, record, onClose) {
	const opts = {
		preserveScroll: true,
		onSuccess: onClose
	};
	if (record.id) form.put(route(`admin.developers.${name}.update`, [developerId, record.id]), opts);
	else form.post(route(`admin.developers.${name}.store`, developerId), opts);
}
function VerificationSelect({ id, value, onChange, error }) {
	return /* @__PURE__ */ jsx(Field, {
		id,
		label: "Verification",
		error,
		children: /* @__PURE__ */ jsx(Select, {
			id,
			value,
			onChange: (e) => onChange(e.target.value),
			children: VERIFICATION.map((v) => /* @__PURE__ */ jsx("option", {
				value: v,
				children: humanize(v)
			}, v))
		})
	});
}
function ContactDialog({ developerId, record, types, onClose }) {
	const form = useForm({
		...record,
		label: record.label ?? "",
		phone: record.phone ?? "",
		email: record.email ?? "",
		whatsapp: record.whatsapp ?? ""
	});
	const text = (key, label, type = "text") => /* @__PURE__ */ jsx(Field, {
		id: `contact-${key}`,
		label,
		error: form.errors[key],
		children: /* @__PURE__ */ jsx(Input, {
			id: `contact-${key}`,
			type,
			value: form.data[key] ?? "",
			onChange: (e) => form.setData(key, e.target.value)
		})
	});
	return /* @__PURE__ */ jsx(Dialog, {
		open: true,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: record.id ? "Edit contact" : "Add contact",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					save(form, "contacts", developerId, record, onClose);
				},
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "contact-type",
						label: "Type",
						error: form.errors.contact_type,
						children: /* @__PURE__ */ jsx(Select, {
							id: "contact-type",
							value: form.data.contact_type,
							onChange: (e) => form.setData("contact_type", e.target.value),
							children: types.map((t) => /* @__PURE__ */ jsx("option", {
								value: t,
								children: humanize(t)
							}, t))
						})
					}),
					text("label", "Label (e.g. Sales head)"),
					text("phone", "Phone", "tel"),
					text("whatsapp", "WhatsApp", "tel"),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: text("email", "Email", "email")
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm text-ink-600 sm:col-span-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.is_public,
							onChange: (e) => form.setData("is_public", e.target.checked)
						}), " Show on the public profile"]
					}),
					/* @__PURE__ */ jsx(DialogButtons, {
						processing: form.processing,
						onClose
					})
				]
			})
		})
	});
}
function MembershipDialog({ developerId, record, onClose }) {
	const form = useForm({
		...record,
		membership_no: record.membership_no ?? "",
		valid_from: record.valid_from ?? "",
		valid_to: record.valid_to ?? ""
	});
	return /* @__PURE__ */ jsx(Dialog, {
		open: true,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: record.id ? "Edit membership" : "Add membership",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					save(form, "memberships", developerId, record, onClose);
				},
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "m-org",
						label: "Organisation",
						error: form.errors.organisation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "m-org",
							placeholder: "CREDAI Ahmedabad",
							value: form.data.organisation,
							onChange: (e) => form.setData("organisation", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "m-no",
						label: "Membership number",
						error: form.errors.membership_no,
						children: /* @__PURE__ */ jsx(Input, {
							id: "m-no",
							value: form.data.membership_no ?? "",
							onChange: (e) => form.setData("membership_no", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "m-from",
						label: "Valid from",
						error: form.errors.valid_from,
						children: /* @__PURE__ */ jsx(Input, {
							id: "m-from",
							type: "date",
							value: form.data.valid_from ?? "",
							onChange: (e) => form.setData("valid_from", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "m-to",
						label: "Valid to",
						error: form.errors.valid_to,
						children: /* @__PURE__ */ jsx(Input, {
							id: "m-to",
							type: "date",
							value: form.data.valid_to ?? "",
							onChange: (e) => form.setData("valid_to", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(VerificationSelect, {
						id: "m-verification",
						value: form.data.verification_status,
						onChange: (v) => form.setData("verification_status", v),
						error: form.errors.verification_status
					}),
					/* @__PURE__ */ jsx(DialogButtons, {
						processing: form.processing,
						onClose
					})
				]
			})
		})
	});
}
function AwardDialog({ developerId, record, projects, onClose }) {
	const form = useForm({
		...record,
		awarded_by: record.awarded_by ?? "",
		source_url: record.source_url ?? ""
	});
	return /* @__PURE__ */ jsx(Dialog, {
		open: true,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: record.id ? "Edit award" : "Add award",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					save(form, "awards", developerId, record, onClose);
				},
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "a-title",
							label: "Award",
							error: form.errors.title,
							children: /* @__PURE__ */ jsx(Input, {
								id: "a-title",
								value: form.data.title,
								onChange: (e) => form.setData("title", e.target.value)
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "a-by",
						label: "Awarded by",
						error: form.errors.awarded_by,
						children: /* @__PURE__ */ jsx(Input, {
							id: "a-by",
							value: form.data.awarded_by ?? "",
							onChange: (e) => form.setData("awarded_by", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "a-year",
						label: "Year",
						error: form.errors.award_year,
						children: /* @__PURE__ */ jsx(Input, {
							id: "a-year",
							type: "number",
							value: form.data.award_year ?? "",
							onChange: (e) => form.setData("award_year", e.target.value ? Number(e.target.value) : null)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "a-project",
						label: "For project (optional)",
						error: form.errors.project_id,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "a-project",
							value: form.data.project_id ?? "",
							onChange: (e) => form.setData("project_id", e.target.value ? Number(e.target.value) : null),
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "The developer"
							}), projects.map((p) => /* @__PURE__ */ jsx("option", {
								value: p.id,
								children: p.name
							}, p.id))]
						})
					}),
					/* @__PURE__ */ jsx(VerificationSelect, {
						id: "a-verification",
						value: form.data.verification_status,
						onChange: (v) => form.setData("verification_status", v),
						error: form.errors.verification_status
					}),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "a-source",
							label: "Source link",
							error: form.errors.source_url,
							children: /* @__PURE__ */ jsx(Input, {
								id: "a-source",
								type: "url",
								value: form.data.source_url ?? "",
								onChange: (e) => form.setData("source_url", e.target.value)
							})
						})
					}),
					/* @__PURE__ */ jsx(DialogButtons, {
						processing: form.processing,
						onClose
					})
				]
			})
		})
	});
}
function DialogButtons({ processing, onClose }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex gap-2 sm:col-span-2",
		children: [/* @__PURE__ */ jsx(Button, {
			type: "submit",
			disabled: processing,
			children: "Save"
		}), /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			onClick: onClose,
			children: "Cancel"
		})]
	});
}
//#endregion
//#region resources/js/components/admin/developer/people.tsx
/** Promoters, directors and partners: from RERA (name and role locked) or added by the team. Photos come from the developer. */
function PeopleTab({ developerId, people, entities, options, canManage }) {
	const [editing, setEditing] = useState(null);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm text-ink-400",
				children: "Highlighted people appear at the top of the public developer profile, in display order."
			}), canManage && /* @__PURE__ */ jsxs(Button, {
				size: "sm",
				onClick: () => setEditing("new"),
				children: [/* @__PURE__ */ jsx(Plus, {}), " Add person"]
			})]
		}),
		/* @__PURE__ */ jsxs(Card, {
			className: "divide-y divide-line",
			children: [people.length === 0 && /* @__PURE__ */ jsx("p", {
				className: "p-5 text-sm text-ink-400",
				children: "No people yet. Directors and partners arrive with RERA imports."
			}), people.map((p) => /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-3 p-4 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex min-w-0 flex-1 items-center gap-3",
					children: [/* @__PURE__ */ jsx(Avatar, {
						name: p.name,
						photo: p.photo
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "flex flex-wrap items-center gap-2 font-medium text-ink-900",
							children: [
								p.name,
								p.linkedin && /* @__PURE__ */ jsx("a", {
									href: p.linkedin,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-ink-400 hover:text-brand-500",
									"aria-label": "LinkedIn",
									children: /* @__PURE__ */ jsx(ExternalLink, { className: "size-3.5" })
								}),
								/* @__PURE__ */ jsx("span", {
									className: cn("rounded-full px-2 py-0.5 text-[11px] font-medium", p.fromRera ? "bg-brand-50 text-brand-700" : "bg-canvas text-ink-600"),
									children: p.fromRera ? "From RERA" : "Added by team"
								})
							]
						}), /* @__PURE__ */ jsxs("p", {
							className: "truncate text-xs text-ink-400",
							children: [p.designation ?? humanize(p.role), p.entity && ` · ${p.entity}`]
						})]
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ jsx(VerificationBadge, { status: p.verificationStatus }), canManage && /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsxs(Button, {
							variant: p.isHighlighted ? "secondary" : "ghost",
							size: "sm",
							onClick: () => router.post(route("admin.developers.people.highlight", [developerId, p.id]), {}, { preserveScroll: true }),
							children: [
								/* @__PURE__ */ jsx(Star, { className: cn(p.isHighlighted && "fill-accent-500 text-accent-500") }),
								" ",
								p.isHighlighted ? "Highlighted" : "Highlight"
							]
						}),
						/* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setEditing(p),
							"aria-label": `Edit ${p.name}`,
							children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
						}),
						!p.fromRera && /* @__PURE__ */ jsx(Button, {
							variant: "ghost",
							size: "sm",
							className: "text-red-700",
							"aria-label": `Remove ${p.name}`,
							onClick: () => confirm(`Remove ${p.name}?`) && router.delete(route("admin.developers.people.destroy", [developerId, p.id]), { preserveScroll: true }),
							children: /* @__PURE__ */ jsx(Trash2, {})
						})
					] })]
				})]
			}, p.id))]
		}),
		editing && /* @__PURE__ */ jsx(PersonDialog, {
			developerId,
			person: editing === "new" ? null : editing,
			entities,
			options,
			onClose: () => setEditing(null)
		})
	] });
}
function Avatar({ name, photo, className }) {
	const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
	return photo ? /* @__PURE__ */ jsx("img", {
		src: photo,
		alt: "",
		className: cn("size-11 shrink-0 rounded-full object-cover", className)
	}) : /* @__PURE__ */ jsx("span", {
		className: cn("grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700", className),
		"aria-hidden": true,
		children: initials
	});
}
function PersonDialog({ developerId, person, entities, options, onClose }) {
	const locked = person?.fromRera ?? false;
	const form = useForm({
		full_name: person?.name ?? "",
		role: person?.role ?? "director",
		designation: person?.designation ?? "",
		developer_entity_id: person?.entityId ?? "",
		bio_short: person?.bio ?? "",
		din: person?.din ?? "",
		linkedin_url: person?.linkedin ?? "",
		appointed_on: person?.appointedOn ?? "",
		is_highlighted: person?.isHighlighted ?? false,
		display_order: person?.displayOrder ?? 0,
		photo: null,
		photo_source_kind: options.imageSources[0],
		remove_photo: false
	});
	const submit = (e) => {
		e.preventDefault();
		form.transform((d) => ({
			...d,
			developer_entity_id: d.developer_entity_id === "" ? null : d.developer_entity_id
		}));
		const opts = {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: onClose
		};
		if (person) form.post(route("admin.developers.people.update", [developerId, person.id]), opts);
		else form.post(route("admin.developers.people.store", developerId), opts);
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: true,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: person ? `Edit ${person.name}` : "Add a person",
			description: locked ? "Name and role come from RERA and are kept as filed. Photo, title and bio are yours to add." : void 0,
			className: "sm:max-w-2xl",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "sm:col-span-2",
						children: [
							/* @__PURE__ */ jsx(ImageInput, {
								current: form.data.remove_photo ? null : person?.photo,
								file: form.data.photo,
								onChange: (f) => form.setData((d) => ({
									...d,
									photo: f,
									remove_photo: false
								})),
								shape: "round",
								label: "Upload photo"
							}),
							form.errors.photo && /* @__PURE__ */ jsx("p", {
								className: "mt-1 text-xs text-red-600",
								children: form.errors.photo
							}),
							person?.photo && !form.data.photo && /* @__PURE__ */ jsxs("label", {
								className: "mt-2 flex items-center gap-2 text-xs text-ink-600",
								children: [
									/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										checked: form.data.remove_photo,
										onChange: (e) => form.setData("remove_photo", e.target.checked)
									}),
									" ",
									"Remove the current photo"
								]
							})
						]
					}),
					form.data.photo && /* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "person-photo-source",
							label: "Photo source",
							error: form.errors.photo_source_kind,
							children: /* @__PURE__ */ jsx(Select, {
								id: "person-photo-source",
								value: form.data.photo_source_kind,
								onChange: (e) => form.setData("photo_source_kind", e.target.value),
								children: options.imageSources.map((s) => /* @__PURE__ */ jsx("option", {
									value: s,
									children: SOURCE_LABELS[s] ?? s
								}, s))
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-name",
						label: "Full name",
						error: form.errors.full_name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-name",
							value: form.data.full_name,
							onChange: (e) => form.setData("full_name", e.target.value),
							disabled: locked
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-role",
						label: "Role",
						error: form.errors.role,
						children: /* @__PURE__ */ jsx(Select, {
							id: "person-role",
							value: form.data.role,
							onChange: (e) => form.setData("role", e.target.value),
							disabled: locked,
							children: options.roles.map((r) => /* @__PURE__ */ jsx("option", {
								value: r,
								children: humanize(r)
							}, r))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-designation",
						label: "Title shown publicly",
						error: form.errors.designation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-designation",
							placeholder: "e.g. Managing Director",
							value: form.data.designation,
							onChange: (e) => form.setData("designation", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-entity",
						label: "Legal entity",
						error: form.errors.developer_entity_id,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "person-entity",
							value: form.data.developer_entity_id,
							onChange: (e) => form.setData("developer_entity_id", e.target.value === "" ? "" : Number(e.target.value)),
							disabled: locked,
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "The brand (no specific entity)"
							}), entities.map((e) => /* @__PURE__ */ jsx("option", {
								value: e.id,
								children: e.legalName
							}, e.id))]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ jsx(Field, {
							id: "person-bio",
							label: "Short bio",
							error: form.errors.bio_short,
							hint: "Factual, up to 500 characters.",
							children: /* @__PURE__ */ jsx(Textarea, {
								id: "person-bio",
								rows: 3,
								maxLength: 500,
								value: form.data.bio_short,
								onChange: (e) => form.setData("bio_short", e.target.value)
							})
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-linkedin",
						label: "LinkedIn profile",
						error: form.errors.linkedin_url,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-linkedin",
							type: "url",
							placeholder: "https://www.linkedin.com/in/…",
							value: form.data.linkedin_url,
							onChange: (e) => form.setData("linkedin_url", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-din",
						label: "DIN (directors)",
						error: form.errors.din,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-din",
							inputMode: "numeric",
							maxLength: 8,
							value: form.data.din,
							onChange: (e) => form.setData("din", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-appointed",
						label: "Appointed on",
						error: form.errors.appointed_on,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-appointed",
							type: "date",
							value: form.data.appointed_on,
							onChange: (e) => form.setData("appointed_on", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "person-order",
						label: "Display order",
						error: form.errors.display_order,
						children: /* @__PURE__ */ jsx(Input, {
							id: "person-order",
							type: "number",
							min: 0,
							value: form.data.display_order,
							onChange: (e) => form.setData("display_order", Number(e.target.value))
						})
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-sm text-ink-600 sm:col-span-2",
						children: [
							/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: form.data.is_highlighted,
								onChange: (e) => form.setData("is_highlighted", e.target.checked)
							}),
							" ",
							"Show in the profile hero"
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: form.processing,
							children: person ? "Save changes" : "Add person"
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							variant: "ghost",
							onClick: onClose,
							children: "Cancel"
						})]
					})
				]
			})
		})
	});
}
//#endregion
//#region resources/js/pages/admin/developers/edit.tsx
function DeveloperEdit(props) {
	const { developer, can, blockers } = props;
	const [tab, setTab] = useState("profile");
	const published = developer.publishState === "published";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: developer.brand_name,
		children: [
			/* @__PURE__ */ jsx(Head, { title: developer.brand_name }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: developer.brand_name,
				media: /* @__PURE__ */ jsx("span", {
					className: "grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface text-brand-500",
					children: props.images.logo ? /* @__PURE__ */ jsx("img", {
						src: props.images.logo.url,
						alt: "",
						className: "size-full object-contain p-1"
					}) : /* @__PURE__ */ jsx(Building2, { className: "size-6" })
				}),
				description: /* @__PURE__ */ jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Link, {
							href: route("admin.developers.index"),
							className: "text-brand-500 hover:underline",
							children: "Developers"
						}),
						/* @__PURE__ */ jsx(StatusPill, { status: developer.publishState }),
						developer.publishedAt && /* @__PURE__ */ jsxs("span", { children: ["published ", formatDate(developer.publishedAt)] })
					]
				}),
				actions: (can.publish || can.manage) && /* @__PURE__ */ jsxs(Fragment, { children: [
					can.manage && !published && /* @__PURE__ */ jsxs(Button, {
						variant: "ghost",
						className: "text-red-700",
						onClick: () => confirm(`Delete ${developer.brand_name}? Its legal entities and projects stay and go back to the review queue.`) && router.delete(route("admin.developers.destroy", developer.id)),
						children: [/* @__PURE__ */ jsx(Trash2, {}), " Delete"]
					}),
					can.publish && /* @__PURE__ */ jsxs(Button, {
						variant: "ghost",
						onClick: () => router.post(route("admin.developers.feature", developer.id), {}, { preserveScroll: true }),
						children: [
							/* @__PURE__ */ jsx(Star, { className: cn(developer.isFeatured && "fill-accent-500 text-accent-500") }),
							" ",
							developer.isFeatured ? "Featured" : "Feature"
						]
					}),
					can.publish && (published ? /* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => confirm("Hide this developer and all its projects from the site?") && router.post(route("admin.developers.unpublish", developer.id)),
						children: "Unpublish"
					}) : /* @__PURE__ */ jsx(Button, {
						onClick: () => router.post(route("admin.developers.publish", developer.id), {}, { preserveScroll: true }),
						disabled: blockers.length > 0,
						children: "Publish"
					}))
				] })
			}),
			!published && /* @__PURE__ */ jsx("div", {
				className: "mb-6",
				children: /* @__PURE__ */ jsx(Blockers, { blockers })
			}),
			props.stats && /* @__PURE__ */ jsxs("div", {
				className: "mb-6 grid gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ jsx(StatTile, {
						label: "Published projects",
						value: props.stats.total_projects ?? 0
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Completed on time",
						value: `${props.stats.completed_on_time ?? 0} / ${props.stats.completed ?? 0}`
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Ever extended",
						value: props.stats.projects_ever_extended ?? 0
					}),
					/* @__PURE__ */ jsx(StatTile, {
						label: "Currently delayed",
						value: props.stats.currently_delayed ?? 0,
						hint: `Computed ${formatDate(String(props.stats.computed_at ?? ""))}`
					})
				]
			}),
			/* @__PURE__ */ jsx(Tabs, {
				value: tab,
				onChange: setTab,
				tabs: [
					{
						key: "profile",
						label: "Profile"
					},
					{
						key: "branding",
						label: "Logo & images",
						count: props.images.gallery.length + (props.images.logo ? 1 : 0) + (props.images.cover ? 1 : 0)
					},
					{
						key: "people",
						label: "People",
						count: props.people.length
					},
					{
						key: "contacts",
						label: "Contacts & awards",
						count: props.contacts.length + props.memberships.length + props.awards.length
					},
					{
						key: "entities",
						label: "Legal entities",
						count: props.entities.length
					},
					{
						key: "verification",
						label: "Verification",
						count: props.checks.filter((c) => c.status === "verified").length
					},
					{
						key: "projects",
						label: "Projects",
						count: props.projects.length
					},
					{
						key: "activity",
						label: "Activity",
						count: props.activity.length
					}
				]
			}),
			tab === "profile" && /* @__PURE__ */ jsx(ProfileForm, { ...props }),
			tab === "entities" && /* @__PURE__ */ jsx(EntitiesTab, { ...props }),
			tab === "branding" && /* @__PURE__ */ jsx(BrandingTab, {
				developerId: developer.id,
				images: props.images,
				imageSources: props.options.imageSources,
				canManage: can.manage
			}),
			tab === "people" && /* @__PURE__ */ jsx(PeopleTab, {
				developerId: developer.id,
				people: props.people,
				entities: props.entities,
				options: props.options,
				canManage: can.manage
			}),
			tab === "contacts" && /* @__PURE__ */ jsx(ContactsTab, {
				developerId: developer.id,
				contacts: props.contacts,
				memberships: props.memberships,
				awards: props.awards,
				contactTypes: props.options.contactTypes,
				projects: props.projects,
				canManage: can.manage
			}),
			tab === "verification" && /* @__PURE__ */ jsx(VerificationTab, { ...props }),
			tab === "projects" && /* @__PURE__ */ jsx(ProjectsTab, { ...props }),
			tab === "activity" && /* @__PURE__ */ jsx(ActivityTab, { activity: props.activity })
		]
	});
}
function ProfileForm({ developer, cities, can }) {
	const form = useForm({
		brand_name: developer.brand_name,
		slug: developer.slug,
		short_description: developer.short_description ?? "",
		about: developer.about ?? "",
		founded_year: developer.founded_year,
		hq_city_id: developer.hq_city_id,
		website: developer.website ?? "",
		market_tier: developer.market_tier ?? ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.put(route("admin.developers.update", developer.id), { preserveScroll: true });
	};
	return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "grid gap-4 md:grid-cols-2",
		children: [
			/* @__PURE__ */ jsx(Field, {
				id: "brand_name",
				label: "Brand name",
				error: form.errors.brand_name,
				children: /* @__PURE__ */ jsx(Input, {
					id: "brand_name",
					value: form.data.brand_name,
					onChange: (e) => form.setData("brand_name", e.target.value),
					disabled: !can.manage
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "slug",
				label: "URL slug",
				error: form.errors.slug,
				hint: `/developers/${form.data.slug}`,
				children: /* @__PURE__ */ jsx(Input, {
					id: "slug",
					value: form.data.slug,
					onChange: (e) => form.setData("slug", e.target.value),
					disabled: !can.manage
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Field, {
					id: "short_description",
					label: "Short description",
					error: form.errors.short_description,
					hint: "One factual sentence shown on cards (max 300 characters).",
					children: /* @__PURE__ */ jsx(Input, {
						id: "short_description",
						maxLength: 300,
						value: form.data.short_description ?? "",
						onChange: (e) => form.setData("short_description", e.target.value),
						disabled: !can.manage
					})
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Field, {
					id: "about",
					label: "About",
					error: form.errors.about,
					hint: "Neutral and factual — no marketing superlatives.",
					children: /* @__PURE__ */ jsx(Textarea, {
						id: "about",
						rows: 6,
						value: form.data.about ?? "",
						onChange: (e) => form.setData("about", e.target.value),
						disabled: !can.manage
					})
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "founded_year",
				label: "Founded (year)",
				error: form.errors.founded_year,
				children: /* @__PURE__ */ jsx(Input, {
					id: "founded_year",
					type: "number",
					value: form.data.founded_year ?? "",
					onChange: (e) => form.setData("founded_year", e.target.value ? Number(e.target.value) : null),
					disabled: !can.manage
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "hq_city_id",
				label: "Headquarters",
				error: form.errors.hq_city_id,
				children: /* @__PURE__ */ jsxs(Select, {
					id: "hq_city_id",
					value: form.data.hq_city_id ?? "",
					onChange: (e) => form.setData("hq_city_id", e.target.value ? Number(e.target.value) : null),
					disabled: !can.manage,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "—"
					}), cities.map((c) => /* @__PURE__ */ jsx("option", {
						value: c.id,
						children: c.name
					}, c.id))]
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "website",
				label: "Website",
				error: form.errors.website,
				children: /* @__PURE__ */ jsx(Input, {
					id: "website",
					type: "url",
					placeholder: "https://",
					value: form.data.website ?? "",
					onChange: (e) => form.setData("website", e.target.value),
					disabled: !can.manage
				})
			}),
			/* @__PURE__ */ jsx(Field, {
				id: "market_tier",
				label: "Market presence",
				error: form.errors.market_tier,
				children: /* @__PURE__ */ jsxs(Select, {
					id: "market_tier",
					value: form.data.market_tier ?? "",
					onChange: (e) => form.setData("market_tier", e.target.value),
					disabled: !can.manage,
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "",
							children: "—"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "national",
							children: "National"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "tier1_city",
							children: "Tier-1 cities"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "regional",
							children: "Regional"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "local",
							children: "Local"
						})
					]
				})
			}),
			can.manage && /* @__PURE__ */ jsx("div", {
				className: "md:col-span-2",
				children: /* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: form.processing || !form.isDirty,
					children: "Save profile"
				})
			})
		]
	}) }) });
}
function EntitiesTab({ entities }) {
	return /* @__PURE__ */ jsxs(Card, {
		className: "divide-y divide-line",
		children: [entities.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "p-5 text-sm text-ink-400",
			children: "No legal entities linked yet. Link them from the review queue (Entity → brand)."
		}), entities.map((e) => /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "font-medium text-ink-900",
				children: e.legalName
			}), /* @__PURE__ */ jsxs("p", {
				className: "text-xs text-ink-400",
				children: [e.kind, e.identifier && ` · ${e.identifier}`]
			})] }), /* @__PURE__ */ jsx(VerificationBadge, { status: e.verificationStatus })]
		}, e.id))]
	});
}
function VerificationTab({ developer, checks, can }) {
	return /* @__PURE__ */ jsx("div", {
		className: "grid gap-4 lg:grid-cols-2",
		children: checks.map((c) => /* @__PURE__ */ jsx(CheckCard, {
			developerId: developer.id,
			check: c,
			canVerify: can.verify
		}, c.type))
	});
}
function CheckCard({ developerId, check, canVerify }) {
	const form = useForm({
		status: check.status,
		notes: check.notes ?? "",
		source_url: check.sourceUrl ?? "",
		valid_until: check.validUntil ?? ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.developers.checks.update", [developerId, check.type]), { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsxs(CardTitle, {
		className: "flex items-center justify-between gap-2",
		children: [
			check.label,
			" ",
			/* @__PURE__ */ jsx(StatusPill, { status: check.status })
		]
	}), /* @__PURE__ */ jsx(CardDescription, { children: check.checkedAt ? `Checked by ${check.checkedBy ?? "—"} on ${formatDate(check.checkedAt)}` : "Not checked yet" })] }), /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: "space-y-3",
		children: [
			/* @__PURE__ */ jsx(Select, {
				value: form.data.status,
				onChange: (e) => form.setData("status", e.target.value),
				disabled: !canVerify,
				"aria-label": "Status",
				children: [
					"pending",
					"verified",
					"partially_verified",
					"failed",
					"not_applicable",
					"expired"
				].map((s) => /* @__PURE__ */ jsx("option", {
					value: s,
					children: s.replace(/_/g, " ")
				}, s))
			}),
			/* @__PURE__ */ jsx(Field, {
				id: `notes-${check.type}`,
				label: "Evidence / notes",
				error: form.errors.notes,
				children: /* @__PURE__ */ jsx(Textarea, {
					id: `notes-${check.type}`,
					className: "min-h-16",
					value: form.data.notes,
					onChange: (e) => form.setData("notes", e.target.value),
					disabled: !canVerify
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ jsx(Field, {
					id: `source-${check.type}`,
					label: "Source link",
					error: form.errors.source_url,
					children: /* @__PURE__ */ jsx(Input, {
						id: `source-${check.type}`,
						type: "url",
						value: form.data.source_url,
						onChange: (e) => form.setData("source_url", e.target.value),
						disabled: !canVerify
					})
				}), /* @__PURE__ */ jsx(Field, {
					id: `until-${check.type}`,
					label: "Re-check by",
					error: form.errors.valid_until,
					children: /* @__PURE__ */ jsx(Input, {
						id: `until-${check.type}`,
						type: "date",
						value: form.data.valid_until,
						onChange: (e) => form.setData("valid_until", e.target.value),
						disabled: !canVerify
					})
				})]
			}),
			canVerify && /* @__PURE__ */ jsx(Button, {
				type: "submit",
				size: "sm",
				disabled: form.processing || !form.isDirty,
				children: "Save check"
			})
		]
	}) })] });
}
function ProjectsTab({ projects }) {
	return /* @__PURE__ */ jsxs(Card, {
		className: "divide-y divide-line",
		children: [projects.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "p-5 text-sm text-ink-400",
			children: "No projects linked to this brand yet."
		}), projects.map((p) => /* @__PURE__ */ jsxs(Link, {
			href: route("admin.projects.edit", p.id),
			className: "flex items-center justify-between p-4 hover:bg-canvas",
			children: [/* @__PURE__ */ jsx("span", {
				className: "font-medium text-ink-900",
				children: p.name
			}), /* @__PURE__ */ jsxs("span", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ jsx(StatusPill, { status: p.status }), /* @__PURE__ */ jsx(StatusPill, { status: p.publishState })]
			})]
		}, p.id))]
	});
}
/** Who did what to this brand, its entities, its people and its checks. */
function ActivityTab({ activity }) {
	if (activity.length === 0) return /* @__PURE__ */ jsx(Card, {
		className: "p-6 text-sm text-ink-600",
		children: "Nothing has been recorded against this developer yet."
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
					a.action.replace(/_/g, " "),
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
export { DeveloperEdit as default };

//# sourceMappingURL=edit-CzGpm3t4.js.map