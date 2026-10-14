import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/auth-layout';

export default function ForgotPassword({ status }: { status?: string }) {
    const form = useForm({ email: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('password.email'));
    };

    return (
        <AuthLayout title="Reset your password" description="We'll email you a link to choose a new password.">
            <Head title="Forgot password" />
            {status && (
                <p className="mb-6 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700" role="status">
                    {status}
                </p>
            )}
            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field id="email" label="Email" error={form.errors.email}>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        autoFocus
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        aria-invalid={!!form.errors.email}
                    />
                </Field>
                <Button type="submit" className="w-full" disabled={form.processing}>
                    Email reset link
                </Button>
            </form>
            <p className="mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600">
                <Link href={route('login')} className="text-brand-700 underline-offset-4 hover:underline">
                    Back to sign in
                </Link>
            </p>
        </AuthLayout>
    );
}
