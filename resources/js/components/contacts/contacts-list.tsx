'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { MessageSquare, Phone } from 'lucide-react';

interface Contact {
    id: number;
    name: string;
    email: string | null;
    avatar_url: string | null;
    phone_number: string;
}

interface ContactsListProps {
    contacts: Contact[];
    onSelectContact: (id: string) => void;
}

export function ContactsList({ contacts, onSelectContact }: ContactsListProps) {
    const getInitials = useInitials();

    const groupedContacts = contacts.reduce(
        (acc, contact) => {
            const letter = contact.name.charAt(0).toUpperCase();
            if (!acc[letter]) acc[letter] = [];
            acc[letter].push(contact);
            return acc;
        },
        {} as Record<string, Contact[]>,
    );

    return (
        <div className="w-full overflow-y-auto">
            {Object.entries(groupedContacts)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([letter, group]) => (
                    <div key={letter}>
                        <div className="sticky top-0 bg-muted/50 px-6 py-2 backdrop-blur-sm">
                            <p className="text-xs font-semibold text-muted-foreground uppercase">
                                {letter}
                            </p>
                        </div>
                        <div className="divide-y divide-border">
                            {group.map((contact) => (
                                <button
                                    key={contact.id}
                                    onClick={() =>
                                        onSelectContact(contact.id.toString())
                                    }
                                    className="flex w-full items-center gap-3 bg-card p-4 text-left transition-colors hover:bg-muted"
                                >
                                    <Avatar className="h-12 w-12">
                                        <AvatarImage
                                            src={
                                                contact.avatar_url || undefined
                                            }
                                            alt={contact.name}
                                        />
                                        <AvatarFallback>
                                            {getInitials(contact.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-foreground">
                                            {contact.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {contact.email ||
                                                contact.phone_number}
                                        </p>
                                    </div>
                                    <div className="flex gap-2 opacity-0 transition-opacity hover:opacity-100">
                                        <button className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-primary/10">
                                            <Phone
                                                className="h-4 w-4 text-primary"
                                                strokeWidth={1.5}
                                            />
                                        </button>
                                        <button className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-primary/10">
                                            <MessageSquare
                                                className="h-4 w-4 text-primary"
                                                strokeWidth={1.5}
                                            />
                                        </button>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
        </div>
    );
}
