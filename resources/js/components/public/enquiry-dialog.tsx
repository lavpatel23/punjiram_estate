import { useForm, usePage } from '@inertiajs/react';
import { CalendarCheck, CheckCircle2, MessageSquare } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

type Mode = 'enquiry' | 'site_visit';

interface Props {
    /** Fixed project, or a list to choose from (developer page). */
    project?: { slug: string; name: string };
    projects?: { slug: string; name: string }[];
    configurations?: string[];
    mode?: Mode;
    sourcePage?: 'project_detail' | 'developer_profile' | 'compare';
    trigger: ReactNode;
    variant?: ButtonProps['variant'];
    size?: ButtonProps['size'];
    className?: string;
}

function tomorrow(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
}

/**
 * Enquiry / site-visit form. Consent is required and its exact text is shown; the hidden
 * "website" field is a honeypot for bots. Requests go to PUNJIRAM first, then to the developer.
 */
export function EnquiryDialog({
    project,
    projects = [],
    configurations = [],
    mode: initialMode = 'enquiry',
    sourcePage = 'project_detail',
    trigger,
    variant = 'primary',
    size = 'md',
    className,
}: Props) {
    const { auth, consent } = usePage().props;
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<Mode>(initialMode);
    const [done, setDone] = useState(false);
    const [slug, setSlug] = useState(project?.slug ?? projects[0]?.slug ?? '');

    const form = useForm({
        lead_type: initialMode as string,
        name: auth.user?.name ?? '',
        phone: '',
        email: auth.user?.email ?? '',
        configuration_interest: '',
        message: '',
        preferred_contact: 'phone',
        visit_date: '',
        visit_slot: 'morning',
        visitors_count: 1,
        consent: false,
        website: '',
        source_page: sourcePage,
    });

    const switchMode = (m: Mode) => {
        setMode(m);
        form.setData('lead_type', m);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('enquiries.store', slug), {
            preserveScroll: true,
            onSuccess: () => {
                setDone(true);
                form.reset('message', 'visit_date', 'consent', 'phone');
            },
        });
    };

    const projectName = project?.name ?? projects.find((p) => p.slug === slug)?.name ?? '';

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => {
                setOpen(o);
                if (!o) setDone(false);
                if (o) switchMode(initialMode);
            }}
        >
            <DialogTrigger asChild>
                <Button variant={variant} size={size} className={className}>
                    {trigger}
                </Button>
            </DialogTrigger>
            <DialogContent
                className="sm:max-w-xl sm:rounded-[28px] sm:p-8"
                title={done ? 'Request received' : mode === 'site_visit' ? 'Book a site visit' : 'Send an enquiry'}
                description={projectName ? `for ${projectName}` : undefined}
            >
                {done ? (
                    <div className="space-y-4 text-sm">
                        <p className="flex items-start gap-2.5 rounded-[18px] bg-emerald-50 p-4 text-emerald-900 ring-1 ring-inset ring-emerald-200">
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                            {mode === 'site_visit'
                                ? 'We have your site visit request and will confirm a time with you.'
                                : 'We have your enquiry. Our team will get back to you shortly.'}
                        </p>
                        <p>PUNJIRAM receives your request first and then shares your details with the developer, as you agreed.</p>
                        {auth.user ? (
                            <a
                                href={route('account.enquiries')}
                                className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline"
                            >
                                Track it in your account →
                            </a>
                        ) : (
                            <a
                                href={route('register')}
                                className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline"
                            >
                                Create an account to track your enquiries →
                            </a>
                        )}
                        <Button className="w-full" size="lg" variant="secondary" onClick={() => setOpen(false)}>
                            Close
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={submit} className="space-y-4" noValidate>
                        <div className="grid grid-cols-2 gap-1 rounded-full bg-canvas p-1 ring-1 ring-inset ring-ink-900/[0.06]" role="tablist">
                            {(
                                [
                                    ['enquiry', 'Enquiry', MessageSquare],
                                    ['site_visit', 'Site visit', CalendarCheck],
                                ] as const
                            ).map(([m, text, Icon]) => (
                                <button
                                    key={m}
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === m}
                                    onClick={() => switchMode(m)}
                                    className={cn(
                                        'flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-all duration-300 ease-[var(--ease-out-soft)]',
                                        mode === m
                                            ? 'bg-brand-700 text-canvas shadow-[0_8px_20px_-12px_rgb(18_38_25/0.6)]'
                                            : 'text-ink-600 hover:text-ink-900',
                                    )}
                                >
                                    <Icon className="size-4" aria-hidden /> {text}
                                </button>
                            ))}
                        </div>

                        {projects.length > 0 && !project && (
                            <Field id="enq-project" label="Project">
                                <Select id="enq-project" value={slug} onChange={(e) => setSlug(e.target.value)}>
                                    {projects.map((p) => (
                                        <option key={p.slug} value={p.slug}>
                                            {p.name}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field id="enq-name" label="Your name" error={form.errors.name}>
                                <Input
                                    id="enq-name"
                                    autoComplete="name"
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    aria-invalid={!!form.errors.name}
                                />
                            </Field>
                            <Field id="enq-phone" label="Mobile number" error={form.errors.phone}>
                                <Input
                                    id="enq-phone"
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel"
                                    placeholder="98765 43210"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                    aria-invalid={!!form.errors.phone}
                                />
                            </Field>
                        </div>
                        <Field id="enq-email" label="Email (optional)" error={form.errors.email}>
                            <Input
                                id="enq-email"
                                type="email"
                                autoComplete="email"
                                value={form.data.email ?? ''}
                                onChange={(e) => form.setData('email', e.target.value)}
                                aria-invalid={!!form.errors.email}
                            />
                        </Field>

                        {mode === 'site_visit' ? (
                            <div className="grid gap-3 sm:grid-cols-3">
                                <Field id="enq-date" label="Preferred date" error={form.errors.visit_date}>
                                    <Input
                                        id="enq-date"
                                        type="date"
                                        min={tomorrow()}
                                        value={form.data.visit_date}
                                        onChange={(e) => form.setData('visit_date', e.target.value)}
                                        aria-invalid={!!form.errors.visit_date}
                                    />
                                </Field>
                                <Field id="enq-slot" label="Time" error={form.errors.visit_slot}>
                                    <Select id="enq-slot" value={form.data.visit_slot} onChange={(e) => form.setData('visit_slot', e.target.value)}>
                                        <option value="morning">Morning</option>
                                        <option value="afternoon">Afternoon</option>
                                        <option value="evening">Evening</option>
                                    </Select>
                                </Field>
                                <Field id="enq-visitors" label="Visitors" error={form.errors.visitors_count}>
                                    <Input
                                        id="enq-visitors"
                                        type="number"
                                        min={1}
                                        max={10}
                                        value={form.data.visitors_count}
                                        onChange={(e) => form.setData('visitors_count', Number(e.target.value))}
                                    />
                                </Field>
                            </div>
                        ) : (
                            <>
                                {configurations.length > 0 && (
                                    <Field id="enq-config" label="Interested in">
                                        <Select
                                            id="enq-config"
                                            value={form.data.configuration_interest}
                                            onChange={(e) => form.setData('configuration_interest', e.target.value)}
                                        >
                                            <option value="">Any</option>
                                            {configurations.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </Select>
                                    </Field>
                                )}
                                <Field id="enq-message" label="Message (optional)" error={form.errors.message}>
                                    <Textarea
                                        id="enq-message"
                                        className="min-h-20"
                                        maxLength={1000}
                                        value={form.data.message}
                                        onChange={(e) => form.setData('message', e.target.value)}
                                    />
                                </Field>
                            </>
                        )}

                        <Field id="enq-contact" label="Best way to reach you" error={form.errors.preferred_contact}>
                            <Select
                                id="enq-contact"
                                value={form.data.preferred_contact}
                                onChange={(e) => form.setData('preferred_contact', e.target.value)}
                            >
                                <option value="phone">Phone call</option>
                                <option value="whatsapp">WhatsApp</option>
                                <option value="email">Email</option>
                            </Select>
                        </Field>

                        {/* Honeypot — hidden from people and screen readers. */}
                        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                            <label>
                                Website
                                <input
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.data.website}
                                    onChange={(e) => form.setData('website', e.target.value)}
                                />
                            </label>
                        </div>

                        <div>
                            <label className="flex items-start gap-3 rounded-[18px] bg-canvas p-4 text-sm leading-relaxed">
                                <input
                                    type="checkbox"
                                    checked={form.data.consent}
                                    onChange={(e) => form.setData('consent', e.target.checked)}
                                    className="mt-0.5 size-4 shrink-0 accent-brand-700"
                                />
                                <span>{consent.text}</span>
                            </label>
                            {form.errors.consent && <p className="mt-1 text-xs text-red-600">{form.errors.consent}</p>}
                            {form.errors.lead_type && <p className="mt-1 text-xs text-red-600">{form.errors.lead_type}</p>}
                        </div>

                        <Button type="submit" size="lg" className="w-full" disabled={form.processing || !form.data.consent || !slug}>
                            {form.processing ? 'Sending…' : mode === 'site_visit' ? 'Request site visit' : 'Send enquiry'}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
