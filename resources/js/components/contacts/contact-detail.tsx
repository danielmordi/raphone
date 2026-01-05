'use client';

import { ArrowLeft, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';

interface ContactDetailProps {
    contactId: string;
    onBack: () => void;
}

export function ContactDetail({ contactId, onBack }: ContactDetailProps) {
    return (
        <div className="flex h-full w-full flex-col">
            {/* Header */}
            <div className="border-b border-border bg-card px-6 py-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
                    >
                        <ArrowLeft
                            className="h-5 w-5 text-foreground"
                            strokeWidth={1.5}
                        />
                    </button>
                    <p className="text-sm font-semibold text-foreground">
                        Contact Details
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
                {/* Avatar */}
                <div className="flex flex-col items-center gap-4">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/20">
                        <span className="text-2xl font-semibold text-primary">
                            SJ
                        </span>
                    </div>
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-foreground">
                            Sarah Johnson
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Active now
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-primary-foreground transition-all hover:shadow-lg active:scale-95">
                        <Phone className="h-5 w-5" strokeWidth={1.5} />
                        Call
                    </button>
                    <button className="flex items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/10 py-3 font-semibold text-primary transition-colors hover:bg-primary/20 active:scale-95">
                        <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
                        Message
                    </button>
                </div>

                {/* Details */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted">
                        <Mail
                            className="h-5 w-5 text-primary"
                            strokeWidth={1.5}
                        />
                        <div>
                            <p className="mb-1 text-xs text-muted-foreground">
                                Email
                            </p>
                            <p className="text-sm font-medium text-foreground">
                                sarah@example.com
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted">
                        <Phone
                            className="h-5 w-5 text-primary"
                            strokeWidth={1.5}
                        />
                        <div>
                            <p className="mb-1 text-xs text-muted-foreground">
                                Phone
                            </p>
                            <p className="text-sm font-medium text-foreground">
                                +1 (555) 123-4567
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted">
                        <MapPin
                            className="h-5 w-5 text-primary"
                            strokeWidth={1.5}
                        />
                        <div>
                            <p className="mb-1 text-xs text-muted-foreground">
                                Location
                            </p>
                            <p className="text-sm font-medium text-foreground">
                                San Francisco, CA
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
