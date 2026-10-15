import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as AuthLayout } from "./auth-layout-BgXSbIiw.js";
import { Head, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/auth/reset-password.tsx
function ResetPassword({ token, email }) {
	const form = useForm({
		token,
		email,
		password: "",
		password_confirmation: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("password.store"), { onFinish: () => form.reset("password", "password_confirmation") });
	};
	return /* @__PURE__ */ jsxs(AuthLayout, {
		title: "Choose a new password",
		children: [/* @__PURE__ */ jsx(Head, { title: "Reset password" }), /* @__PURE__ */ jsxs("form", {
			onSubmit: submit,
			className: "space-y-5",
			noValidate: true,
			children: [
				/* @__PURE__ */ jsx(Field, {
					id: "email",
					label: "Email",
					error: form.errors.email,
					children: /* @__PURE__ */ jsx(Input, {
						id: "email",
						type: "email",
						autoComplete: "email",
						value: form.data.email,
						onChange: (e) => form.setData("email", e.target.value),
						"aria-invalid": !!form.errors.email
					})
				}),
				/* @__PURE__ */ jsx(Field, {
					id: "password",
					label: "New password",
					error: form.errors.password,
					children: /* @__PURE__ */ jsx(Input, {
						id: "password",
						type: "password",
						autoComplete: "new-password",
						autoFocus: true,
						value: form.data.password,
						onChange: (e) => form.setData("password", e.target.value),
						"aria-invalid": !!form.errors.password
					})
				}),
				/* @__PURE__ */ jsx(Field, {
					id: "password_confirmation",
					label: "Confirm new password",
					error: form.errors.password_confirmation,
					children: /* @__PURE__ */ jsx(Input, {
						id: "password_confirmation",
						type: "password",
						autoComplete: "new-password",
						value: form.data.password_confirmation,
						onChange: (e) => form.setData("password_confirmation", e.target.value)
					})
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					className: "w-full",
					disabled: form.processing,
					children: "Reset password"
				})
			]
		})]
	});
}
//#endregion
export { ResetPassword as default };

//# sourceMappingURL=reset-password-pJ__XZAM.js.map