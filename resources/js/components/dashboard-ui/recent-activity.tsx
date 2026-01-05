import { MessageSquare, Phone, User } from 'lucide-react';

const activities = [
    {
        type: 'call',
        name: 'Sarah Johnson',
        time: '2 min ago',
        status: 'Incoming',
        icon: Phone,
    },
    {
        type: 'message',
        name: 'Mike Chen',
        time: '15 min ago',
        status: '2 messages',
        icon: MessageSquare,
    },
    {
        type: 'contact',
        name: 'New contact added',
        time: '1 hour ago',
        status: 'Jessica Smith',
        icon: User,
    },
];

export default function RecentActivity() {
    return (
        <div className="space-y-2">
            {activities.map((activity, idx) => {
                const Icon = activity.icon;
                return (
                    <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <Icon
                                className="h-5 w-5 text-primary"
                                strokeWidth={1.5}
                            />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">
                                {activity.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {activity.status}
                            </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {activity.time}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
