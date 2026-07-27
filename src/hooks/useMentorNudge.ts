import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { evaluateNudges, type Nudge, type NudgeContext } from '@/lib/nudgeRules';
import type { JournalEvent, Station } from '@/lib/types';

const STORAGE_KEY = 'mentor_nudge_state';

export type MuteMode = 'active' | 'muted_today' | 'muted_week' | 'disabled';

interface NudgeState {
  lastNudgeDismissed: string | null;
  lastNudgeDismissedAt: number | null;
  lastNudgeEngaged: string | null;
  lastNudgeEngagedAt: number | null;
  muteMode: MuteMode;
  mutedAt: number | null;
}

function loadNudgeState(): NudgeState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load nudge state:', e);
  }
  return {
    lastNudgeDismissed: null,
    lastNudgeDismissedAt: null,
    lastNudgeEngaged: null,
    lastNudgeEngagedAt: null,
    muteMode: 'disabled' as MuteMode,
    mutedAt: null,
  };
}

function saveNudgeState(state: NudgeState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save nudge state:', e);
  }
}

export interface UseMentorNudgeResult {
  currentNudge: Nudge | null;
  dismissNudge: () => void;
  engageNudge: () => string; // Returns the mentor prompt to send
  muteMode: MuteMode;
  muteForToday: () => void;
  muteForWeek: () => void;
  setMuteMode: (mode: MuteMode) => void;
}

export function useMentorNudge(
  journalEvents: JournalEvent[],
  station: Station,
  stress: number,
  cloudState?: {
    muteMode: MuteMode;
    mutedAt: number | null;
    lastNudgeDismissed: string | null;
    lastNudgeDismissedAt: number | null;
  } | null,
  onSaveToCloud?: (state: {
    muteMode: MuteMode;
    mutedAt: number | null;
    lastNudgeDismissed: string | null;
    lastNudgeDismissedAt: number | null;
  }) => void
): UseMentorNudgeResult {
  // Ref to prevent sync loop - skip cloud sync when we're the ones saving
  const isSavingRef = useRef(false);
  
  // Initialize from cloud state if available, otherwise from localStorage
  const [nudgeState, setNudgeState] = useState<NudgeState>(() => {
    if (cloudState) {
      return {
        ...loadNudgeState(),
        muteMode: cloudState.muteMode,
        mutedAt: cloudState.mutedAt,
        lastNudgeDismissed: cloudState.lastNudgeDismissed,
        lastNudgeDismissedAt: cloudState.lastNudgeDismissedAt,
      };
    }
    return loadNudgeState();
  });
  
  // Sync from cloud when cloudState changes - but skip if we're the ones saving
  useEffect(() => {
    // Skip sync if we just saved - prevents infinite loop
    if (isSavingRef.current) {
      isSavingRef.current = false;
      return;
    }
    
    if (cloudState) {
      setNudgeState((prev) => ({
        ...prev,
        muteMode: cloudState.muteMode,
        mutedAt: cloudState.mutedAt,
        lastNudgeDismissed: cloudState.lastNudgeDismissed,
        lastNudgeDismissedAt: cloudState.lastNudgeDismissedAt,
      }));
    }
  }, [cloudState]);
  
  // Build context for evaluation
  const context: NudgeContext = useMemo(() => ({
    journalEvents,
    station,
    stress,
    lastNudgeDismissed: nudgeState.lastNudgeDismissed,
    lastNudgeDismissedAt: nudgeState.lastNudgeDismissedAt,
  }), [journalEvents, station, stress, nudgeState.lastNudgeDismissed, nudgeState.lastNudgeDismissedAt]);
  
  // Check if muted
  const isMuted = useMemo(() => {
    const { muteMode, mutedAt } = nudgeState;
    if (muteMode === 'active') return false;
    if (muteMode === 'disabled') return true;
    
    if (!mutedAt) return false;
    
    const now = Date.now();
    const hoursSinceMute = (now - mutedAt) / (1000 * 60 * 60);
    
    if (muteMode === 'muted_today') {
      // Check if we're past midnight since mute
      const muteDate = new Date(mutedAt).toDateString();
      const todayDate = new Date().toDateString();
      return muteDate === todayDate;
    }
    
    if (muteMode === 'muted_week') {
      return hoursSinceMute < 24 * 7;
    }
    
    return false;
  }, [nudgeState]);
  
  // Evaluate nudges (only if not muted)
  const currentNudge = useMemo(() => {
    if (isMuted) return null;
    return evaluateNudges(context);
  }, [context, isMuted]);
  
  // Persist state changes to localStorage AND cloud
  useEffect(() => {
    saveNudgeState(nudgeState);
    // Also save to cloud if callback provided
    if (onSaveToCloud) {
      // Mark that we're saving - so sync useEffect will skip
      isSavingRef.current = true;
      onSaveToCloud({
        muteMode: nudgeState.muteMode,
        mutedAt: nudgeState.mutedAt,
        lastNudgeDismissed: nudgeState.lastNudgeDismissed,
        lastNudgeDismissedAt: nudgeState.lastNudgeDismissedAt,
      });
    }
  }, [nudgeState, onSaveToCloud]);
  
  // Dismiss current nudge - mutes ALL nudges until end of day
  const dismissNudge = useCallback(() => {
    setNudgeState((prev) => ({
      ...prev,
      muteMode: 'muted_today',
      mutedAt: Date.now(),
      lastNudgeDismissed: currentNudge?.id ?? null,
      lastNudgeDismissedAt: Date.now(),
    }));
  }, [currentNudge]);
  
  // Engage with nudge (user clicked action button)
  const engageNudge = useCallback(() => {
    if (currentNudge) {
      setNudgeState((prev) => ({
        ...prev,
        lastNudgeEngaged: currentNudge.id,
        lastNudgeEngagedAt: Date.now(),
        // Also dismiss it so it doesn't show again
        lastNudgeDismissed: currentNudge.id,
        lastNudgeDismissedAt: Date.now(),
      }));
      return currentNudge.mentorPrompt;
    }
    return '';
  }, [currentNudge]);
  
  // Mute functions
  const muteForToday = useCallback(() => {
    setNudgeState((prev) => ({
      ...prev,
      muteMode: 'muted_today',
      mutedAt: Date.now(),
    }));
  }, []);
  
  const muteForWeek = useCallback(() => {
    setNudgeState((prev) => ({
      ...prev,
      muteMode: 'muted_week',
      mutedAt: Date.now(),
    }));
  }, []);
  
  const setMuteMode = useCallback((mode: MuteMode) => {
    setNudgeState((prev) => ({
      ...prev,
      muteMode: mode,
      mutedAt: mode === 'active' ? null : Date.now(),
    }));
  }, []);
  
  return {
    currentNudge,
    dismissNudge,
    engageNudge,
    muteMode: nudgeState.muteMode,
    muteForToday,
    muteForWeek,
    setMuteMode,
  };
}
