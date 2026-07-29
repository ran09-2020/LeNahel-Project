import { useState, useEffect, useRef } from 'react';
import { Bot, User, X, Loader2 } from 'lucide-react';
import { sendContextualMentorMessage } from '@/lib/gemini';
import type { GeminiMessage, Message } from '@/lib/types';
import { ChatInput } from '../Chat/ChatInput';
import { MessageBubble } from '../Chat/MessageBubble';
import { TypingIndicator } from '../Chat/TypingIndicator';
import { useGenderedText } from '@/hooks/useGenderedText';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import type { OutputStatus } from '@/hooks/useStationOutputsConfig';
import { useLocation } from 'react-router';

interface MentorContextualChatProps {
  stationTitle: string;
  stationExplanation: string;
  readTextContext: string;
  questionsBank: string;
  userContent?: string;
  initialQuery?: string;
  outputId?: string;
  onClose: () => void;
}

type TabType = 'task' | 'strategic';

export function MentorContextualChat({
  stationTitle,
  stationExplanation,
  readTextContext,
  questionsBank,
  userContent,
  initialQuery,
  outputId,
  onClose
}: MentorContextualChatProps) {
  const location = useLocation();
  const isHybrid = location.pathname.includes('/hybrid');
  
  const { user } = useAuth();
  
  // Tab state
  const [activeTab, setActiveTab] = useState<TabType | null>(isHybrid ? null : 'task');
  
  // Separate states for task and strategic modes
  const [taskMessages, setTaskMessages] = useState<Message[]>([]);
  const [taskGeminiHistory, setTaskGeminiHistory] = useState<GeminiMessage[]>([]);
  const [strategicMessages, setStrategicMessages] = useState<Message[]>([]);
  const [strategicGeminiHistory, setStrategicGeminiHistory] = useState<GeminiMessage[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  
  // Global context state
  const [globalContext, setGlobalContext] = useState<string | null>(null);
  const [isFetchingContext, setIsFetchingContext] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { userGender } = useGenderedText();
  
  // Ref to track if we already sent the initial query so we don't send it twice due to strict mode
  const initialQuerySentRef = useRef(false);

  useEffect(() => {
    // If not hybrid, or if it's hybrid but initialQuery is passed and we default to task
    if (initialQuery && taskMessages.length === 0 && !initialQuerySentRef.current && activeTab === 'task') {
      initialQuerySentRef.current = true;
      handleSend(initialQuery, 'task');
    }
  }, [initialQuery, activeTab, taskMessages.length]);

  // Current active data based on tab
  const currentMessages = activeTab === 'task' ? taskMessages : (activeTab === 'strategic' ? strategicMessages : []);
  const currentGeminiHistory = activeTab === 'task' ? taskGeminiHistory : (activeTab === 'strategic' ? strategicGeminiHistory : []);
  
  useEffect(() => {
    if (scrollRef.current) {
      const lastMessage = currentMessages[currentMessages.length - 1];
      // Only auto-scroll to bottom if loading (typing indicator) or if user just sent a message.
      // If the bot just replied, we don't scroll to bottom so the user can read from the beginning!
      if (isLoading || (lastMessage && lastMessage.sender === 'user')) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }
  }, [currentMessages, isLoading, activeTab]);

  const fetchGlobalContext = async () => {
    if (!user || globalContext) return; // Already fetched or no user
    setIsFetchingContext(true);
    try {
      const { data, error } = await supabase
        .from('station_outputs')
        .select('output_id, content')
        .eq('user_id', user.id);
        
      if (error) throw error;
      
      let contextStr = 'להלן ריכוז כל התוצרים והמשימות שהמנהל השלים עד כה בתוכנית (מסד נתונים של העבודה שלו):\n\n';
      
      if (!data || data.length === 0) {
        contextStr += 'אין עדיין תוצרים שמורים.\n';
      } else {
        data.forEach(item => {
           if (item.output_id === 'user_notepad') return;
           contextStr += `--- תוצר ${item.output_id} ---\n`;
           const content = item.content as any;
           if (content) {
              if (content.text) contextStr += `${content.text}\n`;
              else if (content.items) contextStr += `${content.items.join('\n')}\n`;
              else contextStr += `${JSON.stringify(content)}\n`;
           }
           contextStr += '\n';
        });
      }
      setGlobalContext(contextStr);
    } catch (err) {
      console.error('Failed to fetch global context:', err);
      setGlobalContext('שגיאה בשליפת התוצרים הקודמים.');
    } finally {
      setIsFetchingContext(false);
    }
  };

  const handleTabChange = async (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'strategic' && !globalContext) {
      await fetchGlobalContext();
    }
    if (tab === 'task' && taskMessages.length === 0 && !initialQuerySentRef.current) {
      initialQuerySentRef.current = true;
      handleSend('אשמח למשוב על מה שכתבתי', 'task');
    }
  };

  const handleSend = async (text: string, targetTab: TabType = activeTab) => {
    // Determine which state to update
    const setMessages = targetTab === 'task' ? setTaskMessages : setStrategicMessages;
    const setGeminiHistory = targetTab === 'task' ? setTaskGeminiHistory : setStrategicGeminiHistory;
    const historyToUse = targetTab === 'task' ? taskGeminiHistory : strategicGeminiHistory;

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
    const newHistory = [...historyToUse, newUserGeminiMsg];
    setGeminiHistory(newHistory);
    setIsLoading(true);

    try {
      const savedSettings = JSON.parse(localStorage.getItem('gemini_settings') || '{}');
      const modelToUse = savedSettings.selectedModel || 'gemini-2.5-flash';

      let currentStationContext = '';
      let currentContent = '';
      
      if (targetTab === 'task') {
         currentStationContext = `תחנה: ${stationTitle}\nהסבר: ${stationExplanation}`;
         currentContent = userContent || '';
      } else {
         currentStationContext = `ייעוץ אסטרטגי פתוח. המשתמש מעוניין לדבר על התמונה הגדולה, ולא רק על משימה אחת. 
עליך להתבסס על ההקשר הרחב של התוצרים שהוא הגיש עד כה. 
אם הוא מתייחס לבעיות או חוזקות שהעלה בעבר - השתמש בזה כדי לתת לו עצה הוליסטית חכמה ומחוברת למציאות שלו. ענה בפירוט ובסבלנות וזכור את תפקידך כיועץ בכיר.`;
         currentContent = globalContext || 'אין תוצרים היסטוריים זמינים.';
      }

      const { response } = await sendContextualMentorMessage(
        modelToUse,
        newHistory,
        currentStationContext,
        readTextContext,
        questionsBank,
        currentContent,
        userGender,
        targetTab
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

  const handleSaveToNotepad = async (text: string) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('station_outputs')
        .select('content')
        .eq('user_id', user.id)
        .eq('output_id', 'user_notepad')
        .single();
        
      let existingNotes = [];
      if (data && data.content && typeof data.content === 'object' && Array.isArray((data.content as any).notes)) {
        existingNotes = (data.content as any).notes;
      }
      
      const toolId = outputId ? outputId.split('.')[0] : '';
      const dateStr = new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' });
      const title = `עצת מנטור - כלי ${toolId} · תוצר ${outputId} (${dateStr})`;
      
      const newNote = {
        id: Date.now().toString(),
        title,
        text
      };
      
      const updatedNotes = [newNote, ...existingNotes];
      
      await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'user_notepad',
          station_id: 1, 
          tool_id: 1, 
          status: 'complete' as OutputStatus,
          content: { notes: updatedNotes } as any,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,output_id' });
        
      alert('העצה נשמרה בהצלחה לפנקס הרשימות!');
    } catch (err) {
      console.error('Error saving to notepad:', err);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full w-full bg-white relative overflow-hidden" dir="rtl">
      {/* Tabs for Hybrid Mode */}
      {isHybrid && (
        <div className="flex px-2 pb-0 gap-1 border-b border-gray-200 bg-gray-50/50">
            <button
              onClick={() => handleTabChange('task')}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'task' 
                  ? 'border-primary text-primary bg-primary/5' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              בדיקת משימות
            </button>
            <button
              onClick={() => handleTabChange('strategic')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'strategic' 
                  ? 'border-primary text-primary bg-primary/5' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              שיח אסטרטגי פתוח
              {isFetchingContext && <Loader2 className="w-3 h-3 animate-spin opacity-50" />}
            </button>
          </div>
        )}
      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 bg-gray-50/50"
      >
        {activeTab === null ? (
           <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-6">
               <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                 <Bot className="w-8 h-8 text-primary" />
               </div>
               <p className="text-lg font-medium text-gray-700">שלום! במה תרצה שנתמקד עכשיו?</p>
               <div className="flex flex-col sm:flex-row gap-4 mt-2">
                  <button 
                    onClick={() => handleTabChange('task')} 
                    className="px-6 py-3 bg-primary text-white rounded-xl shadow-sm hover:bg-primary/90 transition-all font-medium"
                  >
                    בדיקת המשימה שלי
                  </button>
                  <button 
                    onClick={() => handleTabChange('strategic')} 
                    className="px-6 py-3 border-2 border-primary/20 text-primary rounded-xl hover:bg-primary/5 transition-all font-medium bg-white"
                  >
                    שיח אסטרטגי פתוח
                  </button>
               </div>
           </div>
        ) : currentMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
            <Bot className="w-12 h-12 text-gray-300" />
            <p className="text-sm">
              {activeTab === 'strategic' 
                ? 'התחל שיחה אסטרטגית...' 
                : 'מתחיל בסריקת המשימה שלך...'}
            </p>
          </div>
        ) : (
          currentMessages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              <MessageBubble 
                message={msg} 
                onSaveToNotepad={msg.sender === 'bot' ? handleSaveToNotepad : undefined} 
              />
            </div>
          ))
        )}
        
        {isLoading && activeTab !== null && (
           <div className="flex flex-col">
             <div className="self-start max-w-[80%] px-5 py-3 rounded-2xl bg-bot-msg text-text-main rounded-tr-sm">
               <TypingIndicator />
             </div>
           </div>
        )}
      </div>
      
      {/* Input Area */}
      {activeTab !== null && (!isHybrid || activeTab === 'strategic') && (
        <div className="p-4 bg-white border-t">
          <ChatInput 
            onSubmit={(text) => handleSend(text, activeTab)} 
            disabled={isLoading || (isHybrid && activeTab === 'strategic' && isFetchingContext)} 
          />
        </div>
      )}
    </div>
  );
}
