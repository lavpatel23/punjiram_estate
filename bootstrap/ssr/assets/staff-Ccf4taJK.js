import { r as formatDate } from "./utils-DDbszgiv.js";
import { t as Card } from "./card-Ci2ngwZu.js";
import { t as Button } from "./button-dtcVAFfQ.js";
import { t as AdminLayout } from "./admin-layout-CQfOgX75.js";
import { t as PageHeader } from "./page-header-BuIs8lTC.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CTjJLkOd.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as Select } from "./select-JYjCUiJU.js";
import { t as StatusPill } from "./status-pill-E3yeJW5Q.js";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { UserPlus } from "lucide-react";
import { useState } from "react";
//#region resources/js/pages/admin/staff/index.tsx
var roleLabel = (r) => r.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
function Staff({ staff, roles }) {
	const { errors } = usePage().props;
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
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ jsx(StatusPill, { status: m.status }), /* @__PURE__ */ jsx(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => router.put(route("admin.staff.update", m.id), {
									role: m.role,
									status: m.status === "active" ? "suspended" : "active"
								}, { preserveScroll: true }),
								children: m.status === "active" ? "Suspend" : "Reactivate"
							})]
						})
					]
				}, m.id))
			})
		]
	});
}
function AddStaff({ roles }) {
	const [open, setOpen] = useState(false);
	const form = useForm({
		name: "",
		email: "",
		role: "content_reviewer"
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
			description: "They receive an email to choose their own password.",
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
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						disabled: form.processing,
						children: "Add and send invite"
					})
				]
			})
		})]
	});
}
//#endregion
export { Staff as default };

//# sourceMappingURL=staff-Ccf4taJK.js.map