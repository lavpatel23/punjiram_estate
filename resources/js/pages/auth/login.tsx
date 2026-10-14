import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/auth-layout';

export default function Login({ status }: { status?: string }) {
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('login'), { onFinish: () => form.reset('password') });
    };

    return (
        <AuthLayout title="Sign in" description="Buyers and PUNJIRAM staff sign in here.">
            <Head title="Sign in" />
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
                        autoComplete="username"
                        autoFocus
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        aria-invalid={!!form.errors.email}
                        aria-describedby={form.errors.email ? 'email-error' : undefined}
                    />
                </Field>
                <Field id="password" label="Password" error={form.errors.password}>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        aria-invalid={!!form.errors.password}
                    />
                </Field>
                <div className="flex items-center justify-between text-sm">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-ink-900">
                        <input
                            type="checkbox"
                            checked={form.data.remember}
                            onChange={(e) => form.setData('remember', e.target.checked)}
                            className="size-[18px] rounded border-line accent-brand-700"
                        />
                        Remember me
                    </label>
                    <Link href={route('password.request')} className="text-brand-700 underline-offset-4 hover:underline">
                        Forgot password?
                    </Link>
                </div>
                <Button type="submit" className="w-full" disabled={form.processing}>
                    {form.processing ? 'Signing in…' : 'Sign in'}
                </Button>
            </form>
            <p className="mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600">
                New to PUNJIRAM?{' '}
                <Link href={route('register')} className="font-semibold text-brand-700 underline-offset-4 hover:underline">
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}
