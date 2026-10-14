import { t as Button } from "./button-dtcVAFfQ.js";
import { t as Field } from "./field-DnPLCFvz.js";
import { t as Input } from "./input-DyluT9yd.js";
import { t as AuthLayout } from "./auth-layout-D7__Fn4m.js";
import { Head, Link, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/auth/login.tsx
function Login({ status }) {
	const form = useForm({
		email: "",
		password: "",
		remember: false
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("login"), { onFinish: () => form.reset("password") });
	};
	return /* @__PURE__ */ jsxs(AuthLayout, {
		title: "Sign in",
		description: "Buyers and PUNJIRAM staff sign in here.",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Sign in" }),
			status && /* @__PURE__ */ jsx("p", {
				className: "mb-6 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700",
				role: "status",
				children: status
			}),
			/* @__PURE__ */ jsxs("form", {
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
							autoComplete: "username",
							autoFocus: true,
							value: form.data.email,
							onChange: (e) => form.setData("email", e.target.value),
							"aria-invalid": !!form.errors.email,
							"aria-describedby": form.errors.email ? "email-error" : void 0
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "password",
						label: "Password",
						error: form.errors.password,
						children: /* @__PURE__ */ jsx(Input, {
							id: "password",
							type: "password",
							autoComplete: "current-password",
							value: form.data.password,
							onChange: (e) => form.setData("password", e.target.value),
							"aria-invalid": !!form.errors.password
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "flex min-h-11 cursor-pointer items-center gap-2.5 text-ink-900",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: form.data.remember,
								onChange: (e) => form.setData("remember", e.target.checked),
								className: "size-[18px] rounded border-line accent-brand-700"
							}), "Remember me"]
						}), /* @__PURE__ */ jsx(Link, {
							href: route("password.request"),
							className: "text-brand-700 underline-offset-4 hover:underline",
							children: "Forgot password?"
						})]
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						className: "w-full",
						disabled: form.processing,
						children: form.processing ? "Signing in…" : "Sign in"
					})
				]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600",
				children: [
					"New to PUNJIRAM?",
					" ",
					/* @__PURE__ */ jsx(Link, {
						href: route("register"),
						className: "font-semibold text-brand-700 underline-offset-4 hover:underline",
						children: "Create an account"
					})
				]
			})
		]
	});
}
//#endregion
export { Login as default };

//# sourceMappingURL=login-BJmzuxon.js.map