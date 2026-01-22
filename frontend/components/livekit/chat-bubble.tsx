'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { useChat } from '@livekit/components-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { SendHorizonalIcon } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useUserStore } from '@/store/user.store';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEffect, useState, useRef } from 'react';

export function ChatBubble() {
  const { chatMessages, send, isSending } = useChat();
  const identity = useUserStore((s) => s.identity);
  const [message, setMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        '[data-radix-scroll-area-viewport]',
      ) as HTMLElement;
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [chatMessages]);

  const handleSend = () => {
    if (message.trim() && !isSending) {
      send(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="h-full flex flex-col border-none shadow-none overflow-hidden">
      <CardHeader>
        <CardTitle className="text-sm">Chat</CardTitle>
        <CardDescription className="text-sm">
          Room description - and other metadata
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col flex-1 p-4 gap-4 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="flex-1 overflow-hidden">
          <div className="flex flex-col gap-3 pr-2">
            {chatMessages.length === 0 ? (
              <div className="flex items-center justify-center h-full min-h-[200px] text-center">
                <p className="text-muted-foreground text-sm">
                  Theres any message yet.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.timestamp}
                  className={cn(
                    'flex flex-col gap-1',
                    msg.from?.identity === identity
                      ? 'items-end'
                      : 'items-start',
                  )}
                >
                  <span className="text-[10px] text-muted-foreground">
                    {msg.from?.identity}
                  </span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'max-w-sm break-words px-3 py-1.5 rounded-xl whitespace-normal',
                      msg.from?.identity === identity
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted',
                    )}
                  >
                    {msg.message}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="flex gap-2">
          <Input
            placeholder="Send a Message..."
            className="flex-1"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isSending}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!message.trim() || isSending}
          >
            <SendHorizonalIcon className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
