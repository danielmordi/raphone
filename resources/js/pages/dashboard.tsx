import QuickActions from '@/components/dashboard-ui/quick-actions';
import RecentActivity from '@/components/dashboard-ui/recent-activity';
import StatusCard from '@/components/dashboard-ui/status-card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex min-h-screen flex-col bg-background pb-24">
                {/* Header */}
                <div className="border-b border-sidebar-border/80">
                    <header className="mx-auto flex max-w-7xl items-center justify-between border-b border-border bg-card px-6 py-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Welcome back
                            </p>
                            <h1 className="text-2xl font-bold text-foreground">
                                Dashboard
                            </h1>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <svg
                                className="h-5 w-5 text-primary"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 002.689 6.022m12.318 0c.995.209 1.971.523 2.926.940a9 9 0 01-5.385 5.116 9.067 9.067 0 01-4.923 1.27m12.318 0c.995-.209 1.971-.523 2.926-.94a9 9 0 01-5.385-5.116m0 0a8.966 8.966 0 01-5.385-5.116m0 0H9m0 0a9.067 9.067 0 014.923-1.27c2.905 0 5.64 1.064 7.788 2.956m0 0a9 9 0 01-5.385 5.116m0 0H9"
                                />
                            </svg>
                        </div>
                    </header>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-6 px-6 py-6">
                    {/* Status Card */}
                    <StatusCard />

                    {/* Quick Actions */}
                    <div>
                        <h2 className="mb-3 text-sm font-semibold text-foreground">
                            Quick Actions
                        </h2>
                        <QuickActions />
                    </div>

                    {/* Recent Activity */}
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-foreground">
                                Recent Activity
                            </h2>
                            <button className="text-xs text-primary hover:underline">
                                View All
                            </button>
                        </div>
                        <RecentActivity />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
