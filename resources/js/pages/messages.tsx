import { MessageConversation } from '@/components/messages/mesage-conversation';
import { MessageList } from '@/components/messages/message-list';
import { NewMessageDialog } from '@/components/messages/new-message-dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

export default function MessagesPage() {
    const [selectedConversation, setSelectedConversation] = useState<
        string | null
    >(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isNewMessageOpen, setIsNewMessageOpen] = useState(false);

    const conversations = [
        {
            id: '1',
            name: 'Sarah Johnson',
            lastMessage: 'See you tomorrow!',
            timestamp: '2 min ago',
            unread: true,
            avatar: 'SJ',
        },
        {
            id: '2',
            name: 'Mike Chen',
            lastMessage: 'Thanks for the help',
            timestamp: '1 hour ago',
            unread: false,
            avatar: 'MC',
        },
        {
            id: '3',
            name: 'Jessica Smith',
            lastMessage: 'The meeting is at 3 PM',
            timestamp: '3 hours ago',
            unread: false,
            avatar: 'JS',
        },
        {
            id: '4',
            name: 'David Lee',
            lastMessage: 'You: Sounds good!',
            timestamp: 'Yesterday',
            unread: false,
            avatar: 'DL',
        },
        {
            id: '5',
            name: 'Emma Wilson',
            lastMessage: "Let me know when you're free",
            timestamp: '2 days ago',
            unread: false,
            avatar: 'EW',
        },
    ];

    const dummyMessages = [
        {
            id: '1',
            sender: 'Sarah Johnson',
            text: 'Hey! How are you?',
            timestamp: '10:30 AM',
            isOwn: false,
        },
        {
            id: '2',
            sender: 'You',
            text: "I'm doing great! You?",
            timestamp: '10:31 AM',
            isOwn: true,
        },
        {
            id: '3',
            sender: 'Sarah Johnson',
            text: 'Pretty good! Want to grab coffee?',
            timestamp: '10:32 AM',
            isOwn: false,
        },
        {
            id: '4',
            sender: 'You',
            text: 'When?',
            timestamp: '10:33 AM',
            isOwn: true,
        },
        {
            id: '5',
            sender: 'Sarah Johnson',
            text: 'Tomorrow at 3 PM?',
            timestamp: '10:34 AM',
            isOwn: false,
        },
        {
            id: '6',
            sender: 'You',
            text: 'Perfect! See you then',
            timestamp: '10:35 AM',
            isOwn: true,
        },
        {
            id: '7',
            sender: 'Sarah Johnson',
            text: 'See you tomorrow!',
            timestamp: '10:36 AM',
            isOwn: false,
        },
    ];

    const handleNewMessage = (contact: any) => {
        // In a real app, this would create a new conversation in the database
        // For now, we'll just select the conversation (using contact id as conversation id)
        setSelectedConversation(`new-${contact.id}`);
    };

    const activeConversation = conversations.find(
        (c) => c.id === selectedConversation,
    );
    const recipientName = activeConversation
        ? activeConversation.name
        : selectedConversation;
    const currentMessages = activeConversation ? dummyMessages : [];

    return (
        <AppLayout>
            <Head title="Messages" />
            <div className="flex min-h-screen flex-col bg-background pb-24">
                {/* Header */}
                <header className="border-b border-border bg-card px-6 py-4">
                    <div className="mb-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-foreground">
                            Messages
                        </h1>
                        <button
                            onClick={() => setIsNewMessageOpen(true)}
                            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-muted"
                        >
                            <Plus
                                className="h-5 w-5 text-primary"
                                strokeWidth={1.5}
                            />
                        </button>
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2">
                        <Search
                            className="h-4 w-4 text-muted-foreground"
                            strokeWidth={1.5}
                        />
                        <Input
                            type="text"
                            placeholder="Search messages..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                </header>

                {/* Content */}
                {selectedConversation ? (
                    <MessageConversation
                        conversationId={selectedConversation}
                        recipientName={recipientName || undefined}
                        messages={currentMessages}
                        onBack={() => setSelectedConversation(null)}
                    />
                ) : (
                    <MessageList
                        conversations={conversations}
                        onSelectConversation={setSelectedConversation}
                        searchQuery={searchQuery}
                    />
                )}

                {/* New Message Dialog */}
                <NewMessageDialog
                    isOpen={isNewMessageOpen}
                    onClose={() => setIsNewMessageOpen(false)}
                    onSelectContact={handleNewMessage}
                />
            </div>
        </AppLayout>
    );
}
