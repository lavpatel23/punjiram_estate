import { r as formatDate } from "./utils-Dwg57jGR.js";
import { t as AccountLayout } from "./account-layout-DEShBmbT.js";
import { t as Card } from "./card-r0o9QNA4.js";
import { t as AdminLayout } from "./admin-layout-BcvMy8TI.js";
import { t as PageHeader } from "./page-header-CuNkc8jc.js";
import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { t as Input } from "./input-DJE0FIpq.js";
import { Head, useForm, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { KeyRound, UserRound } from "lucide-react";
//#region resources/js/pages/account/profile.tsx
function Profile({ profile }) {
	const { auth } = usePage().props;
	const staff = !!auth.user?.isStaff;
	const details = useForm({
		name: profile.name,
		email: profile.email ?? "",
		phone: profile.phone ?? ""
	});
	const password = useForm({
		current_password: "",
		password: "",
		password_confirmation: ""
	});
	const saveDetails = (e) => {
		e.preventDefault();
		details.put(route("account.profile.update"), { preserveScroll: true });
	};
	const savePassword = (e) => {
		e.preventDefault();
		password.put(route("account.profile.password"), {
			preserveScroll: true,
			onSuccess: () => password.reset()
		});
	};
	const body = /* @__PURE__ */ jsxs("div", {
		className: "grid gap-5 lg:grid-cols-2",
		children: [/* @__PURE__ */ jsxs(Card, {
			className: "p-5 sm:p-6",
			children: [/* @__PURE__ */ jsxs("h2", {
				className: "flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink-900",
				children: [/* @__PURE__ */ jsx(UserRound, {
					className: "size-5 text-brand-700",
					"aria-hidden": true
				}), " Your details"]
			}), /* @__PURE__ */ jsxs("form", {
				onSubmit: saveDetails,
				className: "mt-4 space-y-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "profile-name",
						label: "Name",
						error: details.errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "profile-name",
							value: details.data.name,
							onChange: (e) => details.setData("name", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "profile-email",
						label: "Email",
						error: details.errors.email,
						hint: "You sign in with this address.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "profile-email",
							type: "email",
							value: details.data.email,
							onChange: (e) => details.setData("email", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "profile-phone",
						label: "Phone",
						error: details.errors.phone,
						children: /* @__PURE__ */ jsx(Input, {
							id: "profile-phone",
							value: details.data.phone,
							onChange: (e) => details.setData("phone", e.target.value)
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "text-xs text-ink-400",
							children: [
								profile.role && /* @__PURE__ */ jsxs(Fragment, { children: [
									"Role: ",
									profile.role.replace(/_/g, " "),
									" · "
								] }),
								"last sign-in ",
								formatDate(profile.lastLoginAt)
							]
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: details.processing,
							children: "Save details"
						})]
					})
				]
			})]
		}), /* @__PURE__ */ jsxs(Card, {
			className: "p-5 sm:p-6",
			children: [/* @__PURE__ */ jsxs("h2", {
				className: "flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink-900",
				children: [/* @__PURE__ */ jsx(KeyRound, {
					className: "size-5 text-brand-700",
					"aria-hidden": true
				}), " Change password"]
			}), /* @__PURE__ */ jsxs("form", {
				onSubmit: savePassword,
				className: "mt-4 space-y-4",
				children: [
					/* @__PURE__ */ jsx(Field, {
						id: "current_password",
						label: "Current password",
						error: password.errors.current_password,
						children: /* @__PURE__ */ jsx(Input, {
							id: "current_password",
							type: "password",
							autoComplete: "current-password",
							value: password.data.current_password,
							onChange: (e) => password.setData("current_password", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "new_password",
						label: "New password",
						error: password.errors.password,
						hint: "At least 8 characters.",
						children: /* @__PURE__ */ jsx(Input, {
							id: "new_password",
							type: "password",
							autoComplete: "new-password",
							value: password.data.password,
							onChange: (e) => password.setData("password", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						id: "password_confirmation",
						label: "Repeat new password",
						error: password.errors.password_confirmation,
						children: /* @__PURE__ */ jsx(Input, {
							id: "password_confirmation",
							type: "password",
							autoComplete: "new-password",
							value: password.data.password_confirmation,
							onChange: (e) => password.setData("password_confirmation", e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-ink-400",
							children: "Other devices are signed out."
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: password.processing,
							children: "Change password"
						})]
					})
				]
			})]
		})]
	});
	return staff ? /* @__PURE__ */ jsxs(AdminLayout, {
		title: "Your account",
		children: [
			/* @__PURE__ */ jsx(Head, { title: "Your account" }),
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Your account",
				description: "Your name, sign-in address and password.",
				icon: UserRound
			}),
			body
		]
	}) : /* @__PURE__ */ jsxs(AccountLayout, {
		title: "Your account",
		description: "Your name, sign-in address and password.",
		children: [/* @__PURE__ */ jsx(Head, { title: "Your account" }), body]
	});
}
//#endregion
export { Profile as default };

//# sourceMappingURL=profile-uZuC4lS2.js.map