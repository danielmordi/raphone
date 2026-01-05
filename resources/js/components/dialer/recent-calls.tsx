import { Phone, Clock, ArrowUpRight, ArrowDownLeft, PhoneMissed } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RecentCallsProps {
    calls: any[];
    isLoading?: boolean;
    onRefresh?: () => void;
}

export default function RecentCalls({ calls, isLoading, onRefresh }: RecentCallsProps) {
    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="h-8 w-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (calls.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-6 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Phone className="h-8 w-8 opacity-20" />
                </div>
                <p className="text-sm font-medium">No recent calls</p>
                <p className="text-xs">Your call history will appear here once you start making or receiving calls.</p>
                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        className="mt-4 text-xs text-primary hover:underline"
                    >
                        Refresh
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto px-6 py-4">
            <div className="space-y-2">
                {calls.map((call) => (
                    <div
                        key={call.id}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted"
                    >
                        <div className="flex flex-1 items-center gap-3">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${call.call_direction === 'inbound' ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'
                                }`}>
                                {call.call_direction === 'inbound' ? (
                                    call.status === 'no-answer' || call.status === 'failed' ? (
                                        <PhoneMissed className="h-5 w-5" />
                                    ) : (
                                        <ArrowDownLeft className="h-5 w-5" />
                                    )
                                ) : (
                                    <ArrowUpRight className="h-5 w-5" />
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-foreground">
                                    {call.contact_phone}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="capitalize">{call.status}</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {call.duration_seconds > 0 ? `${Math.floor(call.duration_seconds / 60)}m ${call.duration_seconds % 60}s` : '0s'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-medium text-muted-foreground whitespace-nowrap">
                                {formatDistanceToNow(new Date(call.started_at), { addSuffix: true })}
                            </span>
                            <span className="text-[10px] text-muted-foreground opacity-60">
                                via {call.virtual_number?.friendly_name || call.virtual_number?.phone_number}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
