'use client';

import { ContactDetail } from '@/components/contacts/contact-detail';
import { ContactsList } from '@/components/contacts/contacts-list';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

export default function ContactsPage({ contacts }: { contacts: any[] }) {
    const [selectedContact, setSelectedContact] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddContactOpen, setIsAddContactOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone_number: '',
        email: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contacts', {
            onSuccess: () => {
                setIsAddContactOpen(false);
                reset();
            },
        });
    };

    const filteredContacts = contacts.filter(
        (contact) =>
            contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            contact.phone_number.includes(searchQuery) ||
            (contact.email &&
                contact.email
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase())),
    );

    return (
        <AppLayout>
            <Head title="Contacts" />
            <div className="flex min-h-screen flex-col bg-background pb-24">
                {/* Header */}
                <header className="border-b border-border bg-card px-6 py-4">
                    <div className="mb-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-foreground">
                            Contacts
                        </h1>
                        <Dialog
                            open={isAddContactOpen}
                            onOpenChange={setIsAddContactOpen}
                        >
                            <DialogTrigger asChild>
                                <button className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-muted">
                                    <Plus
                                        className="h-5 w-5 text-primary"
                                        strokeWidth={1.5}
                                    />
                                </button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Contact</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={submit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="John Doe"
                                            required
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phone"
                                            value={data.phone_number}
                                            onChange={(e) =>
                                                setData(
                                                    'phone_number',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="+1234567890"
                                            required
                                        />
                                        {errors.phone_number && (
                                            <p className="text-sm text-red-500">
                                                {errors.phone_number}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="john@example.com (optional)"
                                        />
                                        {errors.email && (
                                            <p className="text-sm text-red-500">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setIsAddContactOpen(false)
                                            }
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            Add Contact
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2">
                        <Search
                            className="h-4 w-4 text-muted-foreground"
                            strokeWidth={1.5}
                        />
                        <Input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                </header>

                {/* Content */}
                <div className="flex flex-1">
                    {selectedContact ? (
                        <ContactDetail
                            contactId={selectedContact}
                            onBack={() => setSelectedContact(null)}
                        />
                    ) : (
                        <ContactsList
                            contacts={filteredContacts}
                            onSelectContact={setSelectedContact}
                        />
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
