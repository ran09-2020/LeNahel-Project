import { useState } from 'react';
import { MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import { STATIONS_TRACK } from '@/lib/constants';
import { useGenderedText } from '@/hooks/useGenderedText';

interface StationsTrackProps {
  onOpenModal: () => void;
}

export function StationsTrack({ onOpenModal }: StationsTrackProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { g } = useGenderedText();

  const topics = Object.values(STATIONS_TRACK);
  const totalStations = topics.reduce((sum, topic) => sum + topic.stations.length, 0);

  return (
    <div data-ev-id="ev_stations_track" className="bg-white rounded-xl p-4 shadow-sm border-2 border-orange-200">
      {/* Header - clickable to toggle */}
      <button data-ev-id="ev_682dc37f71"
      onClick={() => setIsExpanded(!isExpanded)}
      className="w-full flex items-center justify-between text-lg font-semibold mb-2 hover:opacity-80 transition-opacity"
      style={{ color: '#f97316' }}>

        <span data-ev-id="ev_d54c6d29aa" className="flex items-center gap-2">
          <i data-ev-id="ev_3c763c4aa3" className="fa-solid fa-route" style={{ color: '#f97316' }} />
          תחנות בדרך
        </span>
        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>

      {/* Summary - always visible */}
      <p data-ev-id="ev_18ac8df9ed" className="text-sm text-muted-foreground mb-3">
        מסלול למידה למנהלים בכניסה לתפקיד
      </p>

      {/* Quick stats */}
      <div data-ev-id="ev_ad44090001" className="flex gap-2 mb-3">
        <span data-ev-id="ev_31705d13a1" className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
          <MapPin className="w-3 h-3" />
          {topics.length} נושאים
        </span>
        <span data-ev-id="ev_ebbe974bd9" className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
          {totalStations} תחנות
        </span>
      </div>

      {/* Expanded view - topic list */}
      {isExpanded &&
      <div data-ev-id="ev_b0bb0ba94d" className="flex flex-col gap-2 mb-3 pt-2 border-t border-orange-100">
          {topics.map((topic) =>
        <div data-ev-id="ev_8562a70f7a" key={topic.id} className="flex items-center gap-2 text-sm">
              <i data-ev-id="ev_31dd19e286" className={`fa-solid ${topic.icon}`} style={{ color: topic.iconColor, width: '16px' }} />
              <span data-ev-id="ev_b9df2a9446" className="text-text">{topic.name}</span>
              <span data-ev-id="ev_20c9286147" className="text-xs text-muted-foreground">({topic.stations.length} תחנות)</span>
            </div>
        )}
        </div>
      }

      {/* CTA Button */}
      <button data-ev-id="ev_4575741e46"
      onClick={onOpenModal}
      className="w-full py-2 px-4 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors">

        <i data-ev-id="ev_3fc5176e8e" className="fa-solid fa-play ml-2" />
        {g('התחל ללמוד', 'התחילי ללמוד')}
      </button>

      {/* Note */}
      <p data-ev-id="ev_f7fd31a8f0" className="text-xs text-muted-foreground mt-2 text-center">
        * אין חובה ללמוד בסדר מסוים
      </p>
    </div>);

}