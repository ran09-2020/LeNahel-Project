import { useState, useCallback, useRef, useEffect } from 'react';

// TypeScript declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export type VoiceInputStatus = 'idle' | 'listening' | 'processing' | 'error';

interface UseVoiceInputOptions {
  onTranscript?: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  language?: string;
  continuous?: boolean;
}

export function useVoiceInput(options: UseVoiceInputOptions = {}) {
  const {
    onTranscript,
    onInterimTranscript,
    language = 'he-IL',
    continuous = false,
  } = options;

  const [status, setStatus] = useState<VoiceInputStatus>('idle');
  const [isSupported, setIsSupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef('');

  // Check browser support
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognitionAPI);
  }, []);

  // Initialize recognition
  const initRecognition = useCallback(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return null;

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onstart = () => {
      setStatus('listening');
      setErrorMessage(null);
      finalTranscriptRef.current = '';
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimText = '';
      let finalText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        
        if (result.isFinal) {
          finalText += text;
        } else {
          interimText += text;
        }
      }

      if (finalText) {
        finalTranscriptRef.current += finalText;
        setTranscript(finalTranscriptRef.current);
        onTranscript?.(finalTranscriptRef.current);
      }

      if (interimText) {
        setInterimTranscript(interimText);
        onInterimTranscript?.(interimText);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setStatus('error');
      
      switch (event.error) {
        case 'no-speech':
          setErrorMessage('לא זוהה דיבור. נסה שוב.');
          break;
        case 'audio-capture':
          setErrorMessage('לא נמצא מיקרופון. בדוק את החיבור.');
          break;
        case 'not-allowed':
          setErrorMessage('גישה למיקרופון נדחתה. אנא אשר גישה בהגדרות הדפדפן.');
          break;
        case 'network':
          setErrorMessage('שגיאת רשת. בדוק את החיבור לאינטרנט.');
          break;
        default:
          setErrorMessage('שגיאה בזיהוי הקול. נסה שוב.');
      }
    };

    recognition.onend = () => {
      setStatus('idle');
      setInterimTranscript('');
      
      // If we have a final transcript, make sure it's sent
      if (finalTranscriptRef.current && onTranscript) {
        onTranscript(finalTranscriptRef.current);
      }
    };

    return recognition;
  }, [language, continuous, onTranscript, onInterimTranscript]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setErrorMessage('הדפדפן לא תומך בזיהוי קולי');
      return;
    }

    // Stop any existing recognition
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = initRecognition();
    if (recognition) {
      recognitionRef.current = recognition;
      setTranscript('');
      setInterimTranscript('');
      finalTranscriptRef.current = '';
      
      try {
        recognition.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setErrorMessage('שגיאה בהפעלת המיקרופון');
      }
    }
  }, [isSupported, initRecognition]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (status === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  }, [status, startListening, stopListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    finalTranscriptRef.current = '';
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return {
    status,
    isSupported,
    isListening: status === 'listening',
    transcript,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
  };
}
