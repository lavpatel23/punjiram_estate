import { t as Button } from "./button-DchFuW0U.js";
import { t as Field } from "./field-CNrzsoPw.js";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./dialog-CKktB_qP.js";
import { t as Textarea } from "./textarea-BwBJ6gME.js";
import { useForm } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
//#region resources/js/components/admin/reason-dialog.tsx
/** Button + dialog that POSTs a mandatory reason (reject, request information …). */
function ReasonDialog({ url, title, description, trigger, submitLabel, variant = "secondary", field = "reason", required = true, extra = {} }) {
	const [open, setOpen] = useState(false);
	const form = useForm({
		...extra,
		[field]: ""
	});
	const submit = (e) => {
		e.preventDefault();
		form.post(url, {
			preserveScroll: true,
			onSuccess: () => {
				form.reset();
				setOpen(false);
			}
		});
	};
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx(Button, {
				variant,
				children: trigger
			})
		}), /* @__PURE__ */ jsx(DialogContent, {
			title,
			description,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [/* @__PURE__ */ jsx(Field, {
					id: `dialog-${field}`,
					label: required ? "Reason (required)" : "Comment (optional)",
					error: form.errors[field],
					children: /* @__PURE__ */ jsx(Textarea, {
						id: `dialog-${field}`,
						value: form.data[field],
						onChange: (e) => form.setData(field, e.target.value),
						required,
						autoFocus: true
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => setOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						type: "submit",
						variant: variant === "danger" ? "danger" : "primary",
						disabled: form.processing || required && form.data[field].trim().length < 5,
						children: submitLabel
					})]
				})]
			})
		})]
	});
}
//#endregion
export { ReasonDialog as t };

//# sourceMappingURL=reason-dialog-B1C-YL7V.js.map