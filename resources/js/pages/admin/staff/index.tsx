import { Head, router, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/shared/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/utils';

interface Member {
    id: number;
    name: string;
    email: string | null;
    role: string | null;
    status: string;
    lastLoginAt: string | null;
}

const roleLabel = (r: string) => r.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function Staff({ staff, roles }: { staff: Member[]; roles: string[] }) {
    const { errors } = usePage().props;
    const [editing, setEditing] = useState<Member | null>(null);
    const [settingPassword, setSettingPassword] = useState<Member | null>(null);

    return (
        <AdminLayout title="Staff & roles">
            <Head title="Staff & roles" />
            <PageHeader
                title="Staff & roles"
                description="Each person has one role. Whoever starts an import can't approve it — keep at least two RERA reviewers."
                actions={<AddStaff roles={roles} />}
            />
            {errors.role && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{errors.role}</p>}
            <Card className="divide-y divide-line">
                {staff.map((m) => (
                    <div key={m.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
                        <div className="min-w-0 flex-1">
                            <p className="font-medium text-ink-900">{m.name}</p>
                            <p className="truncate text-xs text-ink-400">
                                {m.email} · last sign-in {formatDate(m.lastLoginAt)}
                            </p>
                        </div>
                        <Select
                            className="md:w-56"
                            value={m.role ?? ''}
                            aria-label={`Role for ${m.name}`}
                            onChange={(e) =>
                                router.put(route('admin.staff.update', m.id), { role: e.target.value, status: m.status }, { preserveScroll: true })
                            }
                        >
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {roleLabel(r)}
                                </option>
                            ))}
                        </Select>
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusPill status={m.status} />
                            <Button variant="ghost" size="sm" onClick={() => setEditing(m)}>
                                <Pencil /> Edit
                            </Button>
                            <Button variant="ghost" size="sm" title="Set a password for them" onClick={() => setSettingPassword(m)}>
                                <KeyRound /> Set password
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    router.put(
                                        route('admin.staff.update', m.id),
                                        { role: m.role, status: m.status === 'active' ? 'suspended' : 'active' },
                                        { preserveScroll: true },
                                    )
                                }
                            >
                                {m.status === 'active' ? 'Suspend' : 'Reactivate'}
                            </Button>
                        </div>
                    </div>
                ))}
            </Card>

            <EditStaff key={editing?.id} member={editing} roles={roles} onClose={() => setEditing(null)} />
            <SetPassword key={`pw-${settingPassword?.id}`} member={settingPassword} onClose={() => setSettingPassword(null)} />
        </AdminLayout>
    );
}

/** Name, sign-in address, role and status of someone already added. */
function EditStaff({ member, roles, onClose }: { member: Member | null; roles: string[]; onClose: () => void }) {
    const form = useForm({
        name: member?.name ?? '',
        email: member?.email ?? '',
        role: member?.role ?? roles[0],
        status: member?.status ?? 'active',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (member) form.put(route('admin.staff.update', member.id), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open={member !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent title={member ? `Edit ${member.name}` : 'Edit staff'}>
                <form onSubmit={submit} className="space-y-4">
                    <Field id="edit-name" label="Name" error={form.errors.name}>
                        <Input id="edit-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                    </Field>
                    <Field id="edit-email" label="Work email" error={form.errors.email} hint="They sign in with this address.">
                        <Input
                            id="edit-email"
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            required
                        />
                    </Field>
                    <Field id="edit-role" label="Role" error={form.errors.role}>
                        <Select id="edit-role" value={form.data.role ?? ''} onChange={(e) => form.setData('role', e.target.value)}>
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {roleLabel(r)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="edit-status" label="Status" error={form.errors.status}>
                        <Select id="edit-status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                            <option value="active">Active</option>
                            <option value="suspended">Suspended</option>
                        </Select>
                    </Field>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Save changes
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function AddStaff({ roles }: { roles: string[] }) {
    const [open, setOpen] = useState(false);
    const form = useForm({ name: '', email: '', role: 'content_reviewer', password: '', password_confirmation: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('admin.staff.store'), {
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus /> Add staff
                </Button>
            </DialogTrigger>
            <DialogContent title="Add a staff member" description="You set the password here and give it to them — no email is sent.">
                <form onSubmit={submit} className="space-y-4">
                    <Field id="staff-name" label="Name" error={form.errors.name}>
                        <Input id="staff-name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                    </Field>
                    <Field id="staff-email" label="Work email" error={form.errors.email}>
                        <Input id="staff-email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                    </Field>
                    <Field id="staff-role" label="Role" error={form.errors.role}>
                        <Select id="staff-role" value={form.data.role} onChange={(e) => form.setData('role', e.target.value)}>
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {roleLabel(r)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field id="staff-password" label="Password" error={form.errors.password} hint="At least 8 characters. They can change it later.">
                        <div className="flex gap-2">
                            <Input
                                id="staff-password"
                                type="text"
                                autoComplete="new-password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                required
                            />
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    const generated = suggestPassword();
                                    form.setData((d) => ({ ...d, password: generated, password_confirmation: generated }));
                                }}
                            >
                                Generate
                            </Button>
                        </div>
                    </Field>
                    <Field id="staff-password-confirm" label="Repeat password" error={form.errors.password_confirmation}>
                        <Input
                            id="staff-password-confirm"
                            type="text"
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                            required
                        />
                    </Field>
                    <Button type="submit" disabled={form.processing}>
                        Add staff member
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Makes a password that is easy to read out and still hard to guess. */
function suggestPassword() {
    const words = ['amber', 'basalt', 'cobalt', 'delta', 'ember', 'fjord', 'granite', 'harbour', 'indigo', 'juniper', 'kestrel', 'lantern'];
    const pick = () => words[Math.floor(Math.random() * words.length)];
    return `${pick()}-${pick()}-${Math.floor(Math.random() * 9000) + 1000}`;
}

/**
 * The super admin sets the password here and passes it on themselves — there is no emailed link.
 * It is shown while being typed so it can be copied, and never stored anywhere but the hash.
 */
function SetPassword({ member, onClose }: { member: Member | null; onClose: () => void }) {
    const [show, setShow] = useState(true);
    const form = useForm({ password: '', password_confirmation: '' });

    const fill = () => {
        const generated = suggestPassword();
        form.setData({ password: generated, password_confirmation: generated });
        setShow(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (member) form.put(route('admin.staff.password', member.id), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open={member !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                title={member ? `Set a password for ${member.name}` : 'Set a password'}
                description="Give it to them directly. They can change it afterwards under Your account."
            >
                <form onSubmit={submit} className="space-y-4">
                    <Field id="set-password" label="New password" error={form.errors.password} hint="At least 8 characters.">
                        <div className="flex gap-2">
                            <Input
                                id="set-password"
                                type={show ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                required
                            />
                            <Button type="button" variant="secondary" onClick={fill}>
                                Generate
                            </Button>
                        </div>
                    </Field>
                    <Field id="set-password-confirm" label="Repeat password" error={form.errors.password_confirmation}>
                        <Input
                            id="set-password-confirm"
                            type={show ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                            required
                        />
                    </Field>
                    <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink-900">
                        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show the password
                    </label>
                    <p className="text-xs text-ink-400">Setting a password signs them out of every other device.</p>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Set password
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
