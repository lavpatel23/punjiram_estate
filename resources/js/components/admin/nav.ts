import {
    BookOpenCheck,
    Building2,
    ClipboardCheck,
    Copy,
    DatabaseZap,
    FileText,
    Gavel,
    History,
    Inbox,
    Keyboard,
    LayoutDashboard,
    MapPin,
    Network,
    Newspaper,
    ShieldCheck,
    Sparkles,
    Tags,
    Users,
    type LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    /** Spatie permission needed to see the item (super admin sees everything). */
    permission: string;
    /** Not built yet — shown muted so staff can see what's coming. */
    soon?: boolean;
}

export interface AdminNavGroup {
    label: string;
    items: AdminNavItem[];
}

/** Sidebar structure from DESIGN §7.1. */
export const ADMIN_NAV: AdminNavGroup[] = [
    { label: 'Overview', items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard, permission: 'admin.access' }] },
    {
        label: 'Data',
        items: [
            { label: 'RERA imports', href: '/admin/imports', icon: DatabaseZap, permission: 'imports.run' },
            { label: 'RERA changes', href: '/admin/rera-changes', icon: History, permission: 'review.rera_change' },
        ],
    },
    {
        label: 'Review',
        items: [
            { label: 'Review queue', href: '/admin/review', icon: ClipboardCheck, permission: 'admin.access' },
            { label: 'Brand suggestions', href: '/admin/brand-suggestions', icon: Network, permission: 'developers.manage' },
        ],
    },
    {
        label: 'Content',
        items: [
            { label: 'Data entry', href: '/admin/data-entry', icon: Keyboard, permission: 'projects.manage' },
            {
                label: 'Developers',
                href: '/admin/developers',
                icon: Building2,
                permission: 'developers.manage|developers.publish|verification.manage',
            },
            { label: 'Projects', href: '/admin/projects', icon: BookOpenCheck, permission: 'projects.manage|projects.publish' },
            { label: 'Categories & SEO', href: '/admin/categories', icon: Tags, permission: 'categories.manage' },
        ],
    },
    {
        label: 'Records',
        items: [
            { label: 'Public records', href: '/admin/public-records', icon: Newspaper, permission: 'records.manage' },
            { label: 'Court cases', href: '/admin/legal-cases', icon: Gavel, permission: 'records.manage' },
        ],
    },
    { label: 'Documents', items: [{ label: 'Documents', href: '/admin/documents', icon: FileText, permission: 'documents.manage', soon: true }] },
    { label: 'Leads', items: [{ label: 'Enquiries', href: '/admin/leads', icon: Inbox, permission: 'leads.manage' }] },
    {
        label: 'Verification',
        items: [
            { label: 'Verification checks', href: '/admin/verification', icon: ShieldCheck, permission: 'verification.manage', soon: true },
            { label: 'Duplicates', href: '/admin/duplicates', icon: Copy, permission: 'review.duplicate', soon: true },
        ],
    },
    {
        label: 'System',
        items: [
            { label: 'Cities & localities', href: '/admin/localities', icon: MapPin, permission: 'reference.manage' },
            { label: 'Amenities', href: '/admin/amenities', icon: Sparkles, permission: 'reference.manage' },
            { label: 'Staff & roles', href: '/admin/staff', icon: Users, permission: 'staff.manage' },
            { label: 'Audit log', href: '/admin/audit', icon: History, permission: 'audit.view' },
        ],
    },
];

export function visibleNav(permissions: string[], roles: string[]): AdminNavGroup[] {
    const isSuper = roles.includes('super_admin');
    return ADMIN_NAV.map((group) => ({
        ...group,
        // "a|b" means any of the listed permissions (same as the route middleware).
        items: group.items.filter((item) => isSuper || item.permission.split('|').some((p) => permissions.includes(p))),
    })).filter((group) => group.items.length > 0);
}

/** Nav item whose href is the longest prefix of the path ("/admin/projects/12" → Projects). */
export function sectionFor(path: string): AdminNavItem | undefined {
    return ADMIN_NAV.flatMap((g) => g.items)
        .filter((i) => !i.soon && (path === i.href || path.startsWith(i.href + '/')))
        .sort((a, b) => b.href.length - a.href.length)[0];
}
