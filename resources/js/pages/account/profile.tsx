import { Head, usePage } from '@inertiajs/react';
import { useForm } from '@inertiajs/react';
import { KeyRound, UserRound } from 'lucide-react';
import { type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AccountLayout from '@/layouts/account-layout';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

interface Props {
    profile: { name: string; email: string | null; phone: string | null; role: string | null; lastLoginAt: string | null };
}

export default function Profile({ profile }: Props) {
    const { auth } = usePage().props;
    const staff = !!auth.user?.isStaff;

    const details = useForm({ name: profile.name, email: profile.email ?? '', phone: profile.phone ?? '' });
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });

    const saveDetails = (e: FormEvent) => {
        e.preventDefault();
        details.put(route('account.profile.update'), { preserveScroll: true });
    };

    const savePassword = (e: FormEvent) => {
        e.preventDefault();
        password.put(route('account.profile.password'), { preserveScroll: true, onSuccess: () => password.reset() });
    };

    const body = (
        <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink-900">
                    <UserRound className="size-5 text-brand-700" aria-hidden /> Your details
                </h2>
                <form onSubmit={saveDetails} className="mt-4 space-y-4">
                    <Field id="profile-name" label="Name" error={details.errors.name}>
                        <Input id="profile-name" value={details.data.name} onChange={(e) => details.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="profile-email" label="Email" error={details.errors.email} hint="You sign in with this address.">
                        <Input
                            id="profile-email"
                            type="email"
                            value={details.data.email}
                            onChange={(e) => details.setData('email', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="profile-phone" label="Phone" error={details.errors.phone}>
                        <Input id="profile-phone" value={details.data.phone} onChange={(e) => details.setData('phone', e.target.value)} />
                    </Field>
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-ink-400">
                            {profile.role && <>Role: {profile.role.replace(/_/g, ' ')} · </>}
                            last sign-in {formatDate(profile.lastLoginAt)}
                        </p>
                        <Button type="submit" disabled={details.processing}>
                            Save details
                        </Button>
                    </div>
                </form>
            </Card>

            <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink-900">
                    <KeyRound className="size-5 text-brand-700" aria-hidden /> Change password
                </h2>
                <form onSubmit={savePassword} className="mt-4 space-y-4">
                    <Field id="current_password" label="Current password" error={password.errors.current_password}>
                        <Input
                            id="current_password"
                            type="password"
                            autoComplete="current-password"
                            value={password.data.current_password}
                            onChange={(e) => password.setData('current_password', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="new_password" label="New password" error={password.errors.password} hint="At least 8 characters.">
                        <Input
                            id="new_password"
                            type="password"
                            autoComplete="new-password"
                            value={password.data.password}
                            onChange={(e) => password.setData('password', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="password_confirmation" label="Repeat new password" error={password.errors.password_confirmation}>
                        <Input
                            id="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={password.data.password_confirmation}
                            onChange={(e) => password.setData('password_confirmation', e.target.value)}
                            required
                        />
                    </Field>
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-ink-400">Other devices are signed out.</p>
                        <Button type="submit" disabled={password.processing}>
                            Change password
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );

    // Staff stay inside the admin shell; buyers get their account layout.
    return staff ? (
        <AdminLayout title="Your account">
            <Head title="Your account" />
            <PageHeader title="Your account" description="Your name, sign-in address and password." icon={UserRound} />
            {body}
        </AdminLayout>
    ) : (
        <AccountLayout title="Your account" description="Your name, sign-in address and password.">
            <Head title="Your account" />
            {body}
        </AccountLayout>
    );
}
