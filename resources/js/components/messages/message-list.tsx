'use client';

interface MessageListProps {
    onSelectConversation: (id: string) => void;
    searchQuery: string;
    conversations: Array<{
        id: string;
        name: string;
        lastMessage: string;
        timestamp: string;
        unread: boolean;
        avatar: string;
    }>;
}

export function MessageList({
    onSelectConversation,
    searchQuery,
    conversations,
}: MessageListProps) {
    const filteredConversations = conversations.filter((conv) =>
        conv.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <div className="w-full overflow-y-auto">
            <div className="divide-y divide-border">
                {filteredConversations.length > 0
                    ? filteredConversations.map((conv) => (
                          <button
                              key={conv.id}
                              onClick={() => onSelectConversation(conv.id)}
                              className="flex w-full items-center gap-3 border-l-4 border-l-transparent bg-card p-4 text-left transition-colors hover:border-l-primary hover:bg-muted"
                          >
                              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                                  <span className="text-sm font-semibold text-primary">
                                      {conv.avatar}
                                  </span>
                              </div>
                              <div className="flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                      <p
                                          className={`text-sm font-medium ${conv.unread ? 'font-semibold text-foreground' : 'text-foreground'}`}
                                      >
                                          {conv.name}
                                      </p>
                                      <span className="flex-shrink-0 text-xs text-muted-foreground">
                                          {conv.timestamp}
                                      </span>
                                  </div>
                                  <p
                                      className={`line-clamp-1 text-xs ${conv.unread ? 'text-foreground' : 'text-muted-foreground'}`}
                                  >
                                      {conv.lastMessage}
                                  </p>
                              </div>
                              {conv.unread && (
                                  <div className="h-2 w-2 flex-shrink-0 rounded-full bg-primary"></div>
                              )}
                          </button>
                      ))
                    : searchQuery && (
                          <button
                              onClick={() => onSelectConversation(searchQuery)}
                              className="flex w-full items-center gap-3 border-l-4 border-l-transparent bg-card p-4 text-left transition-colors hover:border-l-primary hover:bg-muted"
                          >
                              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                                  <span className="text-sm font-semibold text-primary">
                                      #
                                  </span>
                              </div>
                              <div className="flex-1">
                                  <p className="text-sm font-medium text-foreground">
                                      Start conversation with "{searchQuery}"
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                      Click to start a new chat
                                  </p>
                              </div>
                          </button>
                      )}
            </div>
        </div>
    );
}
