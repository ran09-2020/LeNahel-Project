import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react';

export interface VoiceSettings {
  autoPlayResponses: boolean;
  speechRate: number;
  preferredVoice: string | null;
  isMuted: boolean;
}

export interface VoiceSettingsContextType {
  settings: VoiceSettings;
  updateSettings: (updates: Partial<VoiceSettings>) => void;
  toggleAutoPlay: () => void;
  toggleMute: () => void;
  setSpeechRate: (rate: number) => void;
}

const defaultSettings: VoiceSettings = {
  autoPlayResponses: false,
  speechRate: 1,
  preferredVoice: null,
  isMuted: false,
};

const STORAGE_KEY = 'mentor_voice_settings';

// eslint-disable-next-line react-refresh/only-export-components
export const VoiceSettingsContext = createContext<VoiceSettingsContextType | null>(null);

export function VoiceSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<VoiceSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultSettings, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to load voice settings:', e);
    }
    return defaultSettings;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save voice settings:', e);
    }
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<VoiceSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const toggleAutoPlay = useCallback(() => {
    setSettings(prev => ({ ...prev, autoPlayResponses: !prev.autoPlayResponses }));
  }, []);

  const toggleMute = useCallback(() => {
    setSettings(prev => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const setSpeechRate = useCallback((rate: number) => {
    setSettings(prev => ({ ...prev, speechRate: Math.max(0.5, Math.min(2, rate)) }));
  }, []);

  return (
    <VoiceSettingsContext.Provider value={{
      settings,
      updateSettings,
      toggleAutoPlay,
      toggleMute,
      setSpeechRate,
    }}>
      {children}
    </VoiceSettingsContext.Provider>
  );
}
