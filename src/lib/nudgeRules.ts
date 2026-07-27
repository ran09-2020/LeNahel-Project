import type { JournalEvent, Station } from './types';

export interface NudgeContext {
  journalEvents: JournalEvent[];
  station: Station;
  stress: number;
  lastNudgeDismissed: string | null;
  lastNudgeDismissedAt: number | null;
}

export interface Nudge {
  id: string;
  type: 'pattern' | 'reflection' | 'learning' | 'progress';
  title: string;
  message: string;
  icon: string;
  color: string;
  actionLabel: string;
  mentorPrompt: string;
  priority: number;
}

// Helper: Get real events (not simulations)
function getRealEvents(events: JournalEvent[]): JournalEvent[] {
  return events.filter((ev) => !ev.eventType?.includes('סימולציה'));
}

// Helper: Get top tag from events
function getTopTag(events: JournalEvent[]): { tag: string; count: number } | null {
  const tagCounts: Record<string, number> = {};
  events.forEach((ev) => {
    if (ev.eventType) {
      ev.eventType.split(',').forEach((tag) => {
        const trimmed = tag.trim();
        if (trimmed && trimmed !== 'כללי') {
          tagCounts[trimmed] = (tagCounts[trimmed] || 0) + 1;
        }
      });
    }
  });
  const sorted = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
  return sorted.length > 0 ? { tag: sorted[0][0], count: sorted[0][1] } : null;
}

// Helper: Days since first event
function daysSinceFirstEvent(events: JournalEvent[]): number {
  if (events.length === 0) return 0;
  
  const oldest = events[events.length - 1];
  const parts = oldest.date.split(',')[0].split('.');
  if (parts.length >= 3) {
    const eventDate = new Date(
      parseInt(parts[2], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[0], 10)
    );
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - eventDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return 0;
}

// Helper: Get events from last 7 days
function getRecentEvents(events: JournalEvent[]): JournalEvent[] {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  return events.filter((ev) => {
    const parts = ev.date.split(',')[0].split('.');
    if (parts.length >= 3) {
      const eventDate = new Date(
        parseInt(parts[2], 10),
        parseInt(parts[1], 10) - 1,
        parseInt(parts[0], 10)
      );
      return eventDate >= weekAgo;
    }
    return false;
  });
}

// Main function: Evaluate all rules and return the most relevant nudge
export function evaluateNudges(context: NudgeContext): Nudge | null {
  const { journalEvents, stress, lastNudgeDismissed, lastNudgeDismissedAt } = context;
  
  const realEvents = getRealEvents(journalEvents);
  const recentEvents = getRecentEvents(realEvents);
  const topTag = getTopTag(realEvents);
  const daysSinceFirst = daysSinceFirstEvent(realEvents);
  
  const nudges: Nudge[] = [];
  
  // Rule 1: High stress - always takes priority
  if (stress === 3) {
    nudges.push({
      id: 'high-stress',
      type: 'progress',
      title: 'רמת עומס גבוהה',
      message: 'נראה שאתה תחת לחץ. בוא נדבר.',
      icon: 'fa-heart-pulse',
      color: '#ef4444',
      actionLabel: 'אני כאן',
      mentorPrompt: 'שמתי לב שרמת העומס גבוהה. קח נשימה עמוקה. מה הכי לוחץ עליך עכשיו?',
      priority: 100,
    });
  }
  
  // Rule 2: Pattern detection - after enough events
  if (realEvents.length >= 5 && topTag && topTag.count >= 3) {
    nudges.push({
      id: 'pattern-detected',
      type: 'pattern',
      title: `דפוס חוזר: "${topTag.tag}"`,
      message: `${topTag.count} אירועים קשורים לנושא הזה. רוצה לחקור את זה?`,
      icon: 'fa-magnifying-glass-chart',
      color: '#8b5cf6',
      actionLabel: 'בוא נבדוק',
      mentorPrompt: `שמתי לב שמ-${topTag.count} מתוך ${realEvents.length} האירועים שתיעדת קשורים ל"${topTag.tag}". זה דפוס שחוזר. מה אתה חושב - מה משותף לאירועים האלה? רוצה שנחקור את זה יחד?`,
      priority: 85,
    });
  }
  
  // Rule 3: Time for reflection - after a week of activity
  if (daysSinceFirst >= 7 && recentEvents.length >= 3) {
    nudges.push({
      id: 'weekly-reflection',
      type: 'reflection',
      title: 'זמן לרפלקציה',
      message: 'עבר שבוע עם כמה אירועים. בוא נעצור רגע ונסתכל על התמונה הכללית.',
      icon: 'fa-lightbulb',
      color: '#f59e0b',
      actionLabel: 'בוא נחשוב',
      mentorPrompt: `עבר שבוע ותיעדת ${recentEvents.length} אירועים. בוא נעצור רגע: מה למדת על עצמך ועל בית הספר מהשבוע הזה?`,
      priority: 70,
    });
  }
  
  // Rule 4: First events - encouragement
  if (realEvents.length >= 2 && realEvents.length <= 4) {
    nudges.push({
      id: 'good-start',
      type: 'learning',
      title: 'התחלה טובה!',
      message: 'תיעדת כמה אירועים. המשך ככה - זה עוזר לזהות דפוסים.',
      icon: 'fa-thumbs-up',
      color: '#10b981',
      actionLabel: 'ספר לי עוד',
      mentorPrompt: 'יפה שאתה מתעד! המשך ככה. יש משהו שקרה היום שתרצה לשתף?',
      priority: 50,
    });
  }
  
  // Rule 5: Long time without events
  if (realEvents.length > 0 && recentEvents.length === 0 && daysSinceFirst > 7) {
    nudges.push({
      id: 'come-back',
      type: 'learning',
      title: 'מה שלומך?',
      message: 'לא דיברנו זמן מה. קרה משהו שתרצה לשתף?',
      icon: 'fa-hand-wave',
      color: '#3b82f6',
      actionLabel: 'כן, בוא נדבר',
      mentorPrompt: 'לא דיברנו זמן מה. איך השבוע שלך? קרה משהו שתרצה לשתף או לחשוב עליו יחד?',
      priority: 60,
    });
  }
  
  // Filter out recently dismissed nudge (within 24 hours for specific nudge)
  const filteredNudges = nudges.filter((nudge) => {
    if (nudge.id === lastNudgeDismissed && lastNudgeDismissedAt) {
      const hoursSinceDismissed = (Date.now() - lastNudgeDismissedAt) / (1000 * 60 * 60);
      return hoursSinceDismissed >= 24;
    }
    return true;
  });
  
  // Return highest priority nudge
  if (filteredNudges.length === 0) return null;
  filteredNudges.sort((a, b) => b.priority - a.priority);
  return filteredNudges[0];
}
