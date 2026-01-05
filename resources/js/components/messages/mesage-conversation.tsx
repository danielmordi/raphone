'use client';

import { ArrowLeft, Paperclip, Send } from 'lucide-react';
import { useState } from 'react';

interface MessageConversationProps {
    conversationId: string;
    onBack: () => void;
    recipientName?: string;
    messages: Array<{
        id: string;
        sender: string;
        text: string;
        timestamp: string;
        isOwn: boolean;
    }>;
}

export function MessageConversation({
    conversationId,
    onBack,
    recipientName,
    messages,
}: MessageConversationProps) {
    const [inputValue, setInputValue] = useState('');

    const handleSend = () => {
        if (inputValue.trim()) {
            setInputValue('');
        }
    };

    return (
        <div className="flex h-full w-full flex-1 flex-col">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border bg-card px-6 py-4">
                <button
                    onClick={onBack}
                    className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
                >
                    <ArrowLeft
                        className="h-5 w-5 text-foreground"
                        strokeWidth={1.5}
                    />
                </button>
                <div>
                    <p className="text-sm font-semibold text-foreground">
                        {recipientName || 'Conversation'}
                    </p>
                    <p className="text-xs text-muted-foreground">Active now</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${
                                msg.isOwn
                                    ? 'rounded-br-none bg-primary text-primary-foreground'
                                    : 'rounded-bl-none bg-muted text-foreground'
                            }`}
                        >
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input */}
            <div className="border-t border-border bg-card px-6 py-4">
                <div className="flex items-center gap-2">
                    <button className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-muted">
                        <Paperclip
                            className="h-5 w-5 text-muted-foreground"
                            strokeWidth={1.5}
                        />
                    </button>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1 rounded-full bg-muted px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-primary/10 disabled:opacity-50"
                    >
                        <Send
                            className="h-5 w-5 text-primary"
                            strokeWidth={1.5}
                        />
                    </button>
                </div>
            </div>
        </div>
    );
}
