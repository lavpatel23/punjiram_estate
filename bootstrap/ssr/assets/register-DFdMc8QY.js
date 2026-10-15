import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { t as AuthLayout } from "./auth-layout-BgXSbIiw.js";
import { Head, Link, useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/pages/auth/register.tsx
function Register() {
	const form = useForm({
		name: "",
		email: "",
		phone: "",
		password: "",
		password_confirmation: "",
		terms: false
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(route("register"), { onFinish: () => form.reset("password", "password_confirmation") });
	};
	return /* @__PURE__ */ jsxs(AuthLayout, {
		title: "Create your account",
		description: "Save projects, keep comparisons and track your enquiries.",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Create account" }),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-5",
				noValidate: true,
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "name",
						label: "Full name",
						error: form.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "name",
							autoComplete: "name",
							autoFocus: true,
							value: form.data.name,
							onChange: (e) => form.setData("name", e.target.value),
							"aria-invalid": !!form.errors.name
						})
					}),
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
						id: "phone",
						label: "Mobile (optional)",
						error: form.errors.phone,
						hint: "Only used if you send an enquiry.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "phone",
							type: "tel",
							autoComplete: "tel",
							placeholder: "+91",
							value: form.data.phone,
							onChange: (e) => form.setData("phone", e.target.value),
							"aria-invalid": !!form.errors.phone
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "password",
						label: "Password",
						error: form.errors.password,
						children: /* @__PURE__ */ jsx(Input, {
							id: "password",
							type: "password",
							autoComplete: "new-password",
							value: form.data.password,
							onChange: (e) => form.setData("password", e.target.value),
							"aria-invalid": !!form.errors.password
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "password_confirmation",
						label: "Confirm password",
						error: form.errors.password_confirmation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "password_confirmation",
							type: "password",
							autoComplete: "new-password",
							value: form.data.password_confirmation,
							onChange: (e) => form.setData("password_confirmation", e.target.value)
						})
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
						className: "flex min-h-11 cursor-pointer items-start gap-2.5 py-2 text-sm text-ink-900",
						children: [/* @__PURE__ */ jsx("input", {
							type: "checkbox",
							checked: form.data.terms,
							onChange: (e) => form.setData("terms", e.target.checked),
							className: "mt-0.5 size-[18px] shrink-0 rounded border-line accent-brand-700"
						}), /* @__PURE__ */ jsx("span", { children: "I agree to the Terms of use and Privacy policy." })]
					}), form.errors.terms && /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-xs text-red-600",
						role: "alert",
						children: form.errors.terms
					})] }),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						className: "w-full",
						disabled: form.processing,
						children: form.processing ? "Creating account…" : "Create account"
					})
				]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600",
				children: [
					"Already have an account?",
					" ",
					/* @__PURE__ */ jsx(Link, {
						href: route("login"),
						className: "font-semibold text-brand-700 underline-offset-4 hover:underline",
						children: "Sign in"
					})
				]
			})
		]
	});
}
//#endregion
export { Register as default };

//# sourceMappingURL=register-DFdMc8QY.js.map