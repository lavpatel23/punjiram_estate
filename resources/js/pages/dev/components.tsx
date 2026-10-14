import { Head } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2, Inbox } from 'lucide-react';

import { DataTable } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { StatTile } from '@/components/shared/stat-tile';
import { VerificationBadge } from '@/components/shared/verification-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/utils';
import type { VerificationStatus } from '@/types';

interface Row {
    project: string;
    rera: string;
    status: VerificationStatus;
}

const rows: Row[] = [
    { project: 'Sample Residences', rera: 'PR/GJ/AHMEDABAD/…/RAA00000', status: 'verified' },
    { project: 'Sample Heights', rera: 'PR/GJ/AHMEDABAD/…/RAA00001', status: 'under_review' },
];

const columns: ColumnDef<Row, unknown>[] = [
    { header: 'Project', accessorKey: 'project' },
    { header: 'RERA number', accessorKey: 'rera' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <VerificationBadge status={getValue() as VerificationStatus} /> },
];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

export default function Components({ statuses }: { statuses: VerificationStatus[] }) {
    return (
        <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-10">
            <Head title="Component gallery" />
            <div>
                <h1 className="text-3xl font-bold">Component gallery</h1>
                <p className="mt-1 text-sm text-ink-400">Local only. Every shared component in its states (DESIGN.md §5).</p>
            </div>

            <Section title="Verification badges" description="Click a badge with a source to see the source popover.">
                <div className="flex flex-wrap gap-2">
                    {statuses.map((s) => (
                        <VerificationBadge key={s} status={s} />
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    <VerificationBadge
                        status="verified"
                        size="md"
                        source={{
                            name: 'GujRERA portal',
                            url: 'https://gujrera.gujarat.gov.in/',
                            checkedAt: '2026-10-01',
                            verifiedByRole: 'Data / RERA reviewer',
                        }}
                    />
                    <VerificationBadge status="developer_provided" size="md" source={{ name: 'Developer submission', checkedAt: '2026-09-20' }} />
                </div>
            </Section>

            <Section title="Buttons">
                <div className="flex flex-wrap gap-2">
                    <Button>Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="accent">Accent</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                    <Button variant="danger">Danger</Button>
                    <Button disabled>Disabled</Button>
                </div>
            </Section>

            <Section title="Form fields">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="g-name" label="Name" hint="Helper text">
                        <Input id="g-name" placeholder="Type here" />
                    </Field>
                    <Field id="g-err" label="With error" error="This field is required.">
                        <Input id="g-err" aria-invalid />
                    </Field>
                </div>
            </Section>

            <Section title="Stat tiles">
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatTile label="Total projects" value={12} icon={Building2} />
                    <StatTile label="Starting price" value={formatPrice(12500000)} hint="₹ in Indian units" />
                    <StatTile label="Leads (7d)" value={4} icon={Inbox} />
                </div>
            </Section>

            <Section title="Data table">
                <DataTable columns={columns} data={rows} />
            </Section>

            <Section title="Dialog">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="secondary">Open dialog</Button>
                    </DialogTrigger>
                    <DialogContent title="Send an enquiry" description="Bottom sheet on mobile, centred dialog on desktop.">
                        <p className="text-sm">Dialog body.</p>
                    </DialogContent>
                </Dialog>
            </Section>

            <Section title="Empty state and skeleton">
                <div className="grid gap-4 md:grid-cols-2">
                    <EmptyState icon={Inbox} title="No enquiries yet" description="Leads will appear here." />
                    <div className="space-y-3">
                        <Skeleton className="h-40 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </div>
            </Section>
        </div>
    );
}
