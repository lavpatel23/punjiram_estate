import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Select } from "./select-CBDhgj4N.js";
import { t as StatusPill } from "./status-pill-DtUdMI_I.js";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { KeyRound, Pencil, UserPlus } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/staff/index.tsx
var roleLabel = (r) => r.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function Staff({ staff, roles }) {
	const { errors } = usePage().props;
	const [editing, setEditing] = useState(null);
	const [settingPassword, setSettingPassword] = useState(null);
	return /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Staff & roles",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Staff & roles" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Staff & roles",
				description: "Each person has one role. Whoever starts an import can't approve it — keep at least two RERA reviewers.",
				actions: /* @__PURE__ */ jsx(AddStaff, { roles })
			}),
			errors.role && /* @__PURE__ */ jsx("p", {
				className: "mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800",
				children: errors.role
			}),
			/* @__PURE__ */ jsx(Card, {
				className: "divide-y divide-line",
				children: staff.map((m) => /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-3 p-4 md:flex-row md:items-center",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-medium text-ink-900",
								children: m.name
							}), /* @__PURE__ */ jsxs("p", {
								className: "truncate text-xs text-ink-400",
								children: [
									m.email,
									" · last sign-in ",
									formatDate(m.lastLoginAt)
								]
							})]
						}),
						/* @__PURE__ */ jsx(Select, {
							className: "md:w-56",
							value: m.role ?? "",
							"aria-label": `Role for ${m.name}`,
							onChange: (e) => router.put(route("admin.staff.update", m.id), {
								role: e.target.value,
								status: m.status
							}, { preserveScroll: true }),
							children: roles.map((r) => /* @__PURE__ */ jsx("option", {
								value: r,
								children: roleLabel(r)
							}, r))
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ jsx(StatusPill, { status: m.status }),
								/* @__PURE__ */ jsxs(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => setEditing(m),
									children: [/* @__PURE__ */ jsx(Pencil, {}), " Edit"]
								}),
								/* @__PURE__ */ jsxs(Button, {
									variant: "ghost",
									size: "sm",
									title: "Set a password for them",
									onClick: () => setSettingPassword(m),
									children: [/* @__PURE__ */ jsx(KeyRound, {}), " Set password"]
								}),
								/* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => router.put(route("admin.staff.update", m.id), {
										role: m.role,
										status: m.status === "active" ? "suspended" : "active"
									}, { preserveScroll: true }),
									children: m.status === "active" ? "Suspend" : "Reactivate"
								})
							]
						})
					]
				}, m.id))
			}),
			/* @__PURE__ */ jsx(EditStaff, {
				member: editing,
				roles,
				onClose: () => setEditing(null)
			}, editing?.id),
			/* @__PURE__ */ jsx(SetPassword, {
				member: settingPassword,
				onClose: () => setSettingPassword(null)
			}, `pw-${settingPassword?.id}`)
		]
	});
}
/** Name, sign-in address, role and status of someone already added. */
function EditStaff({ member, roles, onClose }) {
	const form = useForm({
		name: member?.name ?? "",
		email: member?.email ?? "",
		role: member?.role ?? roles[0],
		status: member?.status ?? "active"
	});
	const submit = (e) => {
		e.preventDefault();
		if (member) form.put(route("admin.staff.update", member.id), {
			preserveScroll: true,
			onSuccess: onClose
		});
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: member !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: member ? `Edit ${member.name}` : "Edit staff",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "edit-name",
						label: "Name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "edit-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "edit-email",
						label: "Work email",
						error: form.errors.email,
						hint: "They sign in with this address.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "edit-email",
							type: "email",
							value: form.data.email,
							onChange: (e) => form.setData("email", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "edit-role",
						label: "Role",
						error: form.errors.role,
						children: /* @__PURE__ */ jsx(Select, {
							id: "edit-role",
							value: form.data.role ?? "",
							onChange: (e) => form.setData("role", e.target.value),
							children: roles.map((r) => /* @__PURE__ */ jsx("option", {
								value: r,
								children: roleLabel(r)
							}, r))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "edit-status",
						label: "Status",
						error: form.errors.status,
						children: /* @__PURE__ */ jsxs(Select, {
							id: "edit-status",
							value: form.data.status,
							onChange: (e) => form.setData("status", e.target.value),
							children: [/* @__PURE__ */ jsx("option", {
								value: "active",
								children: "Active"
							}), /* @__PURE__ */ jsx("option", {
								value: "suspended",
								children: "Suspended"
							})]
						})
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
							children: "Save changes"
						})]
					})
				]
			})
		})
	});
}
function AddStaff({ roles }) {
	const [open, setOpen] = useState(false);
	const form = useForm({
		name: "",
		email: "",
		role: "content_reviewer",
		password: "",
		password_confirmation: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("admin.staff.store"), { onSuccess: () => {
			form.reset();
			setOpen(false);
		} });
	};
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsxs(Button, { children: [/* @__PURE__ */ jsx(UserPlus, {}), " Add staff"] })
		}), /* @__PURE__ */ jsx(DialogContent, {
			title: "Add a staff member",
			description: "You set the password here and give it to them — no email is sent.",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "staff-name",
						label: "Name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "staff-name",
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "staff-email",
						label: "Work email",
						error: form.errors.email,
						children: /* @__PURE__ */ jsx(Input, {
							id: "staff-email",
							type: "email",
							value: form.data.email,
							onChange: (e) => form.setData("email", e.target.value)
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "staff-role",
						label: "Role",
						error: form.errors.role,
						children: /* @__PURE__ */ jsx(Select, {
							id: "staff-role",
							value: form.data.role,
							onChange: (e) => form.setData("role", e.target.value),
							children: roles.map((r) => /* @__PURE__ */ jsx("option", {
								value: r,
								children: roleLabel(r)
							}, r))
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "staff-password",
						label: "Password",
						error: form.errors.password,
						hint: "At least 8 characters. They can change it later.",
						children: /* @__PURE__ */ jsxs("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ jsx(Input, {
								id: "staff-password",
								type: "text",
								autoComplete: "new-password",
								value: form.data.password,
								onChange: (e) => form.setData("password", e.target.value),
								required: true
							}), /* @__PURE__ */ jsx(Button, {
								type: "button",
								variant: "secondary",
								onClick: () => {
									const generated = suggestPassword();
									form.setData((d) => ({
										...d,
										password: generated,
										password_confirmation: generated
									}));
								},
								children: "Generate"
							})]
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "staff-password-confirm",
						label: "Repeat password",
						error: form.errors.password_confirmation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "staff-password-confirm",
							type: "text",
							autoComplete: "new-password",
							value: form.data.password_confirmation,
							onChange: (e) => form.setData("password_confirmation", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: form.processing,
						children: "Add staff member"
					})
				]
			})
		})]
	});
}
/** Makes a password that is easy to read out and still hard to guess. */
function suggestPassword() {
	const words = [
		"amber",
		"basalt",
		"cobalt",
		"delta",
		"ember",
		"fjord",
		"granite",
		"harbour",
		"indigo",
		"juniper",
		"kestrel",
		"lantern"
	];
	const pick = () => words[Math.floor(Math.random() * words.length)];
	return `${pick()}-${pick()}-${Math.floor(Math.random() * 9e3) + 1e3}`;
}
/**
* The super admin sets the password here and passes it on themselves — there is no emailed link.
* It is shown while being typed so it can be copied, and never stored anywhere but the hash.
*/
function SetPassword({ member, onClose }) {
	const [show, setShow] = useState(true);
	const form = useForm({
		password: "",
		password_confirmation: ""
	});
	const fill = () => {
		const generated = suggestPassword();
		form.setData({
			password: generated,
			password_confirmation: generated
		});
		setShow(true);
	};
	const submit = (e) => {
		e.preventDefault();
		if (member) form.put(route("admin.staff.password", member.id), {
			preserveScroll: true,
			onSuccess: onClose
		});
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open: member !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ jsx(DialogContent, {
			title: member ? `Set a password for ${member.name}` : "Set a password",
			description: "Give it to them directly. They can change it afterwards under Your account.",
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "set-password",
						label: "New password",
						error: form.errors.password,
						hint: "At least 8 characters.",
						children: /* @__PURE__ */ jsxs("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ jsx(Input, {
								id: "set-password",
								type: show ? "text" : "password",
								autoComplete: "new-password",
								value: form.data.password,
								onChange: (e) => form.setData("password", e.target.value),
								required: true
							}), /* @__PURE__ */ jsx(Button, {
								type: "button",
								variant: "secondary",
								onClick: fill,
								children: "Generate"
							})]
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "set-password-confirm",
						label: "Repeat password",
						error: form.errors.password_confirmation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "set-password-confirm",
							type: show ? "text" : "password",
							autoComplete: "new-password",
							value: form.data.password_confirmation,
							onChange: (e) => form.setData("password_confirmation", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex min-h-11 items-center gap-2.5 text-sm text-ink-900",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: show,
							onChange: (e) => setShow(e.target.checked)
						}), " Show the password"]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-ink-400",
						children: "Setting a password signs them out of every other device."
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
							children: "Set password"
						})]
					})
				]
			})
		})
	});
}
//#endregion
export { Staff as default };

//# sourceMappingURL=staff-B79tdyXQ.js.map