import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as AuthLayout } from "./auth-layout-BgXSbIiw.js";
import { Head, Link, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/auth/forgot-password.tsx
function ForgotPassword({ status }) {
	const form = useForm({ email: "" });
	const submit = (e) => {
		e.preventDefault();
		form.post(route("password.email"));
	};
	return /* @__PURE__ */ jsxs(AuthLayout, {
		title: "Reset your password",
		description: "We'll email you a link to choose a new password.",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Forgot password" }),
			status && /* @__PURE__ */ jsx("p", {
				className: "mb-6 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700",
				role: "status",
				children: status
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-5",
				noValidate: true,
				children: [/* @__PURE__ */ jsx(Field, {
					id: "email",
					label: "Email",
					error: form.errors.email,
					children: /* @__PURE__ */ jsx(Input, {
						id: "email",
						type: "email",
						autoComplete: "email",
						autoFocus: true,
						value: form.data.email,
						onChange: (e) => form.setData("email", e.target.value),
						"aria-invalid": !!form.errors.email
					})
				}), /* @__PURE__ */ jsx(Button, {
					type: "submit",
					className: "w-full",
					disabled: form.processing,
					children: "Email reset link"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600",
				children: /* @__PURE__ */ jsx(Link, {
					href: route("login"),
					className: "text-brand-700 underline-offset-4 hover:underline",
					children: "Back to sign in"
				})
			})
		]
	});
}
//#endregion
export { ForgotPassword as default };

//# sourceMappingURL=forgot-password-dntm7Sra.js.map