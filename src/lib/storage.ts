// ניהול localStorage

import type { CopilotState, GeminiMessage, Message, Task, JournalEvent, Station, InsightReport } from './types';
import { STATIONS } from './constants';

const STORAGE_KEYS = {
  history: 'copilot_history',
  contextTags: 'copilot_context_tags',
  uiMessages: 'copilot_ui_messages',
  priorities: 'copilot_priorities',
  stress: 'copilot_stress',
  journal: 'copilot_journal',
  insights: 'copilot_insights',
  suggestedFocuses: 'copilot_suggested_focuses',
  apiKey: 'gemini_api_key',
  model: 'gemini_model',
} as const;

export function loadState(): Partial<CopilotState> {
  try {
    const history: GeminiMessage[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]').filter(
      (msg: GeminiMessage, idx: number, arr: GeminiMessage[]) => 
        !(idx === arr.length - 1 && msg.role === 'user')
    );
    
    // History already sanitized above

    const uiMessages: Message[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.uiMessages) || '[]');
    const priorities: Task[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.priorities) || '[]');
    const journalEvents: JournalEvent[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.journal) || '[]');
    const chatContextTags: string[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.contextTags) || '[]');
    const stress = parseInt(localStorage.getItem(STORAGE_KEYS.stress) || '1', 10);
    const apiKey = localStorage.getItem(STORAGE_KEYS.apiKey) || '';
    const selectedModel = localStorage.getItem(STORAGE_KEYS.model) || 'gemini-2.5-flash';

    return {
      history,
      uiMessages,
      priorities,
      journalEvents,
      chatContextTags,
      stress,
      apiKey,
      selectedModel,
      station: STATIONS[0],
      isSimulator: false,
    };
  } catch (error) {
    console.error('Error loading state from localStorage:', error);
    return {};
  }
}

export function saveState(state: Partial<CopilotState>): void {
  try {
    if (state.history !== undefined) {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
    }
    if (state.chatContextTags !== undefined) {
      localStorage.setItem(STORAGE_KEYS.contextTags, JSON.stringify(state.chatContextTags));
    }
    if (state.uiMessages !== undefined) {
      localStorage.setItem(STORAGE_KEYS.uiMessages, JSON.stringify(state.uiMessages));
    }
    if (state.priorities !== undefined) {
      localStorage.setItem(STORAGE_KEYS.priorities, JSON.stringify(state.priorities));
    }
    if (state.stress !== undefined) {
      localStorage.setItem(STORAGE_KEYS.stress, String(state.stress));
    }
    if (state.journalEvents !== undefined) {
      localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(state.journalEvents));
    }
  } catch (error) {
    console.error('Error saving state to localStorage:', error);
  }
}

// Suggested focuses storage
export function loadSuggestedFocuses(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.suggestedFocuses) || '[]');
  } catch {
    return [];
  }
}

export function saveSuggestedFocuses(focuses: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.suggestedFocuses, JSON.stringify(focuses));
  } catch (error) {
    console.error('Error saving suggested focuses to localStorage:', error);
  }
}

export function saveApiSettings(apiKey: string, model: string): void {
  localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);
  localStorage.setItem(STORAGE_KEYS.model, model);
}

export function clearChatState(): void {
  localStorage.removeItem(STORAGE_KEYS.history);
  localStorage.removeItem(STORAGE_KEYS.uiMessages);
  localStorage.removeItem(STORAGE_KEYS.priorities);
  localStorage.removeItem(STORAGE_KEYS.contextTags);
  localStorage.setItem(STORAGE_KEYS.stress, '1');
}

// Insights storage functions
export function loadInsights(): InsightReport[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.insights) || '[]');
  } catch {
    return [];
  }
}

export function saveInsights(insights: InsightReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.insights, JSON.stringify(insights));
  } catch (error) {
    console.error('Error saving insights to localStorage:', error);
  }
}
