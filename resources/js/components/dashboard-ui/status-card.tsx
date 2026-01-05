export default function StatusCard() {
    const currentTime = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-primary/5 p-6">
            <div className="flex items-start justify-between">
                <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                        Current Status
                    </p>
                    <p className="text-sm font-medium text-foreground">
                        Available
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">
                        Last updated just now
                    </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                    <div className="flex h-2.5 w-2.5 animate-pulse rounded-full bg-primary"></div>
                </div>
            </div>
        </div>
    );
}
