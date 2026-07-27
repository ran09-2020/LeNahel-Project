import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';

interface VoiceMessageProps {
  audioUrl: string;
  duration: number;
  transcript?: string;
  isUser?: boolean;
}

export function VoiceMessage({ audioUrl, duration, transcript, isUser = false }: VoiceMessageProps) {
  const [showTranscript, setShowTranscript] = useState(false);

  return (
    <div data-ev-id="ev_073bc8591f" className="flex flex-col gap-2 min-w-[200px] max-w-[280px]">
      {/* Audio Player */}
      <AudioPlayer
        src={audioUrl}
        duration={duration}
        compact />

      
      {/* Transcript Toggle */}
      {transcript &&
      <>
          <button data-ev-id="ev_7bb82fabaa"
        onClick={() => setShowTranscript(!showTranscript)}
        className={`flex items-center gap-1 text-xs transition-colors ${
        isUser ?
        'text-white/70 hover:text-white' :
        'text-gray-500 hover:text-gray-700'}`
        }>

            <FileText className="w-3 h-3" />
            <span data-ev-id="ev_a7f4659d93">{showTranscript ? 'הסתר תמלול' : 'הצג תמלול'}</span>
            {showTranscript ?
          <ChevronUp className="w-3 h-3" /> :

          <ChevronDown className="w-3 h-3" />
          }
          </button>
          
          {showTranscript &&
        <div data-ev-id="ev_60d3a888ab" className={`text-sm p-2 rounded-lg ${
        isUser ?
        'bg-white/10 text-white/90' :
        'bg-black/5 text-gray-700'}`
        }>
              {transcript}
            </div>
        }
        </>
      }
    </div>);

}