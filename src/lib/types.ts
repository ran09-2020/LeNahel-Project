// טיפוסים לאפליקציה

export type Hat = 'מאמן' | 'יועץ' | 'מלמד' | null;

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  hat?: Hat;
  focus?: string; // מוקד למידה רלוונטי להודעה
  timestamp: number;
  organize?: boolean;
  // Voice message properties
  audioUrl?: string; // URL to audio blob
  audioDuration?: number; // Duration in seconds
  isVoiceMessage?: boolean; // Whether this is a voice message
}

export interface Task {
  id: number;
  text: string;
  date: string | null;
  done: boolean;
  cloudId?: string;
  messageId?: string; // מזהה ההודעה שיצרה את המשימה
}

export interface JournalEvent {
  id: number;
  date: string;
  summary: string;
  eventType: string;
  solutionType: string;
  fullPlan?: string;
  tasks?: Task[]; // מעקבי ביצוע שנוצרו בשיחה הזו
  snapshot: {
    history: GeminiMessage[];
    uiMessages: Message[];
    priorities: Task[];
    stress: number;
  } | null;
  cloudId?: string;
  isInterim?: boolean; // סיכום ביניים - יהפוך לסופי כשתיווצר שיחה חדשה או סיכום חדש
}

// תצפית - תיעוד מהיר
export type ObservationContext = 'שיעור' | 'הפסקה' | 'ישיבת צוות' | 'שיחה' | 'אחר';

export interface Observation {
  id: number;
  date: string; // תאריך ושעה
  context: ObservationContext; // הקשר
  workedWell: string; // מה עבד טוב
  challenges: string; // אתגרים
  notes?: string; // הערות נוספות
  cloudId?: string;
}

export interface InsightReport {
  id: number;
  date: string;
  content: string;
  eventsCount: number;
  cloudId?: string;
}

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface Station {
  num: number;
  name: string;
}

// מוקד למידה - המבנה החדש (לא לינארי)
export interface LearningFocus {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'suggested' | 'available';
}

export interface CopilotState {
  history: GeminiMessage[];
  uiMessages: Message[];
  priorities: Task[];
  stress: number;
  station: Station;
  journalEvents: JournalEvent[];
  chatContextTags: string[];
  apiKey: string;
  selectedModel: string;
  isSimulator: boolean;
}

export interface ParsedTags {
  stress?: number;
  priorities: { text: string; date: string | null }[];
  station?: { num: number; name: string };
  focus?: string; // מוקד למידה נוכחי
  suggestedFocus?: string; // מוקד למידה מוצע
  organize?: boolean;
  cleanText: string;
}

export interface GeminiResponse {
  thoughts?: string;
  hat?: string;
  response?: string;
  Response?: string;
  answer?: string;
  message?: string;
}
