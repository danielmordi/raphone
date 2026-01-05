import { isSameUrl } from '@/lib/utils';
import { contacts, dashboard, dialer, messages, settings } from '@/routes';
// import { edit as profileEdit } from '@/routes/profile';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Cog,
    LayoutDashboardIcon,
    MessageSquare,
    Phone,
    Users,
} from 'lucide-react';

const navItems = [
    {
        href: dashboard.url(),
        label: 'Dashboard',
        icon: LayoutDashboardIcon,
    },
    {
        href: dialer.url(),
        label: 'Dialer',
        icon: Phone,
    },
    {
        href: messages.url(),
        label: 'Messages',
        icon: MessageSquare,
    },
    {
        href: contacts.url(),
        label: 'Contacts',
        icon: Users,
    },
    {
        href: settings.url(),
        label: 'Settings',
        icon: Cog,
    },
];

const activeItemStyles =
    'text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100';

export function AppMobileFooter() {
    const page = usePage<SharedData>();
    return (
        <nav className="fixed right-0 bottom-0 left-0 border-t border-border bg-card">
            <div className="mx-auto flex max-w-7xl items-center justify-around gap-0">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isSameUrl(page.url, item.href);
                    return (
                        <Link
                            href={item.href}
                            key={item.href}
                            className="flex flex-1 flex-col items-center justify-center py-4 transition-colors"
                        >
                            <Icon
                                className={`h-6 w-6 transition-colors ${
                                    isActive
                                        ? 'stroke-primary'
                                        : 'stroke-muted-foreground hover:stroke-foreground'
                                }`}
                                strokeWidth={1.5}
                            />
                            <span
                                className={`mt-1 text-xs transition-colors ${
                                    isActive
                                        ? 'font-medium text-primary'
                                        : 'text-muted-foreground'
                                }`}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
