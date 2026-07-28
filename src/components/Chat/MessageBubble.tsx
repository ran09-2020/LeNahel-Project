import { useState, useCallback } from 'react';
import { MapPin, Volume2, Pause, Pencil, Check, X } from 'lucide-react';
import type { Message } from '@/lib/types';
import { LEARNING_FOCUSES } from '@/lib/constants';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { VoiceMessage } from './VoiceMessage';

interface MessageBubbleProps {
  message: Message;
  onUpdate?: (messageId: string, newText: string) => void;
}

// המרת ID של מוקד לשם בעברית
function getFocusDisplayName(focusId: string): string {
  const focus = LEARNING_FOCUSES.find((f) => f.id === focusId || f.name === focusId);
  return focus?.name ?? focusId;
}

// Extract plain text from HTML
function stripHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

const hatStyles = {
  'מאמן': {
    bg: 'bg-coach-bg',
    border: 'border-coach-border',
    badge: 'bg-coach',
    label: '🎯 מאמן'
  },
  'יועץ': {
    bg: 'bg-consultant-bg',
    border: 'border-consultant-border',
    badge: 'bg-consultant',
    label: '💡 יועץ'
  },
  'מלמד': {
    bg: 'bg-teacher-bg',
    border: 'border-teacher-border',
    badge: 'bg-teacher',
    label: '📚 מלמד'
  }
};

export function MessageBubble({ message, onUpdate }: MessageBubbleProps) {
  const isBot = message.sender === 'bot';
  // Default to יועץ hat if bot message has no hat specified
  const effectiveHat = isBot ? message.hat || 'יועץ' : message.hat;
  const hatStyle = effectiveHat && hatStyles[effectiveHat];

  const { isSupported, isSpeaking, speak, stop } = useTextToSpeech();
  const [hasSpoken, setHasSpoken] = useState(false);

  // Edit state for user messages
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);

  const handleSpeak = useCallback(() => {
    if (isSpeaking) {
      stop();
    } else {
      const plainText = stripHtml(message.text);
      speak(plainText);
      setHasSpoken(true);
    }
  }, [isSpeaking, message.text, speak, stop]);

  const handleEditSave = useCallback(() => {
    if (editText.trim() && onUpdate) {
      onUpdate(message.id, editText.trim());
    }
    setIsEditing(false);
  }, [editText, message.id, onUpdate]);

  const handleEditCancel = useCallback(() => {
    setEditText(message.text);
    setIsEditing(false);
  }, [message.text]);

  const baseClasses = `max-w-[80%] px-5 py-3 rounded-2xl leading-relaxed text-base relative animate-[fadeIn_0.3s_ease] max-md:max-w-[95%] max-md:text-sm`;

  if (isBot) {
    return (
      <div data-ev-id="ev_3eb092f3ca"
      className={`${baseClasses} self-start rounded-tr-sm ${
      hatStyle ?
      `${hatStyle.bg} ${hatStyle.border} border` :
      'bg-bot-msg text-text-main'}`
      }>

        {hatStyle &&
        <div data-ev-id="ev_40eace9b03"
        className={`absolute -top-2.5 right-5 text-xs px-2.5 py-0.5 rounded-xl font-bold shadow-sm z-10 text-white flex items-center gap-1 ${hatStyle.badge}`}>

            {hatStyle.label}
            {message.focus &&
          <>
                <span data-ev-id="ev_c080246c44" className="opacity-60 mx-0.5">·</span>
                <span data-ev-id="ev_384ccc79a5" className="font-normal opacity-90">📚 {getFocusDisplayName(message.focus)}</span>
              </>
          }
            {message.organize && <MapPin className="w-3 h-3 text-red-400" />}
          </div>
        }
        
        {/* Content - Voice or Text */}
        {message.isVoiceMessage && message.audioUrl ?
        <VoiceMessage
          audioUrl={message.audioUrl}
          duration={message.audioDuration || 0}
          transcript={stripHtml(message.text)} /> :


        <div data-ev-id="ev_7f7beee6de" dangerouslySetInnerHTML={{ __html: message.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
        }
        
        {/* TTS Button - only for text messages */}
        {isSupported && !message.isVoiceMessage &&
        <button data-ev-id="ev_a6fbcb7654"
        onClick={handleSpeak}
        className={`absolute bottom-2 left-2 p-1.5 rounded-full transition-all ${
        isSpeaking ?
        'bg-primary text-white' :
        'bg-white/80 text-gray-500 hover:text-primary hover:bg-white'}`
        }
        title={isSpeaking ? 'עצור השמעה' : 'השמע הודעה'}>

            {isSpeaking ?
          <Pause className="w-4 h-4" /> :

          <Volume2 className="w-4 h-4" />
          }
          </button>
        }
      </div>);

  }

  // User message - can be voice or text
  const canEdit = !isBot && !message.isVoiceMessage && onUpdate;

  return (
    <div data-ev-id="ev_5508851479" className={`${baseClasses} self-end bg-user-msg text-user-msg-text rounded-tl-sm group`}>
      {message.isVoiceMessage && message.audioUrl ?
      <VoiceMessage
        audioUrl={message.audioUrl}
        duration={message.audioDuration || 0}
        transcript={message.text}
        isUser /> :

      isEditing ?
      // Edit mode
      <div data-ev-id="ev_41673a2656" className="flex flex-col gap-2 min-w-[200px]">
          <textarea data-ev-id="ev_5616eb8b53"
        value={editText}
        onChange={(e) => setEditText(e.target.value)}
        className="w-full p-2 rounded-lg bg-white/90 text-gray-800 text-sm resize-none border border-primary/30 focus:outline-none focus:border-primary"
        rows={3}
        autoFocus
        dir="rtl" />

          <div data-ev-id="ev_209c5712d1" className="flex gap-2 justify-end">
            <button data-ev-id="ev_c3dbffebb6"
          onClick={handleEditCancel}
          className="p-1.5 rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 transition-colors"
          title="ביטול">

              <X className="w-4 h-4" />
            </button>
            <button data-ev-id="ev_c1c4f91609"
          onClick={handleEditSave}
          className="p-1.5 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
          title="שמור">

              <Check className="w-4 h-4" />
            </button>
          </div>
        </div> :

      // Normal display mode
      <>
          {message.text}
          {canEdit &&
        <button data-ev-id="ev_03ae450afc"
        onClick={() => setIsEditing(true)}
        className="absolute bottom-1 left-1 p-1 rounded-full bg-black/10 text-gray-500 hover:text-primary hover:bg-white/80 transition-all max-md:opacity-100 opacity-0 group-hover:opacity-100"
        title="ערוך הודעה">

              <Pencil className="w-3 h-3" />
            </button>
        }
        </>
      }
    </div>);

}