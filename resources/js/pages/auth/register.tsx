import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/auth-layout';

export default function Register() {
    const form = useForm({ name: '', email: '', phone: '', password: '', password_confirmation: '', terms: false });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('register'), { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <AuthLayout title="Create your account" description="Save projects, keep comparisons and track your enquiries.">
            <Head title="Create account" />
            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field id="name" label="Full name" error={form.errors.name}>
                    <Input
                        id="name"
                        autoComplete="name"
                        autoFocus
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        aria-invalid={!!form.errors.name}
                    />
                </Field>
                <Field id="email" label="Email" error={form.errors.email}>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        aria-invalid={!!form.errors.email}
                    />
                </Field>
                <Field id="phone" label="Mobile (optional)" error={form.errors.phone} hint="Only used if you send an enquiry.">
                    <Input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                        aria-invalid={!!form.errors.phone}
                    />
                </Field>
                <Field id="password" label="Password" error={form.errors.password}>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        aria-invalid={!!form.errors.password}
                    />
                </Field>
                <Field id="password_confirmation" label="Confirm password" error={form.errors.password_confirmation}>
                    <Input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password_confirmation}
                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                    />
                </Field>
                <div>
                    <label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2 text-sm text-ink-900">
                        <input
                            type="checkbox"
                            checked={form.data.terms}
                            onChange={(e) => form.setData('terms', e.target.checked)}
                            className="mt-0.5 size-[18px] shrink-0 rounded border-line accent-brand-700"
                        />
                        <span>I agree to the Terms of use and Privacy policy.</span>
                    </label>
                    {form.errors.terms && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                            {form.errors.terms}
                        </p>
                    )}
                </div>
                <Button type="submit" className="w-full" disabled={form.processing}>
                    {form.processing ? 'Creating account…' : 'Create account'}
                </Button>
            </form>
            <p className="mt-8 border-t border-ink-900/[0.08] pt-6 text-sm text-ink-600">
                Already have an account?{' '}
                <Link href={route('login')} className="font-semibold text-brand-700 underline-offset-4 hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}
