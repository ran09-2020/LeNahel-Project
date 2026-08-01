import { useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import type { Message } from '@/lib/types';

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
  isSimulator: boolean;
  onUpdateMessage?: (messageId: string, newText: string) => void;
}

export function ChatMessages({ messages, isLoading, isSimulator, onUpdateMessage }: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div data-ev-id="ev_b281854c90"
    ref={containerRef}
    className="flex-grow px-5 py-3 max-md:px-3 max-md:py-2 overflow-y-auto flex flex-col gap-3 scroll-smooth">

      {/* Practice Mode Banner */}
      {isSimulator &&
      <div data-ev-id="ev_1c5337bba2" className="bg-[#f3e8ff] text-[#7e22ce] text-center p-3 font-bold rounded-lg border border-[#d8b4fe] mb-4">
          <i data-ev-id="ev_63759e4731" className="fa-solid fa-flask" /> <strong data-ev-id="ev_65671f61f6">מצב תירגול פעיל</strong>
        </div>
      }

      {messages.map((msg) =>
      <MessageBubble key={msg.id} message={msg} onUpdate={onUpdateMessage} />
      )}

      {isLoading && <TypingIndicator />}
    </div>);

}