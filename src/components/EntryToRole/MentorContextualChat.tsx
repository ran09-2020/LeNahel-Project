import { useState, useEffect, useRef } from 'react';
import { Bot, User, X } from 'lucide-react';
import { sendContextualMentorMessage } from '@/lib/gemini';
import type { GeminiMessage, Message } from '@/lib/types';
import { ChatInput } from '../Chat/ChatInput';
import { MessageBubble } from '../Chat/MessageBubble';
import { TypingIndicator } from '../Chat/TypingIndicator';
import { useGenderedText } from '@/hooks/useGenderedText';

interface MentorContextualChatProps {
  stationTitle: string;
  stationExplanation: string;
  readTextContext: string;
  questionsBank: string;
  userContent?: string;
  initialQuery?: string;
  onClose: () => void;
}

export function MentorContextualChat({
  stationTitle,
  stationExplanation,
  readTextContext,
  questionsBank,
  userContent,
  initialQuery,
  onClose
}: MentorContextualChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [geminiHistory, setGeminiHistory] = useState<GeminiMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { userGender } = useGenderedText();
  
  // Ref to track if we already sent the initial query so we don't send it twice due to strict mode
  const initialQuerySentRef = useRef(false);

  useEffect(() => {
    if (initialQuery && messages.length === 0 && !initialQuerySentRef.current) {
      initialQuerySentRef.current = true;
      handleSend(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    // Add user message to UI
    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };
    
    const newUserGeminiMsg: GeminiMessage = {
      role: 'user',
      parts: [{ text }]
    };
    
    setMessages(prev => [...prev, userMsg]);
    const newHistory = [...geminiHistory, newUserGeminiMsg];
    setGeminiHistory(newHistory);
    setIsLoading(true);

    try {
      const savedSettings = JSON.parse(localStorage.getItem('gemini_settings') || '{}');
      const modelToUse = savedSettings.selectedModel || 'gemini-2.5-flash';

      const stationContext = `תחנה: ${stationTitle}\nהסבר: ${stationExplanation}`;
      const { response } = await sendContextualMentorMessage(
        modelToUse,
        newHistory,
        stationContext,
        readTextContext,
        questionsBank,
        userContent || '',
        userGender
      );

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'bot',
        timestamp: new Date(),
        hat: 'יועץ'
      };

      const newBotGeminiMsg: GeminiMessage = {
        role: 'model',
        parts: [{ text: response }]
      };
      
      setMessages(prev => [...prev, botMsg]);
      setGeminiHistory(prev => [...prev, newBotGeminiMsg]);
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `מצטער, הייתה שגיאה בתקשורת. נסה שוב. (שגיאה: ${errorMessage})`,
        sender: 'bot',
        timestamp: new Date(),
        hat: 'יועץ'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 border-b bg-primary/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <span className="font-semibold text-gray-800 text-sm md:text-base">שיחה ממוקדת במשימה</span>
        </div>
        <button 
          onClick={onClose} 
          className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.length === 0 && !isLoading && (
          <div className="text-center text-gray-500 mt-10 text-sm p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            היי! אני כאן כדי לעזור לך ספציפית במשימה הזו.
            <br/><br/>
            על מה תרצה לדבר?
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col">
            <MessageBubble message={msg} />
          </div>
        ))}
        {isLoading && (
           <div className="flex flex-col">
             <div className="self-start max-w-[80%] px-5 py-3 rounded-2xl bg-bot-msg text-text-main rounded-tr-sm">
               <TypingIndicator />
             </div>
           </div>
        )}
      </div>
      
      {/* Input */}
      <div className="border-t bg-gray-50">
        <ChatInput onSubmit={handleSend} disabled={isLoading} />
      </div>
    </div>
  );
}
