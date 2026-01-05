import { Link } from '@inertiajs/react';
import { MessageSquare, Phone, Search } from 'lucide-react';

const actions = [
    {
        label: 'New Call',
        icon: Phone,
        href: '/dialer',
        color: 'from-blue-500/10 to-blue-500/5',
        iconColor: 'text-blue-600',
        borderColor: 'border-blue-500/20',
    },
    {
        label: 'New Message',
        icon: MessageSquare,
        href: '/messages',
        color: 'from-green-500/10 to-green-500/5',
        iconColor: 'text-green-600',
        borderColor: 'border-green-500/20',
    },
    {
        label: 'Find Contact',
        icon: Search,
        href: '/contacts',
        color: 'from-purple-500/10 to-purple-500/5',
        iconColor: 'text-purple-600',
        borderColor: 'border-purple-500/20',
    },
];

export default function QuickActions() {
    return (
        <div className="grid grid-cols-3 gap-3">
            {actions.map((action) => {
                const Icon = action.icon;
                return (
                    <Link
                        key={action.label}
                        href={action.href}
                        className={`flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br ${action.color} border p-4 ${action.borderColor} transition-all hover:shadow-md active:scale-95`}
                    >
                        <Icon
                            className={`h-5 w-5 ${action.iconColor}`}
                            strokeWidth={1.5}
                        />
                        <span className="text-center text-xs font-medium text-foreground">
                            {action.label}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}
