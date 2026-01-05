'use client';

import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import {
    Bell,
    ChevronRight,
    HelpCircle,
    Lock,
    LogOut,
    Moon,
    Smartphone,
    User,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

import * as ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { index as topUpIndex } from '@/actions/App/Http/Controllers/TopUpController';
import { index as virtualNumbersIndex } from '@/actions/App/Http/Controllers/VirtualNumberController';
import { router } from '@inertiajs/react';

interface SettingItem {
    icon: React.ElementType;
    label: string;
    description: string;
    toggle?: boolean;
    state?: boolean;
    setState?: (value: boolean) => void;
}

interface SettingGroup {
    title: string;
    items: SettingItem[];
}

export default function SettingsPage() {
    const [darkMode, setDarkMode] = useState(false);
    const [notifications, setNotifications] = useState(true);

    const settingGroups: SettingGroup[] = [
        {
            title: 'Account',
            items: [
                {
                    icon: User,
                    label: 'Profile',
                    description: 'Edit your profile information',
                },
                {
                    icon: Zap,
                    label: 'Top Up',
                    description: 'Recharge your credit balance',
                },
                {
                    icon: Smartphone,
                    label: 'Virtual Numbers',
                    description: 'Manage your virtual phone numbers',
                },
                {
                    icon: Lock,
                    label: 'Privacy',
                    description: 'Manage privacy settings',
                },
            ],
        },
        {
            title: 'Preferences',
            items: [
                {
                    icon: Bell,
                    label: 'Notifications',
                    description: 'Notification settings',
                    toggle: true,
                    state: notifications,
                    setState: setNotifications,
                },
                {
                    icon: Moon,
                    label: 'Dark Mode',
                    description: 'Theme preference',
                    toggle: true,
                    state: darkMode,
                    setState: setDarkMode,
                },
            ],
        },
        {
            title: 'Application',
            items: [
                {
                    icon: Smartphone,
                    label: 'About',
                    description: 'Version 1.0.0',
                },
                {
                    icon: HelpCircle,
                    label: 'Help & Support',
                    description: 'Get help and support',
                },
            ],
        },
    ];

    return (
        <AppLayout>
            <Head title="Settings" />
            <div className="flex min-h-screen flex-col bg-background pb-24">
                {/* Header */}
                <header className="border-b border-border bg-card px-6 py-4">
                    <h1 className="text-2xl font-bold text-foreground">
                        Settings
                    </h1>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                    {/* Profile Section */}
                    <div className="border-b border-border bg-card px-6 py-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
                                <span className="text-2xl font-semibold text-primary">
                                    SJ
                                </span>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-foreground">
                                    Sarah Johnson
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    +1 (555) 123-4567
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Settings Sections */}
                    {settingGroups.map((group, idx) => (
                        <div key={idx} className="border-b border-border">
                            <div className="bg-muted/30 px-6 py-3">
                                <p className="text-xs font-semibold text-muted-foreground uppercase">
                                    {group.title}
                                </p>
                            </div>
                            <div className="divide-y divide-border bg-card">
                                {group.items.map((item, itemIdx) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={itemIdx}
                                            onClick={() => {
                                                if (
                                                    item.label ===
                                                    'Virtual Numbers'
                                                ) {
                                                    router.visit(
                                                        virtualNumbersIndex()
                                                            .url,
                                                    );
                                                } else if (
                                                    item.label === 'Profile'
                                                ) {
                                                    router.visit(
                                                        ProfileController.edit()
                                                            .url,
                                                    );
                                                } else if (
                                                    item.label === 'Top Up'
                                                ) {
                                                    router.visit(
                                                        topUpIndex().url,
                                                    );
                                                }
                                            }}
                                            className="flex w-full items-center justify-between gap-3 px-6 py-4 transition-colors hover:bg-muted active:scale-95"
                                        >
                                            <div className="flex flex-1 items-center gap-3">
                                                <Icon
                                                    className="h-5 w-5 flex-shrink-0 text-primary"
                                                    strokeWidth={1.5}
                                                />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-foreground">
                                                        {item.label}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                            {item.toggle ? (
                                                <input
                                                    type="checkbox"
                                                    checked={item.state}
                                                    onChange={(e) =>
                                                        item.setState?.(
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="h-5 w-9 cursor-pointer rounded-full bg-muted accent-primary"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                />
                                            ) : (
                                                <ChevronRight
                                                    className="h-5 w-5 flex-shrink-0 text-muted-foreground"
                                                    strokeWidth={1.5}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    {/* Logout */}
                    <div className="border-b border-border bg-card px-6 py-4">
                        <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-destructive/10 py-3 font-semibold text-destructive transition-colors hover:bg-destructive/20 active:scale-95">
                            <LogOut className="h-5 w-5" strokeWidth={1.5} />
                            Log Out
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col items-center gap-2 px-6 py-8 text-center text-xs text-muted-foreground">
                        <p>Raphone v1.0.0</p>
                        <p>© 2025 Raphone. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
