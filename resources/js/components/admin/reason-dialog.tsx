import { useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';

/** Button + dialog that POSTs a mandatory reason (reject, request information …). */
export function ReasonDialog({
    url,
    title,
    description,
    trigger,
    submitLabel,
    variant = 'secondary',
    field = 'reason',
    required = true,
    extra = {},
}: {
    url: string;
    title: string;
    description?: string;
    trigger: ReactNode;
    submitLabel: string;
    variant?: ButtonProps['variant'];
    field?: 'reason' | 'comment';
    required?: boolean;
    /** Extra fields posted with the reason, e.g. { action: 'reject' }. */
    extra?: Record<string, string>;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm<Record<string, string>>({ ...extra, [field]: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(url, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={variant}>{trigger}</Button>
            </DialogTrigger>
            <DialogContent title={title} description={description}>
                <form onSubmit={submit} className="space-y-4">
                    <Field id={`dialog-${field}`} label={required ? 'Reason (required)' : 'Comment (optional)'} error={form.errors[field]}>
                        <Textarea
                            id={`dialog-${field}`}
                            value={form.data[field]}
                            onChange={(e) => form.setData(field, e.target.value)}
                            required={required}
                            autoFocus
                        />
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={variant === 'danger' ? 'danger' : 'primary'}
                            disabled={form.processing || (required && form.data[field].trim().length < 5)}
                        >
                            {submitLabel}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
