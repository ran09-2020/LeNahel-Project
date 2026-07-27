/**
 * Cloud Migration - Migrate localStorage data to cloud
 */

import { supabase } from '@/integrations/supabase/client';
import type { Message, Task, JournalEvent, GeminiMessage, Station } from './types';
import type { Json } from '@/integrations/supabase/types';
import { loadState } from './storage';

export interface LocalData {
  messages: Message[];
  priorities: Task[];
  journalEvents: JournalEvent[];
  history: GeminiMessage[];
  stress: number;
  chatContextTags: string[];
}

// Check if there's local data that needs migration
export function getLocalDataForMigration(): LocalData | null {
  const saved = loadState();
  
  const messages = saved.uiMessages ?? [];
  const priorities = saved.priorities ?? [];
  const journalEvents = saved.journalEvents ?? [];
  const history = saved.history ?? [];
  const stress = saved.stress ?? 1;
  const chatContextTags = saved.chatContextTags ?? [];
  
  // Only return if there's actual user data (not just welcome message)
  const hasUserMessages = messages.filter(m => m.sender === 'user').length > 0;
  const hasData = hasUserMessages || priorities.length > 0 || journalEvents.length > 0;
  
  if (!hasData) return null;
  
  return {
    messages,
    priorities,
    journalEvents,
    history,
    stress,
    chatContextTags,
  };
}

// Migrate all local data to cloud
export async function migrateToCloud(userId: string, data: LocalData): Promise<boolean> {
  if (!supabase) return false;
  
  try {
    // 1. Create/update user settings
    const { error: settingsError } = await supabase
      .from('user_settings')
      .upsert({
        user_id: userId,
        stress_level: data.stress,
        chat_context_tags: data.chatContextTags,
        gemini_history: data.history as unknown as Json,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });
    
    if (settingsError) {
      console.error('Error migrating settings:', settingsError);
    }
    
    // 2. Migrate messages (batch insert)
    if (data.messages.length > 0) {
      const messagesToInsert = data.messages.map(m => ({
        user_id: userId,
        text: m.text,
        sender: m.sender,
        hat: m.hat,
        created_at: new Date(m.timestamp).toISOString(),
      }));
      
      const { error: messagesError } = await supabase
        .from('chat_messages')
        .insert(messagesToInsert);
      
      if (messagesError) {
        console.error('Error migrating messages:', messagesError);
      }
    }
    
    // 3. Migrate priorities
    if (data.priorities.length > 0) {
      const prioritiesToInsert = data.priorities.map(p => ({
        user_id: userId,
        text: p.text,
        due_date: p.date ?? null,
        completed: p.done,
        created_at: new Date(p.id).toISOString(),
      }));
      
      const { error: prioritiesError } = await supabase
        .from('priorities')
        .insert(prioritiesToInsert);
      
      if (prioritiesError) {
        console.error('Error migrating priorities:', prioritiesError);
      }
    }
    
    // 4. Migrate journal events
    if (data.journalEvents.length > 0) {
      const eventsToInsert = data.journalEvents.map(e => ({
        user_id: userId,
        summary: e.summary,
        description: e.summary,
        event_type: e.eventType,
        solution_type: e.solutionType ?? null,
        full_plan: e.fullPlan ?? null,
        snapshot: e.snapshot as unknown as Json,
        created_at: new Date(e.id).toISOString(),
      }));
      
      const { error: eventsError } = await supabase
        .from('journal_events')
        .insert(eventsToInsert);
      
      if (eventsError) {
        console.error('Error migrating journal events:', eventsError);
      }
    }
    
    // Mark migration as complete in localStorage
    localStorage.setItem('cloud_migration_complete', 'true');
    
    return true;
  } catch (error) {
    console.error('Error during migration:', error);
    return false;
  }
}

// Check if migration was already done
export function isMigrationComplete(): boolean {
  return localStorage.getItem('cloud_migration_complete') === 'true';
}

// Clear local data after successful migration
export function clearLocalDataAfterMigration(): void {
  localStorage.removeItem('copilot-state');
  localStorage.setItem('cloud_migration_complete', 'true');
}
