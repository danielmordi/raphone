'use client';

import { Search, X } from 'lucide-react';
import { useState } from 'react';

interface Contact {
    id: string;
    name: string;
    phone: string;
    avatar: string;
}

// Sample contacts - in a real app, this would come from the database
const availableContacts: Contact[] = [
    { id: 'c1', name: 'Alice Brown', phone: '+1 (555) 123-4567', avatar: 'AB' },
    { id: 'c2', name: 'Bob Wilson', phone: '+1 (555) 234-5678', avatar: 'BW' },
    {
        id: 'c3',
        name: 'Charlie Davis',
        phone: '+1 (555) 345-6789',
        avatar: 'CD',
    },
    {
        id: 'c4',
        name: 'Diana Martinez',
        phone: '+1 (555) 456-7890',
        avatar: 'DM',
    },
    {
        id: 'c5',
        name: 'Eva Thompson',
        phone: '+1 (555) 567-8901',
        avatar: 'ET',
    },
];

interface NewMessageDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectContact: (contact: Contact) => void;
}

export function NewMessageDialog({
    isOpen,
    onClose,
    onSelectContact,
}: NewMessageDialogProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredContacts = availableContacts.filter(
        (contact) =>
            contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            contact.phone.includes(searchQuery),
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50">
            <div className="flex max-h-[80vh] w-full flex-col rounded-t-2xl bg-card shadow-lg">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                    <h2 className="text-lg font-semibold text-foreground">
                        New Message
                    </h2>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-muted"
                    >
                        <X
                            className="h-5 w-5 text-foreground"
                            strokeWidth={1.5}
                        />
                    </button>
                </div>

                {/* Search */}
                <div className="border-b border-border px-6 py-3">
                    <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2">
                        <Search
                            className="h-4 w-4 text-muted-foreground"
                            strokeWidth={1.5}
                        />
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                </div>

                {/* Contact List */}
                <div className="flex-1 overflow-y-auto">
                    <div className="divide-y divide-border">
                        {filteredContacts.length > 0 ? (
                            filteredContacts.map((contact) => (
                                <button
                                    key={contact.id}
                                    onClick={() => {
                                        onSelectContact(contact);
                                        onClose();
                                    }}
                                    className="flex w-full items-center gap-3 px-6 py-4 text-left transition-colors hover:bg-muted"
                                >
                                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                                        <span className="text-sm font-semibold text-primary">
                                            {contact.avatar}
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-foreground">
                                            {contact.name}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {contact.phone}
                                        </p>
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className="px-6 py-8 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No contacts found
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
