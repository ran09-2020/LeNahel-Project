import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';

interface VoiceSettingsPanelProps {
  compact?: boolean;
}

export function VoiceSettingsPanel({ compact = false }: VoiceSettingsPanelProps) {
  const { settings, toggleAutoPlay, toggleMute, setSpeechRate } = useVoiceSettings();

  if (compact) {
    return (
      <div data-ev-id="ev_5e69e8f7c9" className="flex items-center gap-2">
        <button data-ev-id="ev_55f36e822c"
        onClick={toggleMute}
        className={`p-2 rounded-lg transition-colors ${
        settings.isMuted ?
        'bg-red-100 text-red-600' :
        'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
        }
        title={settings.isMuted ? 'בטל השתקה' : 'השתק קול'}>

          {settings.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        
        <button data-ev-id="ev_09d01bea16"
        onClick={toggleAutoPlay}
        className={`p-2 rounded-lg transition-colors ${
        settings.autoPlayResponses ?
        'bg-primary/20 text-primary' :
        'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
        }
        title={settings.autoPlayResponses ? 'כבה השמעה אוטומטית' : 'הפעל השמעה אוטומטית'}>

          {settings.autoPlayResponses ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
      </div>);

  }

  return (
    <div data-ev-id="ev_49faf09cc0" className="p-4 bg-white rounded-xl shadow-sm">
      <h3 data-ev-id="ev_6fef84f5a3" className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
        <Volume2 className="w-5 h-5" />
        הגדרות קול
      </h3>
      
      <div data-ev-id="ev_a502313c48" className="flex flex-col gap-4">
        {/* Auto-play toggle */}
        <label data-ev-id="ev_bf3741c169" className="flex items-center justify-between cursor-pointer">
          <span data-ev-id="ev_e186458e0f" className="text-sm">השמע תשובות אוטומטית</span>
          <button data-ev-id="ev_59887835e5"
          onClick={toggleAutoPlay}
          className={`relative w-12 h-6 rounded-full transition-colors ${
          settings.autoPlayResponses ? 'bg-primary' : 'bg-gray-300'}`
          }>

            <span data-ev-id="ev_3e3c10e7c4"
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
            settings.autoPlayResponses ? 'right-1' : 'left-1'}`
            } />

          </button>
        </label>

        {/* Mute toggle */}
        <label data-ev-id="ev_552b0e76f0" className="flex items-center justify-between cursor-pointer">
          <span data-ev-id="ev_8065d450a7" className="text-sm">השתק קול</span>
          <button data-ev-id="ev_267b3ad025"
          onClick={toggleMute}
          className={`relative w-12 h-6 rounded-full transition-colors ${
          settings.isMuted ? 'bg-red-500' : 'bg-gray-300'}`
          }>

            <span data-ev-id="ev_57aec5d0a0"
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
            settings.isMuted ? 'right-1' : 'left-1'}`
            } />

          </button>
        </label>

        {/* Speech rate slider */}
        <div data-ev-id="ev_998071e33b">
          <div data-ev-id="ev_29c0f2da45" className="flex justify-between text-sm mb-2">
            <span data-ev-id="ev_8ac79b0f19">מהירות דיבור</span>
            <span data-ev-id="ev_2bd08a27cb" className="text-primary font-medium">{settings.speechRate.toFixed(1)}x</span>
          </div>
          <input data-ev-id="ev_b90648cf83"
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={settings.speechRate}
          onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary" />

          <div data-ev-id="ev_a37cc837e6" className="flex justify-between text-xs text-gray-400 mt-1">
            <span data-ev-id="ev_698010028d">איטי</span>
            <span data-ev-id="ev_6a59321de6">מהיר</span>
          </div>
        </div>
      </div>
    </div>);

}