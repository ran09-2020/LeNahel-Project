import { useState, useCallback, useRef, useEffect } from 'react';

export type TTSStatus = 'idle' | 'speaking' | 'paused';

interface UseTextToSpeechOptions {
  language?: string;
  rate?: number; // 0.1 to 10, default 1
  pitch?: number; // 0 to 2, default 1
  voiceName?: string; // Preferred voice name
  autoPlay?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

export function useTextToSpeech(options: UseTextToSpeechOptions = {}) {
  const {
    language = 'he-IL',
    rate = 1,
    pitch = 1,
    voiceName,
    autoPlay = false,
    onStart,
    onEnd,
    onError,
  } = options;

  const [status, setStatus] = useState<TTSStatus>('idle');
  const [isSupported, setIsSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pendingTextRef = useRef<string | null>(null);
  const shouldSpeakPendingRef = useRef(false);

  // Check browser support and load voices
  useEffect(() => {
    const supported = 'speechSynthesis' in window;
    setIsSupported(supported);

    if (!supported) return;

    const loadVoices = () => {
      const voices = speechSynthesis.getVoices();
      setAvailableVoices(voices);

      // Find Hebrew voices
      const hebrewVoices = voices.filter(v => 
        v.lang.startsWith('he') || v.lang.includes('IL')
      );

      // Find preferred voice or use first Hebrew voice
      let voice = hebrewVoices.find(v => 
        voiceName && v.name.toLowerCase().includes(voiceName.toLowerCase())
      );
      
      if (!voice && hebrewVoices.length > 0) {
        voice = hebrewVoices[0];
      }

      // Fallback to any voice if no Hebrew found
      if (!voice && voices.length > 0) {
        voice = voices.find(v => v.lang.startsWith('he')) || voices[0];
      }

      setSelectedVoice(voice || null);

      // Mark that we should speak pending text (will be handled by speakText)
      if (pendingTextRef.current && voice) {
        shouldSpeakPendingRef.current = true;
      }
    };

    // Load voices (may be async in some browsers)
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      speechSynthesis.onvoiceschanged = null;
    };
  }, [voiceName]);

  const speakText = useCallback((text: string) => {
    if (!isSupported) {
      onError?.('הדפדפן לא תומך בהקראה קולית');
      return;
    }

    // If voices not loaded yet, queue the text
    if (!selectedVoice) {
      pendingTextRef.current = text;
      return;
    }
    
    // Handle pending text from voice loading
    if (shouldSpeakPendingRef.current && pendingTextRef.current) {
      text = pendingTextRef.current;
      pendingTextRef.current = null;
      shouldSpeakPendingRef.current = false;
    }

    // Cancel any existing speech
    speechSynthesis.cancel();

    // Clean text for better speech
    const cleanText = text
      .replace(/\*\*/g, '') // Remove markdown bold
      .replace(/\*/g, '') // Remove markdown italic
      .replace(/#{1,6}\s/g, '') // Remove markdown headers
      .replace(/\[ADD_PRIORITY:[^\]]*\]/g, '') // Remove priority tags
      .replace(/\[FOCUS:[^\]]*\]/g, '') // Remove focus tags
      .replace(/\[STRESS:\d+\]/g, '') // Remove stress tags
      .replace(/•/g, ',') // Replace bullets with pauses
      .replace(/\n{2,}/g, '. ') // Replace multiple newlines with pause
      .replace(/\n/g, ', ') // Replace single newlines with short pause
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = selectedVoice;
    utterance.lang = language;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => {
      setStatus('speaking');
      onStart?.();
    };

    utterance.onend = () => {
      setStatus('idle');
      onEnd?.();
    };

    utterance.onerror = (event) => {
      setStatus('idle');
      if (event.error !== 'interrupted') {
        onError?.('שגיאה בהשמעת הטקסט');
      }
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  }, [isSupported, selectedVoice, language, rate, pitch, onStart, onEnd, onError]);

  const pause = useCallback(() => {
    if (status === 'speaking') {
      speechSynthesis.pause();
      setStatus('paused');
    }
  }, [status]);

  const resume = useCallback(() => {
    if (status === 'paused') {
      speechSynthesis.resume();
      setStatus('speaking');
    }
  }, [status]);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setStatus('idle');
  }, []);

  const toggle = useCallback(() => {
    if (status === 'speaking') {
      pause();
    } else if (status === 'paused') {
      resume();
    }
  }, [status, pause, resume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      speechSynthesis.cancel();
    };
  }, []);

  return {
    status,
    isSupported,
    isSpeaking: status === 'speaking',
    isPaused: status === 'paused',
    availableVoices,
    selectedVoice,
    setSelectedVoice,
    speak: speakText,
    pause,
    resume,
    stop,
    toggle,
  };
}

// Global TTS controller for the app
let globalTTSEnabled = true;

export function setGlobalTTSEnabled(enabled: boolean) {
  globalTTSEnabled = enabled;
  if (!enabled) {
    speechSynthesis.cancel();
  }
}

export function isGlobalTTSEnabled() {
  return globalTTSEnabled;
}
