/**
 * Cloud Storage Layer - Syncs data with Supabase
 */

import { supabase } from '@/integrations/supabase/client';
import { isDevPreview } from '@/lib/devPreview';
import type { Message, Task, JournalEvent, GeminiMessage, Station, InsightReport } from './types';
import type { MuteMode } from '@/hooks/useMentorNudge';
import type { Json } from '@/integrations/supabase/types';
import type { Hat } from './types';

// ממיר כובעים מאנגלית לעברית (תאימות לאחור לנתונים ישנים)
function mapHatToHebrew(hat: string | null): Hat {
  if (!hat) return null;
  const mapping: Record<string, Hat> = {
    'coach': 'מאמן',
    'consultant': 'יועץ',
    'teacher': 'מלמד',
    'מאמן': 'מאמן',
    'יועץ': 'יועץ',
    'מלמד': 'מלמד',
  };
  return mapping[hat] ?? 'יועץ';
}

export interface CloudUserData {
  // Settings
  stressLevel: number;
  selectedModel: string;
  currentStation: Station;
  chatContextTags: string[];
  geminiHistory: GeminiMessage[];
  
  // Nudge settings
  nudgeMuteMode: MuteMode;
  nudgeMutedAt: number | null;
  lastNudgeDismissed: string | null;
  lastNudgeDismissedAt: number | null;
}

export interface CloudData extends CloudUserData {
  messages: Message[];
  priorities: Task[];
  journalEvents: JournalEvent[];
  insightReports: InsightReport[];
}

// Load all user data from cloud
export async function loadFromCloud(userId: string): Promise<CloudData | null> {
  if (!supabase) return null;
  
  // In dev preview, skip cloud operations
  if (isDevPreview()) {
    console.log('[Cloud] Skipping load - dev preview mode');
    return null;
  }
  
  try {
    // Load settings
    const { data: settings, error: settingsError } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (settingsError && settingsError.code !== 'PGRST116') {
      console.error('Error loading settings:', settingsError);
    }
    
    // Load messages
    const { data: messages, error: messagesError } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    
    if (messagesError) {
      console.error('Error loading messages:', messagesError);
    }
    
    // Load priorities
    const { data: priorities, error: prioritiesError } = await supabase
      .from('priorities')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    
    if (prioritiesError) {
      console.error('Error loading priorities:', prioritiesError);
    }
    
    // Load journal events
    const { data: journalEvents, error: journalError } = await supabase
      .from('journal_events')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (journalError) {
      console.error('Error loading journal:', journalError);
    }
    
    // Load insight reports
    const { data: insightReports, error: insightsError } = await supabase
      .from('insight_reports')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (insightsError) {
      console.error('Error loading insights:', insightsError);
    }
    
    return {
      stressLevel: settings?.stress_level ?? 1,
      selectedModel: settings?.selected_model ?? 'gemini-2.5-flash',
      currentStation: {
        num: settings?.current_station_num ?? 1,
        name: settings?.current_station_name ?? 'לייצב את המערכת ולהתחיל ללמוד',
      },
      chatContextTags: settings?.chat_context_tags ?? [],
      geminiHistory: (settings?.gemini_history as unknown as GeminiMessage[]) ?? [],
      nudgeMuteMode: (settings?.nudge_mute_mode as MuteMode) ?? 'active',
      nudgeMutedAt: settings?.nudge_muted_at ? new Date(settings.nudge_muted_at).getTime() : null,
      lastNudgeDismissed: settings?.last_nudge_dismissed ?? null,
      lastNudgeDismissedAt: settings?.last_nudge_dismissed_at ? new Date(settings.last_nudge_dismissed_at).getTime() : null,
      messages: (messages ?? []).map((m) => ({
        id: m.id,
        text: m.text,
        sender: m.sender as 'user' | 'bot',
        hat: mapHatToHebrew(m.hat),
        focus: m.focus ?? undefined,
        timestamp: new Date(m.created_at).getTime(),
      })),
      priorities: (priorities ?? []).map((p) => ({
        id: new Date(p.created_at).getTime(),
        text: p.text,
        date: p.due_date ?? undefined,
        done: p.completed,
        cloudId: p.id,
      })),
      journalEvents: (journalEvents ?? []).map((e) => {
        const snapshot = (e.snapshot as unknown) as JournalEvent['snapshot'] ?? null;
        return {
          id: new Date(e.created_at).getTime(),
          date: new Date(e.created_at).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
          summary: e.summary ?? e.description,
          eventType: e.event_type,
          solutionType: e.solution_type ?? '',
          fullPlan: e.full_plan ?? undefined,
          tasks: snapshot?.priorities ?? [], // חלץ משימות מה-snapshot
          snapshot,
          cloudId: e.id,
          isInterim: e.is_interim ?? false, // סיכום ביניים
        };
      }),
      insightReports: (insightReports ?? []).map((i) => ({
        id: new Date(i.created_at).getTime(),
        date: new Date(i.created_at).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
        content: i.content,
        eventsCount: i.events_count,
        cloudId: i.id,
      })),
    };
  } catch (error) {
    console.error('Error loading from cloud:', error);
    return null;
  }
}

// Rate limiting for cloud saves - prevents infinite loops
let lastSettingsSaveTime = 0;
const MIN_SAVE_INTERVAL_MS = 10000; // Minimum 10 seconds between saves

// Save gemini history immediately (no rate limiting) - critical for sync
export async function saveGeminiHistoryToCloud(
  userId: string,
  geminiHistory: GeminiMessage[]
): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true;
  
  try {
    const { error } = await supabase
      .from('user_settings')
      .upsert({
        user_id: userId,
        updated_at: new Date().toISOString(),
        gemini_history: geminiHistory as unknown as Json,
      }, { onConflict: 'user_id' });
    
    if (error) {
      console.error('Error saving gemini history:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error saving gemini history to cloud:', error);
    return false;
  }
}

// Reconstruct gemini history from chat messages (fallback recovery)
export function reconstructHistoryFromMessages(messages: Message[]): GeminiMessage[] {
  const history: GeminiMessage[] = [];
  
  // Filter only user and bot messages (skip system messages like welcome)
  const conversationMessages = messages.filter(m => 
    m.sender === 'user' || (m.sender === 'bot' && m.text && !m.text.includes('שלום! אני המנטור'))
  );
  
  for (const msg of conversationMessages) {
    if (msg.sender === 'user') {
      history.push({ role: 'user', parts: [{ text: msg.text }] });
    } else if (msg.sender === 'bot') {
      // For bot messages, we don't have the original JSON, so we use the text
      // This is a fallback - not perfect but better than empty history
      history.push({ role: 'model', parts: [{ text: msg.text }] });
    }
  }
  
  return history;
}

// Save user settings to cloud (upsert - creates if doesn't exist)
export async function saveSettingsToCloud(
  userId: string,
  data: Partial<CloudUserData>
): Promise<boolean> {
  if (!supabase) return false;
  
  // Rate limiting - prevent saves more frequent than every 10 seconds
  const now = Date.now();
  if (now - lastSettingsSaveTime < MIN_SAVE_INTERVAL_MS) {
    return true; // Silently skip, report success
  }
  lastSettingsSaveTime = now;
  
  // In dev preview, skip cloud operations but report success
  if (isDevPreview()) {
    return true;
  }
  
  try {
    // Build the upsert object with proper typing
    const upsertData = {
      user_id: userId,
      updated_at: new Date().toISOString(),
      ...(data.stressLevel !== undefined && { stress_level: data.stressLevel }),
      ...(data.selectedModel !== undefined && { selected_model: data.selectedModel }),
      ...(data.currentStation !== undefined && { 
        current_station_num: data.currentStation.num,
        current_station_name: data.currentStation.name,
      }),
      ...(data.chatContextTags !== undefined && { chat_context_tags: data.chatContextTags }),
      ...(data.geminiHistory !== undefined && { gemini_history: data.geminiHistory as unknown as Json }),
      ...(data.nudgeMuteMode !== undefined && { nudge_mute_mode: data.nudgeMuteMode }),
      ...(data.nudgeMutedAt !== undefined && { nudge_muted_at: data.nudgeMutedAt ? new Date(data.nudgeMutedAt).toISOString() : null }),
      ...(data.lastNudgeDismissed !== undefined && { last_nudge_dismissed: data.lastNudgeDismissed }),
      ...(data.lastNudgeDismissedAt !== undefined && { last_nudge_dismissed_at: data.lastNudgeDismissedAt ? new Date(data.lastNudgeDismissedAt).toISOString() : null }),
    };
    
    const { error } = await supabase
      .from('user_settings')
      .upsert(upsertData, { onConflict: 'user_id' });
    
    if (error) {
      console.error('Error saving settings:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error saving settings to cloud:', error);
    return false;
  }
}

// Add a chat message
export async function addMessageToCloud(
  userId: string,
  message: Message
): Promise<string | null> {
  if (!supabase) return null;
  if (isDevPreview()) return 'dev-preview'; // Return fake ID in dev mode
  
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        user_id: userId,
        text: message.text,
        sender: message.sender,
        hat: message.hat,
        focus: message.focus ?? null,
        is_simulator: false,
      })
      .select('id')
      .single();
    
    if (error) {
      console.error('Error adding message:', error);
      return null;
    }
    
    return data.id;
  } catch (error) {
    console.error('Error adding message to cloud:', error);
    return null;
  }
}

// Update a chat message
export async function updateMessageInCloud(
  userId: string,
  messageId: string,
  newText: string
): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true;
  
  try {
    const { error } = await supabase
      .from('chat_messages')
      .update({ text: newText })
      .eq('id', messageId)
      .eq('user_id', userId);
    
    if (error) {
      console.error('Error updating message:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error updating message in cloud:', error);
    return false;
  }
}

// Delete messages after a specific timestamp
export async function deleteMessagesAfterTimestamp(
  userId: string,
  timestamp: string
): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true;
  
  try {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('user_id', userId)
      .gt('created_at', timestamp);
    
    if (error) {
      console.error('Error deleting messages after timestamp:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting messages in cloud:', error);
    return false;
  }
}

// Clear all chat messages
export async function clearMessagesInCloud(userId: string): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true; // Report success in dev mode
  
  try {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('user_id', userId);
    
    if (error) {
      console.error('Error clearing messages:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error clearing messages in cloud:', error);
    return false;
  }
}

// Add a priority
export async function addPriorityToCloud(
  userId: string,
  priority: { text: string; date?: string }
): Promise<string | null> {
  if (!supabase) return null;
  if (isDevPreview()) return 'dev-preview';
  
  try {
    const { data, error } = await supabase
      .from('priorities')
      .insert({
        user_id: userId,
        text: priority.text,
        due_date: priority.date ?? null,
        completed: false,
      })
      .select('id')
      .single();
    
    if (error) {
      console.error('Error adding priority:', error);
      return null;
    }
    
    return data.id;
  } catch (error) {
    console.error('Error adding priority to cloud:', error);
    return null;
  }
}

// Update a priority
export async function updatePriorityInCloud(
  priorityCloudId: string,
  updates: { completed?: boolean; text?: string }
): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true;
  
  try {
    const { error } = await supabase
      .from('priorities')
      .update(updates)
      .eq('id', priorityCloudId);
    
    if (error) {
      console.error('Error updating priority:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error updating priority in cloud:', error);
    return false;
  }
}

// Delete a priority
export async function deletePriorityFromCloud(priorityCloudId: string): Promise<boolean> {
  if (!supabase) return false;
  if (isDevPreview()) return true;
  
  try {
    const { error } = await supabase
      .from('priorities')
      .delete()
      .eq('id', priorityCloudId);
    
    if (error) {
      console.error('Error deleting priority:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting priority from cloud:', error);
    return false;
  }
}

// Add a journal event
export async function addJournalEventToCloud(
  userId: string,
  event: JournalEvent
): Promise<string | null> {
  if (!supabase) return null;
  if (isDevPreview()) return 'dev-preview';
  
  try {
    const { data, error } = await supabase
      .from('journal_events')
      .insert({
        user_id: userId,
        event_type: event.eventType,
        description: event.summary,
        summary: event.summary,
        solution_type: event.solutionType || null,
        full_plan: event.fullPlan || null,
        snapshot: event.snapshot ? JSON.parse(JSON.stringify(event.snapshot)) : null,
        is_simulation: event.eventType?.includes('סימולציה') ?? false,
        is_interim: event.isInterim ?? false,
      })
      .select('id')
      .single();
    
    if (error) {
      console.error('Error adding journal event:', error);
      return null;
    }
    
    return data.id;
  } catch (error) {
    console.error('Error adding journal event to cloud:', error);
    return null;
  }
}

// Update a journal event
export async function updateJournalEventInCloud(
  eventCloudId: string,
  updates: Partial<JournalEvent>
): Promise<boolean> {
  if (!supabase) return false;
  
  try {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    
    if (updates.summary !== undefined) {
      updateData.summary = updates.summary;
      updateData.description = updates.summary;
    }
    if (updates.eventType !== undefined) updateData.event_type = updates.eventType;
    if (updates.solutionType !== undefined) updateData.solution_type = updates.solutionType;
    if (updates.isInterim !== undefined) updateData.is_interim = updates.isInterim;
    
    // Update tasks in snapshot if provided
    if (updates.tasks !== undefined) {
      // First, get the current snapshot
      const { data: currentEvent } = await supabase
        .from('journal_events')
        .select('snapshot')
        .eq('id', eventCloudId)
        .single();
      
      if (currentEvent?.snapshot) {
        const snapshot = currentEvent.snapshot as Record<string, unknown>;
        snapshot.priorities = updates.tasks;
        updateData.snapshot = snapshot;
      }
    }
    
    const { error } = await supabase
      .from('journal_events')
      .update(updateData)
      .eq('id', eventCloudId);
    
    if (error) {
      console.error('Error updating journal event:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error updating journal event in cloud:', error);
    return false;
  }
}

// Delete a journal event
export async function deleteJournalEventFromCloud(eventCloudId: string): Promise<boolean> {
  if (!supabase) return false;
  
  try {
    const { error } = await supabase
      .from('journal_events')
      .delete()
      .eq('id', eventCloudId);
    
    if (error) {
      console.error('Error deleting journal event:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting journal event from cloud:', error);
    return false;
  }
}

// Add an insight report to cloud
export async function addInsightToCloud(
  userId: string,
  insight: InsightReport
): Promise<string | null> {
  if (!supabase) return null;
  if (isDevPreview()) return 'dev-preview';
  
  try {
    const { data, error } = await supabase
      .from('insight_reports')
      .insert({
        user_id: userId,
        content: insight.content,
        events_count: insight.eventsCount,
      })
      .select('id')
      .single();
    
    if (error) {
      console.error('Error adding insight:', error);
      return null;
    }
    
    return data.id;
  } catch (error) {
    console.error('Error adding insight to cloud:', error);
    return null;
  }
}

// Delete an insight report from cloud
export async function deleteInsightFromCloud(insightCloudId: string): Promise<boolean> {
  if (!supabase) return false;
  
  try {
    const { error } = await supabase
      .from('insight_reports')
      .delete()
      .eq('id', insightCloudId);
    
    if (error) {
      console.error('Error deleting insight:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting insight from cloud:', error);
    return false;
  }
}
