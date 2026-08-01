import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import { Mic, MicOff, Square } from 'lucide-react';
import { useVoiceInput } from '@/hooks/useVoiceInput';

interface ChatInputProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSubmit, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Voice input
  const {
    isSupported: voiceSupported,
    isListening,
    interimTranscript,
    errorMessage: voiceError,
    toggleListening,
    resetTranscript
  } = useVoiceInput({
    onTranscript: (transcript) => {
      setText((prev) => {
        const newText = prev ? `${prev} ${transcript}` : transcript;
        return newText;
      });
      resetTranscript();
    }
  });

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const newHeight = Math.min(textarea.scrollHeight, 150); // Max ~5 lines
      textarea.style.height = `${newHeight}px`;
    }
  }, [text]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSubmit(text.trim());
    setText('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter to submit, Shift+Enter for new line
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (text.trim() && !disabled) {
        onSubmit(text.trim());
        setText('');
      }
    }
  };

  const placeholder = isListening ?
  interimTranscript || '🎤 מאזין...' :
  'הקלד/י הודעה...';

  return (
    <footer data-ev-id="ev_35da08e662" className="px-5 py-3 bg-white border-t border-black/5 max-md:px-3 max-md:py-2">
      <form data-ev-id="ev_34109c4e38" onSubmit={handleSubmit} className="flex gap-2 items-end">
        <textarea data-ev-id="ev_e9379ed8ea"
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        disabled={disabled || isListening}
        rows={1}
        className={`flex-grow px-5 py-3 border rounded-2xl text-base outline-none transition-all resize-none leading-relaxed shadow-sm ${
        isListening ?
        'border-red-400 bg-red-50/50' :
        'bg-gray-50 border-gray-200 focus:bg-white focus:border-primary/50 focus:shadow-md'} disabled:opacity-50`
        } />


        {/* Voice Input Button */}
        {voiceSupported &&
        <button data-ev-id="ev_c650a37e95"
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={`w-11 h-11 rounded-full cursor-pointer text-lg flex items-center justify-center transition-all shrink-0 ${
        isListening ?
        'bg-red-500 text-white animate-pulse hover:bg-red-600' :
        'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-primary'} disabled:opacity-50 disabled:cursor-not-allowed`
        }
        title={isListening ? 'לחץ לסיום הקלטה' : 'לחץ להקלטה קולית'}>

            {isListening ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        }

        {/* Send Button */}
        <button data-ev-id="ev_cf5d00da62"
        type="submit"
        disabled={disabled || !text.trim() || isListening}
        className="bg-primary text-white border-none w-11 h-11 rounded-full cursor-pointer text-lg flex items-center justify-center transition-colors hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed shrink-0">

          <i data-ev-id="ev_70c5e84760" className="fa-solid fa-paper-plane" />
        </button>
      </form>
      
      {/* Helper text */}
      <p data-ev-id="ev_a081910d16" className="text-xs text-gray-400 mt-1.5 text-center max-md:text-[10px]">
        {voiceError ?
        <span data-ev-id="ev_12d94726a7" className="text-red-500">{voiceError}</span> :
        isListening ?
        <span data-ev-id="ev_9735ea9677" className="text-red-500">🔴 מקליט... לחץ על הריבוע לסיום</span> :

        <>
            Enter לשליחה · Shift+Enter לשורה חדשה
            {voiceSupported && ' · 🎤 להקלטה'}
          </>
        }
      </p>
    </footer>);

}