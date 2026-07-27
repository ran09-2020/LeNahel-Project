// Hook ראשי לניהול המנטור

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Message, Task, JournalEvent, GeminiMessage, Station, Hat, InsightReport, Observation } from '@/lib/types';
import { sendToGemini, summarizeConversation, summarizeSimulation, autoTagSummary, generateInsightsReport } from '@/lib/gemini';
import { parseAndExtractTags, formatMarkdown } from '@/lib/tagParser';
import { loadState, saveState, saveApiSettings, clearChatState, loadInsights, saveInsights, loadSuggestedFocuses, saveSuggestedFocuses } from '@/lib/storage';
import { STATIONS, DEFAULT_EVENT_TYPES, DEFAULT_SOLUTION_TYPES, SIMULATION_MODULES, type GenderOption } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import {
  loadFromCloud,
  saveSettingsToCloud,
  saveGeminiHistoryToCloud,
  reconstructHistoryFromMessages,
  addMessageToCloud,
  updateMessageInCloud,
  deleteMessagesAfterTimestamp,
  clearMessagesInCloud,
  addPriorityToCloud,
  updatePriorityInCloud,
  deletePriorityFromCloud,
  addJournalEventToCloud,
  updateJournalEventInCloud,
  deleteJournalEventFromCloud,
  addInsightToCloud,
} from '@/lib/cloudStorage';
import {
  getLocalDataForMigration,
  migrateToCloud,
  isMigrationComplete,
  clearLocalDataAfterMigration,
  type LocalData,
} from '@/lib/cloudMigration';
import { isDevPreview } from '@/lib/devPreview';
import type { SyncStatus } from '@/components/SyncIndicator';

const CURRENT_WELCOME_MESSAGE = 'שלום! אני המנטור האישי שלך (AI). אני כאן כדי להקשיב, לעשות סדר ולעזור לך לנווט את מהלכיך ברוגע. מה מעסיק אותך עכשיו?';

export function useCopilot() {
  const { user } = useAuth();
  const [history, setHistory] = useState<GeminiMessage[]>([]);
  const [uiMessages, setUiMessages] = useState<Message[]>([]);
  const [priorities, setPriorities] = useState<Task[]>([]);
  const [stress, setStress] = useState(1);
  const [station, setStation] = useState<Station>(STATIONS[0]);
  const [journalEvents, setJournalEvents] = useState<JournalEvent[]>([]);
  const [chatContextTags, setChatContextTags] = useState<string[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [isLoading, setIsLoading] = useState(false);
  const [isSimulator, setIsSimulator] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showManualEventModal, setShowManualEventModal] = useState(false);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [insightsReport, setInsightsReport] = useState('');
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightReports, setInsightReports] = useState<InsightReport[]>([]);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [suggestedFocuses, setSuggestedFocuses] = useState<string[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [showObservationModal, setShowObservationModal] = useState(false);
  
  // Cloud nudge state
  const [cloudNudgeState, setCloudNudgeState] = useState<{
    muteMode: 'active' | 'muted_today' | 'muted_week' | 'disabled';
    mutedAt: number | null;
    lastNudgeDismissed: string | null;
    lastNudgeDismissedAt: number | null;
  } | null>(null);
  
  // Migration & Sync state
  const [showMigrationModal, setShowMigrationModal] = useState(false);
  const [pendingMigration, setPendingMigration] = useState<LocalData | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);

  // Backup for simulator mode
  const realHistoryRef = useRef<GeminiMessage[]>([]);
  const realUiMessagesRef = useRef<Message[]>([]);
  
  // Track current session's interim summary (for continuing conversation after save)
  const [currentSessionSummaryId, setCurrentSessionSummaryId] = useState<number | null>(null);
  
  // Debounce ref for cloud saves
  const cloudSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastCloudSaveRef = useRef<number>(0);
  const isSavingRef = useRef<boolean>(false);

  // Load state on mount - try cloud first, fall back to localStorage
  useEffect(() => {
    const loadData = async () => {
      // Always load from localStorage first as a baseline
      const saved = loadState();
      const hasLocalData = saved.uiMessages && saved.uiMessages.filter(m => m.sender === 'user').length > 0;
      
      // In dev preview mode, skip cloud sync entirely
      if (isDevPreview()) {
        console.log('[Copilot] Dev preview mode - using localStorage only');
        setSyncStatus('offline');
        // Load from localStorage and return
        if (saved.history) setHistory(saved.history);
        if (saved.uiMessages) setUiMessages(saved.uiMessages);
        if (saved.priorities) setPriorities(saved.priorities);
        if (saved.stress) setStress(saved.stress);
        if (saved.journalEvents) setJournalEvents(saved.journalEvents);
        if (saved.chatContextTags) setChatContextTags(saved.chatContextTags);
        if (saved.selectedModel) setSelectedModel(saved.selectedModel);
        // Load insights from localStorage
        const savedInsights = loadInsights();
        if (savedInsights.length > 0) setInsightReports(savedInsights);
        // Load suggested focuses from localStorage
        const savedFocuses = loadSuggestedFocuses();
        if (savedFocuses.length > 0) setSuggestedFocuses(savedFocuses);
        if (!saved.uiMessages || saved.uiMessages.length === 0) {
          setUiMessages([{
            id: `msg-${Date.now()}-start`,
            text: CURRENT_WELCOME_MESSAGE,
            sender: 'bot',
            hat: null,
            timestamp: Date.now(),
          }]);
        }
        return;
      }
      
      // If user is authenticated, try to sync with cloud
      if (user?.id) {
        setSyncStatus('syncing');
        
        try {
          const cloudData = await loadFromCloud(user.id);
          
          // Check if cloud has user data (not just defaults)
          const cloudHasData = cloudData && (
            cloudData.messages.length > 0 ||
            cloudData.priorities.length > 0 ||
            cloudData.journalEvents.length > 0
          );
          
          if (cloudHasData) {
            // Load from cloud - with recovery for missing geminiHistory
            let historyToLoad = cloudData.geminiHistory;
            
            // RECOVERY: If geminiHistory is empty but messages exist, reconstruct it
            if ((!historyToLoad || historyToLoad.length === 0) && cloudData.messages.length > 0) {
              console.log('[Copilot] Recovering geminiHistory from messages...');
              historyToLoad = reconstructHistoryFromMessages(cloudData.messages);
              
              // Save the recovered history back to cloud for future loads
              if (historyToLoad.length > 0) {
                saveGeminiHistoryToCloud(user.id, historyToLoad);
              }
            }
            
            setHistory(historyToLoad);
            // Show welcome message if no messages exist in cloud
            if (cloudData.messages.length === 0) {
              setUiMessages([{
                id: `msg-${Date.now()}-start`,
                text: CURRENT_WELCOME_MESSAGE,
                sender: 'bot',
                hat: null,
                timestamp: Date.now(),
              }]);
            } else {
              setUiMessages(cloudData.messages);
            }
            setPriorities(cloudData.priorities);
            setStress(cloudData.stressLevel);
            setStation(cloudData.currentStation);
            setJournalEvents(cloudData.journalEvents);
            setChatContextTags(cloudData.chatContextTags);
            // Load nudge state from cloud
            setCloudNudgeState({
              muteMode: cloudData.nudgeMuteMode,
              mutedAt: cloudData.nudgeMutedAt,
              lastNudgeDismissed: cloudData.lastNudgeDismissed,
              lastNudgeDismissedAt: cloudData.lastNudgeDismissedAt,
            });
            setSelectedModel(cloudData.selectedModel);
            if (cloudData.insightReports) setInsightReports(cloudData.insightReports);
            setCloudLoaded(true);
            setSyncStatus('synced');
            return;
          }
          
          // Cloud is empty - check if there's local data to migrate
          if (hasLocalData && !isMigrationComplete()) {
            const localData = getLocalDataForMigration();
            if (localData) {
              // Show migration modal
              setPendingMigration(localData);
              setShowMigrationModal(true);
              setSyncStatus('offline');
              
              // Load local data for now
              setHistory(localData.history);
              setUiMessages(localData.messages);
              setPriorities(localData.priorities);
              setStress(localData.stress);
              setJournalEvents(localData.journalEvents);
              setChatContextTags(localData.chatContextTags);
              return;
            }
          }
          
          // No cloud data - enable cloud sync for new data
          setCloudLoaded(true);
          setSyncStatus('synced');
          
          // If we have local data but migration is complete, use it and sync to cloud
          if (hasLocalData) {
            // Load from localStorage below, but enable cloud sync
          } else {
            // Fresh start - show welcome message and return
            setHistory([]);
            setUiMessages([{
              id: `msg-${Date.now()}-start`,
              text: CURRENT_WELCOME_MESSAGE,
              sender: 'bot',
              hat: null,
              timestamp: Date.now(),
            }]);
            setChatContextTags([]);
            return;
          }
          
        } catch (error) {
          console.error('Failed to load from cloud, using localStorage:', error);
          setSyncStatus('error');
          setLastSyncError(error instanceof Error ? error.message : 'שגיאת חיבור לשרת');
          // Continue with localStorage data below
        }
      }
      
      // Fall back to localStorage (use the saved variable from the top)
      if (saved.history) setHistory(saved.history);
      if (saved.uiMessages) setUiMessages(saved.uiMessages);
      if (saved.priorities) setPriorities(saved.priorities);
      if (saved.stress) setStress(saved.stress);
      if (saved.journalEvents) setJournalEvents(saved.journalEvents);
      if (saved.chatContextTags) setChatContextTags(saved.chatContextTags);
      if (saved.selectedModel) setSelectedModel(saved.selectedModel);

      // Start with welcome message if no messages exist
      if (!saved.uiMessages || saved.uiMessages.length === 0) {
        setHistory([]);
        setUiMessages([{
          id: `msg-${Date.now()}-start`,
          text: CURRENT_WELCOME_MESSAGE,
          sender: 'bot',
          hat: null,
          timestamp: Date.now(),
        }]);
        setChatContextTags([]);
      } else if (saved.uiMessages && saved.uiMessages.length > 0) {
        // Update old welcome message if exists
        const firstMsg = saved.uiMessages[0];
        if (firstMsg.sender === 'bot' && firstMsg.text.startsWith('שלום!') && firstMsg.text !== CURRENT_WELCOME_MESSAGE) {
          const updatedMessages = [...saved.uiMessages];
          updatedMessages[0] = { ...firstMsg, text: CURRENT_WELCOME_MESSAGE };
          setUiMessages(updatedMessages);
        }
      }
    };
    
    loadData();
  }, [user?.id]);

  // Save to localStorage only - cloud saves are done explicitly on user actions
  useEffect(() => {
    // Save to localStorage as backup (immediate, no network calls)
    saveState({ history, uiMessages, priorities, stress, journalEvents, chatContextTags });
  }, [history, uiMessages, priorities, stress, journalEvents, chatContextTags]);

  // Debounced cloud save function - called explicitly, not on every state change
  const saveToCloud = useCallback(() => {
    if (!user?.id || !cloudLoaded) return;
    
    // Prevent concurrent saves
    if (isSavingRef.current) return;
    
    // Rate limit: minimum 5 seconds between saves
    const now = Date.now();
    if (now - lastCloudSaveRef.current < 5000) return;
    
    // Clear any pending save
    if (cloudSaveTimeoutRef.current) {
      clearTimeout(cloudSaveTimeoutRef.current);
    }
    
    // Schedule save after 2 seconds
    cloudSaveTimeoutRef.current = setTimeout(async () => {
      isSavingRef.current = true;
      lastCloudSaveRef.current = Date.now();
      
      try {
        await saveSettingsToCloud(user.id, {
          stressLevel: stress,
          selectedModel,
          currentStation: station,
          chatContextTags,
          geminiHistory: history,
        });
      } finally {
        isSavingRef.current = false;
      }
    }, 2000);
  }, [user?.id, cloudLoaded, stress, selectedModel, station, chatContextTags, history]);

  const generateId = () => `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const addMessage = useCallback((text: string, sender: 'user' | 'bot', save = true, hat: Hat = null, organize?: boolean, focus?: string) => {
    const newMessage: Message = {
      id: generateId(),
      text,
      sender,
      hat,
      focus,
      timestamp: Date.now(),
      organize,
    };
    setUiMessages((prev) => [...prev, newMessage]);
    
    // Save to cloud if authenticated
    if (save && user?.id && cloudLoaded) {
      addMessageToCloud(user.id, newMessage);
    }
    
    return newMessage;
  }, [user?.id, cloudLoaded]);

  const updateMessage = useCallback(async (messageId: string, newText: string) => {
    // Find the message index
    const messageIndex = uiMessages.findIndex((msg) => msg.id === messageId);
    if (messageIndex === -1) return;
    
    const editedMessage = uiMessages[messageIndex];
    
    // Only allow editing user messages
    if (editedMessage.sender !== 'user') return;
    
    // Get all messages after this one (to be deleted)
    const messagesToDelete = uiMessages.slice(messageIndex + 1);
    
    // Update the message text locally
    setUiMessages((prev) => {
      // Keep only messages up to and including the edited one
      const kept = prev.slice(0, messageIndex + 1);
      // Update the edited message
      kept[messageIndex] = { ...kept[messageIndex], text: newText };
      return kept;
    });
    
    // Truncate Gemini history to match
    // Each user message + bot response = 2 entries in history
    // Count how many user messages are before this one
    const userMessagesBefore = uiMessages.slice(0, messageIndex).filter(m => m.sender === 'user').length;
    // History should be truncated to userMessagesBefore * 2 (pairs of user+model)
    setHistory((prev) => prev.slice(0, userMessagesBefore * 2));
    
    // Update in cloud
    if (user?.id && cloudLoaded) {
      // Update the edited message
      updateMessageInCloud(user.id, messageId, newText);
      
      // Delete subsequent messages from cloud
      if (messagesToDelete.length > 0 && editedMessage.timestamp) {
        const timestamp = new Date(editedMessage.timestamp).toISOString();
        deleteMessagesAfterTimestamp(user.id, timestamp);
      }
    }
    
    // Now send the edited message to get a new response
    // We need to build the history manually and call sendToGemini
    setIsLoading(true);
    
    try {
      // Build history up to this point
      const truncatedHistory: GeminiMessage[] = history.slice(0, userMessagesBefore * 2);
      const newHistory: GeminiMessage[] = [
        ...truncatedHistory,
        { role: 'user', parts: [{ text: newText }] },
      ];
      
      setHistory(newHistory);
      
      const userGender = (user?.user_metadata?.user_gender as GenderOption) || 'male';
      const mentorGender = (user?.user_metadata?.mentor_gender as GenderOption) || 'male';
      const { response, hat, rawJson } = await sendToGemini(apiKey, selectedModel, newHistory, isSimulator, userGender, mentorGender);
      
      // Add model response to history
      setHistory((prev) => [
        ...prev,
        { role: 'model', parts: [{ text: rawJson }] },
      ]);
      
      // Parse tags and update state
      const parsed = parseAndExtractTags(response);
      
      if (parsed.stress !== undefined) {
        setStress(Math.max(1, Math.min(3, parsed.stress)));
      }
      
      if (parsed.station) {
        setStation(parsed.station);
      }
      
      // Add bot message
      const formattedText = formatMarkdown(parsed.cleanText);
      addMessage(formattedText, 'bot', true, hat, parsed.organize, parsed.focus);
      
    } catch (error) {
      console.error('Error regenerating response:', error);
      const errMessage = error instanceof Error ? error.message : 'שגיאה לא ידועה';
      addMessage(`שגיאה בעדכון התשובה: ${errMessage}`, 'bot', false);
    } finally {
      setIsLoading(false);
    }
  }, [uiMessages, history, user?.id, user?.user_metadata?.user_gender, user?.user_metadata?.mentor_gender, cloudLoaded, apiKey, selectedModel, isSimulator, addMessage]);

  const addPriority = useCallback(async (taskText: string, taskDate: string | null = null, messageId?: string) => {
    // Check for duplicates first
    const exists = priorities.some((p) => p.text === taskText);
    if (exists) return;

    const newTask: Task = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text: taskText,
      date: taskDate,
      done: false,
      messageId, // קישור להודעה שיצרה את המשימה
    };
    
    // Save to cloud first to get cloudId
    if (user?.id && cloudLoaded) {
      const cloudId = await addPriorityToCloud(user.id, { text: taskText, date: taskDate ?? undefined });
      if (cloudId) {
        newTask.cloudId = cloudId;
      }
    }
    
    setPriorities((prev) => [...prev, newTask]);
  }, [user?.id, cloudLoaded, priorities]);

  const startConversation = useCallback(() => {
    setHistory([]);
    setUiMessages([]);
    setChatContextTags([]);
    setCurrentSessionSummaryId(null); // Reset interim summary tracking for new conversation
    
    // Clear messages AND history in cloud
    if (user?.id && cloudLoaded) {
      clearMessagesInCloud(user.id);
      // Also clear geminiHistory in user_settings to prevent old conversations from leaking
      saveSettingsToCloud(user.id, { geminiHistory: [] });
    }
    
    addMessage(CURRENT_WELCOME_MESSAGE, 'bot', false);
  }, [addMessage, user?.id, cloudLoaded]);

  const sendMessage = useCallback(async (userText: string, isSystemUpdate = false) => {
    // Add user message to history
    const newHistory: GeminiMessage[] = [
      ...history,
      { role: 'user', parts: [{ text: userText }] },
    ];
    setHistory(newHistory);
    setIsLoading(true);

    try {
      const userGender = (user?.user_metadata?.user_gender as GenderOption) || 'male';
      const mentorGender = (user?.user_metadata?.mentor_gender as GenderOption) || 'male';
      const { response, hat, rawJson } = await sendToGemini(apiKey, selectedModel, newHistory, isSimulator, userGender, mentorGender);

      // Add model response to history
      setHistory((prev) => [
        ...prev,
        { role: 'model', parts: [{ text: rawJson }] },
      ]);

      // Parse tags and update state
      const parsed = parseAndExtractTags(response);

      if (parsed.stress !== undefined) {
        setStress(Math.max(1, Math.min(3, parsed.stress)));
      }

      if (parsed.station) {
        setStation(parsed.station);
      }

      // Handle suggested focus
      if (parsed.suggestedFocus && !isSimulator) {
        setSuggestedFocuses(prev => {
          if (!prev.includes(parsed.suggestedFocus!)) {
            const updated = [...prev, parsed.suggestedFocus!];
            saveSuggestedFocuses(updated);
            return updated;
          }
          return prev;
        });
      }

      // Add bot message FIRST to get messageId
      const formattedText = formatMarkdown(parsed.cleanText);
      const botMessage = addMessage(formattedText, 'bot', true, hat, parsed.organize, parsed.focus);

      // Save gemini history immediately to cloud (critical for sync)
      // This bypasses the debounced save to ensure history is always in sync with messages
      if (user?.id && cloudLoaded && !isSimulator) {
        // Get the latest history including the model response we just added
        const latestHistory: GeminiMessage[] = [
          ...newHistory,
          { role: 'model', parts: [{ text: rawJson }] },
        ];
        saveGeminiHistoryToCloud(user.id, latestHistory);
      }

      // Add priorities with the message ID that created them
      if (parsed.priorities.length > 0 && !isSimulator) {
        parsed.priorities.forEach((p) => {
          addPriority(p.text, p.date, botMessage.id);
        });
      }
    } catch (error) {
      console.error(error);
      
      // Remove the failed user message from history
      setHistory((prev) => {
        const newHist = [...prev];
        if (newHist.length > 0 && newHist[newHist.length - 1].role === 'user') {
          newHist.pop();
        }
        return newHist;
      });

      const errMessage = error instanceof Error ? error.message : 'שגיאה לא ידועה';
      let errMsg = `שגיאה מהשרת: ${errMessage}`;
      
      if (errMessage.includes('unavailable') || errMessage.includes('not found')) {
        errMsg += `\n\nנראה שהמודל "${selectedModel}" אינו זמין כרגע.\nאנא פתח את כפתור ההגדרות (⚙️ למעלה), בחר מודל שפה אחר (כמו Gemini 1.5 Flash), ושמור.`;
      } else {
        errMsg += `\n\nודא שמפתח ה-API תקין (דרך כפתור ההגדרות למעלה).`;
      }

      addMessage(errMsg, 'bot');
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, selectedModel, history, isSimulator, user?.id, cloudLoaded, user?.user_metadata?.user_gender, user?.user_metadata?.mentor_gender, addMessage, addPriority]);

  const handleUserInput = useCallback((text: string) => {
    if (!text.trim()) return;
    addMessage(text, 'user');
    sendMessage(text, false);
  }, [addMessage, sendMessage]);

  const handleQuickReply = useCallback((text: string, tags: string[]) => {
    if (tags.length > 0) {
      setChatContextTags((prev) => [...new Set([...prev, ...tags])]);
    }
    handleUserInput(text);
  }, [handleUserInput]);

  const handleStressChange = useCallback((value: number) => {
    setStress(value);
    if (apiKey) {
      sendMessage(`עדכון מעירכת: מד הלחץ של המנהל השתנה כעת לרמה ${value} מתוך 3. הגב בהתאם בעיסוק קצר ומחזק.`, true);
    }
  }, [apiKey, sendMessage]);

  const togglePriority = useCallback((id: number) => {
    setPriorities((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const newDone = !p.done;
          // Sync to cloud
          if (p.cloudId && user?.id && cloudLoaded) {
            updatePriorityInCloud(p.cloudId, { completed: newDone });
          }
          return { ...p, done: newDone };
        }
        return p;
      });
      return updated;
    });
  }, [user?.id, cloudLoaded]);

  const deletePriority = useCallback((id: number) => {
    setPriorities((prev) => {
      const toDelete = prev.find((p) => p.id === id);
      // Delete from cloud
      if (toDelete?.cloudId && user?.id && cloudLoaded) {
        deletePriorityFromCloud(toDelete.cloudId);
      }
      return prev.filter((p) => p.id !== id);
    });
  }, [user?.id, cloudLoaded]);

  const saveSettings = useCallback((newApiKey: string, newModel: string) => {
    setApiKey(newApiKey);
    setSelectedModel(newModel);
    saveApiSettings(newApiKey, newModel);
    setShowSettings(false);

    if (newApiKey && history.length === 0) {
      startConversation();
    }
  }, [history.length, startConversation]);

  // Journal functions
  const getUniqueTags = useCallback((field: 'eventType' | 'solutionType') => {
    const allTags: string[] = [];
    journalEvents.forEach((ev) => {
      const value = ev[field];
      if (value) {
        value.split(',').forEach((tag) => {
          const trimmed = tag.trim();
          if (trimmed && trimmed !== 'כללי') allTags.push(trimmed);
        });
      }
    });
    return [...new Set(allTags)];
  }, [journalEvents]);

  const logCurrentEvent = useCallback(async () => {
    if (history.length <= 2) {
      alert('אין מספיק היסטוריית שיחה כדי לתעד אירוע.');
      return;
    }

    setLoadingMessage('מסכם ומקטלג את השיחה ליומן...');

    try {
      const existingEvents = getUniqueTags('eventType').length > 0 ? getUniqueTags('eventType') : DEFAULT_EVENT_TYPES;
      const existingSolutions = getUniqueTags('solutionType').length > 0 ? getUniqueTags('solutionType') : DEFAULT_SOLUTION_TYPES;

      const result = await summarizeConversation(apiKey, selectedModel, history, existingEvents, existingSolutions);

      const finalEventTags = result.eventType ? result.eventType.split(',').map((t) => t.trim()).filter(Boolean) : [];
      if (chatContextTags.length > 0) {
        finalEventTags.push(...chatContextTags);
      }
      const uniqueFinalEventTags = [...new Set(finalEventTags)].join(', ') || 'כללי';

      // Filter tasks that belong to this conversation (by messageId)
      const currentMessageIds = new Set(uiMessages.map(m => m.id));
      const tasksForThisEvent = priorities.filter(t => 
        t.messageId && currentMessageIds.has(t.messageId)
      );
      // Tasks without messageId or from other conversations stay in sidebar
      const remainingTasks = priorities.filter(t => 
        !t.messageId || !currentMessageIds.has(t.messageId)
      );

      const newEvent: JournalEvent = {
        id: Date.now(),
        date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
        summary: result.summary,
        eventType: uniqueFinalEventTags,
        solutionType: result.solutionType,
        tasks: tasksForThisEvent, // רק משימות שנוצרו בשיחה הזו
        snapshot: {
          history: [...history],
          uiMessages: [...uiMessages],
          priorities: tasksForThisEvent,
          stress,
        },
      };
      
      // Save to cloud
      if (user?.id && cloudLoaded) {
        const cloudId = await addJournalEventToCloud(user.id, newEvent);
        if (cloudId) {
          newEvent.cloudId = cloudId;
        }
      }

      // If there's a previous interim summary for this session, mark it as interim
      if (currentSessionSummaryId !== null) {
        setJournalEvents((prev) => prev.map(ev => 
          ev.id === currentSessionSummaryId ? { ...ev, isInterim: true } : ev
        ));
        
        // Also update in cloud if applicable
        if (user?.id && cloudLoaded) {
          const prevEvent = journalEvents.find(ev => ev.id === currentSessionSummaryId);
          if (prevEvent?.cloudId) {
            updateJournalEventInCloud(prevEvent.cloudId, { isInterim: true });
          }
        }
      }
      
      setJournalEvents((prev) => [newEvent, ...prev]);
      
      // Track this summary as the current session's summary
      setCurrentSessionSummaryId(newEvent.id);

      // DON'T clear the chat - let user continue the conversation
      // If they save again, the current summary will become "interim"
      addMessage('✅ השיחה נשמרה ליומן. אפשר להמשיך לשוחח ולשמור שוב מאוחר יותר (הסיכום הקודם יהפוך ל-"ביניים"). או להתחיל שיחה חדשה בלחיצה על כפתור +.', 'bot', false);
    } catch (error) {
      console.error('Error logging event:', error);
      addMessage('משהו השתבש בשמירת הנתונים. נסה שוב מאוחר יותר.', 'bot');
    } finally {
      setLoadingMessage('');
    }
  }, [apiKey, selectedModel, history, uiMessages, priorities, stress, chatContextTags, getUniqueTags, addMessage, user?.id, cloudLoaded, currentSessionSummaryId, journalEvents]);

  const addManualEvent = useCallback(async (summary: string, eventTag: string, solutionTag: string) => {
    let eTag = eventTag;
    let sTag = solutionTag;

    if (!eTag || !sTag) {
      setLoadingMessage('המערכת מנתחת ומקטלגת את האירוע שלך...');

      try {
        const existingEvents = getUniqueTags('eventType').length > 0 ? getUniqueTags('eventType') : DEFAULT_EVENT_TYPES;
        const existingSolutions = getUniqueTags('solutionType').length > 0 ? getUniqueTags('solutionType') : DEFAULT_SOLUTION_TYPES;
        const aiTags = await autoTagSummary(apiKey, selectedModel, summary, existingEvents, existingSolutions);
        eTag = eTag || aiTags.eventType;
        sTag = sTag || aiTags.solutionType;
      } catch {
        eTag = eTag || 'כללי';
        sTag = sTag || 'כללי';
      }

      setLoadingMessage('');
    }

    const newEvent: JournalEvent = {
      id: Date.now(),
      date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
      summary,
      eventType: eTag,
      solutionType: sTag,
      snapshot: null,
    };
    
    // Save to cloud
    if (user?.id && cloudLoaded) {
      const cloudId = await addJournalEventToCloud(user.id, newEvent);
      if (cloudId) {
        newEvent.cloudId = cloudId;
      }
    }

    setJournalEvents((prev) => [newEvent, ...prev]);
    setShowManualEventModal(false);
  }, [apiKey, selectedModel, getUniqueTags, user?.id, cloudLoaded]);

  const editEvent = useCallback((id: number, summary: string, eventType: string, solutionType: string) => {
    setJournalEvents((prev) =>
      prev.map((ev) => {
        if (ev.id === id) {
          // Sync to cloud
          if (ev.cloudId && user?.id && cloudLoaded) {
            updateJournalEventInCloud(ev.cloudId, { summary, eventType, solutionType });
          }
          return { ...ev, summary, eventType, solutionType };
        }
        return ev;
      })
    );
    setShowEditModal(false);
    setEditingEventId(null);
  }, [user?.id, cloudLoaded]);

  const deleteEvent = useCallback((id: number) => {
    if (confirm('האם אתה בטוח שברצונך למחוק אירוע זה מהיומן לצמיתות?')) {
      setJournalEvents((prev) => {
        const toDelete = prev.find((ev) => ev.id === id);
        // Delete from cloud
        if (toDelete?.cloudId && user?.id && cloudLoaded) {
          deleteJournalEventFromCloud(toDelete.cloudId);
        }
        return prev.filter((ev) => ev.id !== id);
      });
    }
  }, [user?.id, cloudLoaded]);

  // Toggle task completion in a journal event
  const toggleEventTask = useCallback((eventId: number, taskId: number) => {
    setJournalEvents((prev) => 
      prev.map((ev) => {
        if (ev.id === eventId && ev.tasks) {
          const updatedTasks = ev.tasks.map((task) => 
            task.id === taskId ? { ...task, done: !task.done } : task
          );
          // Sync to cloud
          if (ev.cloudId && user?.id && cloudLoaded) {
            updateJournalEventInCloud(ev.cloudId, { tasks: updatedTasks });
          }
          return { ...ev, tasks: updatedTasks };
        }
        return ev;
      })
    );
  }, [user?.id, cloudLoaded]);

  // Dismiss a suggested focus
  const dismissSuggestion = useCallback((focusId: string) => {
    setSuggestedFocuses((prev) => {
      const updated = prev.filter((id) => id !== focusId);
      saveSuggestedFocuses(updated);
      return updated;
    });
  }, []);

  // Save nudge state to cloud
  const saveNudgeState = useCallback(async (state: {
    muteMode: 'active' | 'muted_today' | 'muted_week' | 'disabled';
    mutedAt: number | null;
    lastNudgeDismissed: string | null;
    lastNudgeDismissedAt: number | null;
  }) => {
    // Update local state first
    setCloudNudgeState(state);
    
    // Then try to save to cloud (don't block on errors)
    if (user?.id && cloudLoaded) {
      try {
        await saveSettingsToCloud(user.id, {
          nudgeMuteMode: state.muteMode,
          nudgeMutedAt: state.mutedAt,
          lastNudgeDismissed: state.lastNudgeDismissed,
          lastNudgeDismissedAt: state.lastNudgeDismissedAt,
        });
      } catch (error) {
        console.error('Failed to save nudge state to cloud:', error);
        // Don't throw - local state is already updated
      }
    }
  }, [user?.id, cloudLoaded]);

  const resumeEvent = useCallback((id: number) => {
    const ev = journalEvents.find((e) => e.id === id);
    if (!ev || !ev.snapshot) {
      alert('לא ניתן לשחזר אירוע זה (חסר מידע היסטורי).');
      return;
    }

    if (uiMessages.length > 0) {
      if (!confirm('פתיחת אירוע ישן תמחק מהמסך את השיחה הנוכחית (אם לא שמרת אותה). האם להמשיך?')) {
        return;
      }
    }

    setHistory([...ev.snapshot.history]);
    setUiMessages([...ev.snapshot.uiMessages]);
    setPriorities([...ev.snapshot.priorities]);
    setStress(ev.snapshot.stress || 1);
    setChatContextTags([]);
    setShowJournal(false);

    addMessage('שחזרתי את ההקשר של האירוע. אנחנו בדיוק איפה שהפסקנו. מה נשתנה?', 'bot', false);
  }, [journalEvents, uiMessages, addMessage]);

  // Simulator functions
  const startSimulation = useCallback((moduleName: keyof typeof SIMULATION_MODULES) => {
    const module = SIMULATION_MODULES[moduleName];
    if (!module) return;

    setShowSimulator(false);

    if (!isSimulator) {
      realHistoryRef.current = [...history];
      realUiMessagesRef.current = [...uiMessages];
      setIsSimulator(true);
    }

    setHistory([]);
    setUiMessages([]);

    addMessage(`${module.friendlyStart} (מחכה למנטור שיכין את התרחיש...)`, 'user', false);
    sendMessage(module.prompt, true);
  }, [history, uiMessages, isSimulator, addMessage, sendMessage]);

  // Station learning function for "תחנות בדרך"
  const startStationLearning = useCallback((topicId: string, stationId: string, stationPrompt: string) => {
    if (!isSimulator) {
      realHistoryRef.current = [...history];
      realUiMessagesRef.current = [...uiMessages];
      setIsSimulator(true);
    }

    setHistory([]);
    setUiMessages([]);

    addMessage('מתחילים ללמוד... (מחכה לסוכן)', 'user', false);
    sendMessage(stationPrompt, true);
  }, [history, uiMessages, isSimulator, addMessage, sendMessage]);

  const exitSimulation = useCallback(() => {
    if (!isSimulator) return;

    setIsSimulator(false);
    setHistory([...realHistoryRef.current]);
    setUiMessages([...realUiMessagesRef.current]);

    addMessage('יצאנו ממצב הסימולציה. הכל חזר לקדמותו.', 'bot', false);
  }, [isSimulator, addMessage]);

  const summarizeAndSaveSimulation = useCallback(async () => {
    if (!isSimulator || history.length <= 2) {
      alert('אין מספיק תוכן בסימולציה כדי לסכם.');
      return;
    }

    setLoadingMessage('מסכם את התרגיל ושומר ליומן...');

    try {
      const result = await summarizeSimulation(apiKey, selectedModel, history);

      const newEvent: JournalEvent = {
        id: Date.now(),
        date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
        summary: result.summary,
        fullPlan: result.fullPlan,
        eventType: result.eventType,
        solutionType: result.solutionType,
        snapshot: null,
      };

      // Save to cloud
      if (user?.id && cloudLoaded) {
        const cloudId = await addJournalEventToCloud(user.id, newEvent);
        if (cloudId) {
          newEvent.cloudId = cloudId;
        }
      }

      setJournalEvents((prev) => [newEvent, ...prev]);

      exitSimulation();

      const displayPlan = formatMarkdown(result.fullPlan || result.summary);
      addMessage(`התרגיל תועד בהצלחה ביומן האירועים (תחת קטגוריית 'סימולציה').\n\n**הנה סיכום התוכנית המלאה שבנינו, שתוכל לשמור ולייישם ביומיו:**\n\n${displayPlan}`, 'bot', true, 'מלמד');
    } catch (error) {
      console.error(error);
      const errMessage = error instanceof Error ? error.message : 'שגיאה לא ידועה';
      alert('שגיאה בסיכום הסימולציה: ' + errMessage);
    } finally {
      setLoadingMessage('');
    }
  }, [isSimulator, history, apiKey, selectedModel, exitSimulation, addMessage, user?.id, cloudLoaded]);

  // Insights functions
  const generateInsights = useCallback(async () => {
    const realEvents = journalEvents.filter((ev) => !(ev.eventType && ev.eventType.includes('סימולציה')));

    if (realEvents.length < 3) {
      alert('יש לתעד לפחות 3 אירועי יום-יום ביומן כדי שהבינה המלאכותית תוכל לזהות דפוסים משמעותיים (סימולציות לא נספרות).');
      return;
    }

    setInsightsLoading(true);
    setInsightsReport('');

    try {
      const logbookData = realEvents
        .map((ev) => `תאריך: ${ev.date} | סוג אירוע: ${ev.eventType} | סוג פתרון: ${ev.solutionType} | סיכום: ${ev.summary}`)
        .join('\n\n');

      const report = await generateInsightsReport(apiKey, selectedModel, logbookData);
      setInsightsReport(report);
      
      // Save to insights history
      const newInsight: InsightReport = {
        id: Date.now(),
        date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
        content: report,
        eventsCount: realEvents.length,
      };
      
      // Save to cloud if authenticated
      if (user?.id && cloudLoaded) {
        const cloudId = await addInsightToCloud(user.id, newInsight);
        if (cloudId) {
          newInsight.cloudId = cloudId;
        }
      }
      
      setInsightReports(prev => {
        const updated = [newInsight, ...prev];
        saveInsights(updated);
        return updated;
      });
    } catch (error) {
      console.error(error);
      const errMessage = error instanceof Error ? error.message : 'שגיאה לא ידועה';
      alert('שגיאה בהפקת התוכנות: ' + errMessage);
    } finally {
      setInsightsLoading(false);
    }
  }, [apiKey, selectedModel, journalEvents, user?.id, cloudLoaded]);

  const discussInsights = useCallback(() => {
    if (!insightsReport) return;
    setShowInsights(false);
    const contextText = `הפקתי דוח תוכנות מיומן האירועים שלי, הנה מה שעלה בו:\n\n${insightsReport}\n\nאשמח להתייעץ איתך לגבי הדפוסים שזיהיתי ביומן שלי.`;
    addMessage('קראתי את דוח התוכנות החדשי שהכנת עבורי, ואני רוצה להתייעץ לגבי הדפוסים שזיהיתי (הדוח נשלח למנטור ברקע).', 'user');
    sendMessage(contextText, false);
  }, [insightsReport, addMessage, sendMessage]);

  // Add manual insight
  const addManualInsight = useCallback(async (content: string) => {
    const newInsight: InsightReport = {
      id: Date.now(),
      date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
      content: `## תובנה ידנית\n\n${content}`,
      eventsCount: 0, // Manual insight, not based on events
    };
    
    // Save to cloud
    if (user?.id && cloudLoaded) {
      const cloudId = await addInsightToCloud(user.id, newInsight);
      if (cloudId) {
        newInsight.cloudId = cloudId;
      }
    }
    
    setInsightReports(prev => {
      const updated = [newInsight, ...prev];
      saveInsights(updated);
      return updated;
    });
  }, [user?.id, cloudLoaded]);

  // Handle nudge engagement - mentor initiates based on patterns
  const handleNudgeEngage = useCallback((userMessage: string, mentorPrompt: string) => {
    addMessage(userMessage, 'user');
    sendMessage(mentorPrompt, false);
  }, [addMessage, sendMessage]);

  // Migration handlers
  const handleMigrate = useCallback(async () => {
    if (!user?.id || !pendingMigration) return;
    
    setSyncStatus('syncing');
    const success = await migrateToCloud(user.id, pendingMigration);
    
    if (success) {
      setCloudLoaded(true);
      setSyncStatus('synced');
      setShowMigrationModal(false);
      setPendingMigration(null);
    } else {
      setSyncStatus('error');
    }
  }, [user?.id, pendingMigration]);

  const handleStartFresh = useCallback(() => {
    // Clear local data and start fresh
    clearLocalDataAfterMigration();
    setShowMigrationModal(false);
    setPendingMigration(null);
    setCloudLoaded(true);
    setSyncStatus('synced');
    
    // Reset to welcome message
    setHistory([]);
    setUiMessages([{
      id: `msg-${Date.now()}-start`,
      text: CURRENT_WELCOME_MESSAGE,
      sender: 'bot',
      hat: null,
      timestamp: Date.now(),
    }]);
    setPriorities([]);
    setJournalEvents([]);
    setChatContextTags([]);
    setStress(1);
  }, []);

  // Retry sync after error
  const retrySync = useCallback(async () => {
    if (!user?.id) return;
    
    setSyncStatus('syncing');
    setLastSyncError(null);
    
    try {
      const cloudData = await loadFromCloud(user.id);
      
      if (cloudData) {
        setHistory(cloudData.geminiHistory);
        setUiMessages(cloudData.messages.length > 0 ? cloudData.messages : uiMessages);
        setPriorities(cloudData.priorities.length > 0 ? cloudData.priorities : priorities);
        setStress(cloudData.stressLevel);
        setStation(cloudData.currentStation);
        setJournalEvents(cloudData.journalEvents.length > 0 ? cloudData.journalEvents : journalEvents);
        setChatContextTags(cloudData.chatContextTags);
        setSelectedModel(cloudData.selectedModel);
        setSyncStatus('synced');
      } else {
        setSyncStatus('synced');
      }
      setCloudLoaded(true);
    } catch (error) {
      console.error('Retry sync failed:', error);
      setSyncStatus('error');
      setLastSyncError(error instanceof Error ? error.message : 'שגיאת סנכרון');
    }
  }, [user?.id, uiMessages, priorities, journalEvents]);

  return {
    // State
    uiMessages,
    priorities,
    stress,
    station,
    journalEvents,
    suggestedFocuses,
    cloudNudgeState,
    apiKey,
    selectedModel,
    isLoading,
    isSimulator,
    showSettings,
    showJournal,
    showInsights,
    showSimulator,
    showEditModal,
    showManualEventModal,
    editingEventId,
    loadingMessage,
    insightsReport,
    insightsLoading,
    insightReports,

    // Setters
    setShowSettings,
    setShowJournal,
    setShowInsights,
    setShowSimulator,
    setShowEditModal,
    setShowManualEventModal,
    setEditingEventId,

    // Actions
    handleUserInput,
    handleQuickReply,
    handleStressChange,
    updateMessage,
    togglePriority,
    deletePriority,
    addPriority,
    saveSettings,
    getUniqueTags,
    logCurrentEvent,
    addManualEvent,
    editEvent,
    deleteEvent,
    toggleEventTask,
    resumeEvent,
    startSimulation,
    startStationLearning,
    exitSimulation,
    summarizeAndSaveSimulation,
    generateInsights,
    addManualInsight,
    discussInsights,
    handleNudgeEngage,
    startConversation,
    dismissSuggestion,
    saveNudgeState,
    
    // Migration & Sync
    showMigrationModal,
    pendingMigration,
    syncStatus,
    lastSyncError,
    handleMigrate,
    handleStartFresh,
    retrySync,
    
    // Observations
    observations,
    showObservationModal,
    setShowObservationModal,
    addObservation: (obs: Omit<Observation, 'id' | 'cloudId'>) => {
      const newObs: Observation = { ...obs, id: Date.now() };
      setObservations(prev => [...prev, newObs]);
      // TODO: Add cloud sync for observations
    },
    deleteObservation: (id: number) => {
      setObservations(prev => prev.filter(o => o.id !== id));
    },
  };
}
