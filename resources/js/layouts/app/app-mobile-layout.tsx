import { AppContent } from '@/components/app-content';
import { AppMobileFooter } from '@/components/app-mobile-footer';
import { AppShell } from '@/components/app-shell';
import { type BreadcrumbItem } from '@/types';
import type { PropsWithChildren } from 'react';

export default function AppMobileLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    return (
        <AppShell>
            <AppContent>{children}</AppContent>
            <AppMobileFooter />
        </AppShell>
    );
}
