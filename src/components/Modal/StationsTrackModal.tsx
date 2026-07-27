import { useState } from 'react';
import { Modal } from './Modal';
import { STATIONS_TRACK, SIMULATION_MODULES } from '@/lib/constants';
import { useGenderedText } from '@/hooks/useGenderedText';
import type { StationTopic } from '@/lib/constants';
import { ChevronDown, ChevronUp, Play, BookOpen, ArrowRight } from 'lucide-react';

interface StationsTrackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartStation: (topicId: string, stationId: string) => void;
  isStationTopicEnabled?: (topicId: string) => boolean;
}

export function StationsTrackModal({ isOpen, onClose, onStartStation, isStationTopicEnabled = () => true }: StationsTrackModalProps) {
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const topics = Object.values(STATIONS_TRACK).filter(topic => isStationTopicEnabled(topic.id));
  const { g } = useGenderedText();

  const toggleTopic = (topicId: string) => {
    setExpandedTopic(expandedTopic === topicId ? null : topicId);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="550px">
      <div data-ev-id="ev_stations_modal" className="text-right max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div data-ev-id="ev_e82f4e45c5" className="mb-5 pb-2.5 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 data-ev-id="ev_f722e8f204" className="text-xl font-bold m-0" style={{ color: '#f97316' }}>
            <i data-ev-id="ev_f0e31676b2" className="fa-solid fa-route ml-2" style={{ color: '#f97316' }} />
            תחנות בדרך
          </h2>
          <p data-ev-id="ev_07a81c2bd5" className="text-sm text-muted-foreground mt-1">
            מסלול למידה למנהלים בכניסה לתפקיד
          </p>
        </div>

        {/* Info box */}
        <div data-ev-id="ev_c52734fc25" className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p data-ev-id="ev_e855f67500" className="text-sm text-orange-800 m-0">
            <BookOpen className="w-4 h-4 inline ml-1" />
            <strong data-ev-id="ev_c6fc6a0bc8">איך זה עובד?</strong> בכל תחנה הסוכן {g('ילמד אותך', 'ילמד אותך')} את הנושא, ייתן דוגמאות, {g('ואתה יכול לשאול שאלות או לדייק', 'ואת יכולה לשאול שאלות או לדייק')} לפי בית הספר {g('שלך', 'שלך')}.
          </p>
        </div>

        {/* Topics accordion */}
        <div data-ev-id="ev_85961de5f0" className="flex flex-col gap-3">
          {topics.map((topic) =>
          <TopicSection
            key={topic.id}
            topic={topic}
            isExpanded={expandedTopic === topic.id}
            onToggle={() => toggleTopic(topic.id)}
            onStartStation={(stationId) => onStartStation(topic.id, stationId)} />

          )}
        </div>

        {/* Footer note */}
        <div data-ev-id="ev_1174d4e807" className="mt-5 pt-3 border-t border-gray-200">
          <p data-ev-id="ev_ccf81c9113" className="text-xs text-muted-foreground text-center">
            <i data-ev-id="ev_90c60a155b" className="fa-solid fa-info-circle ml-1" />
            אין חובה ללמוד את התחנות בסדר מסוים. {g('בחר', 'בחרי')} את מה {g('שרלוונטי לך', 'שרלוונטי לך')} עכשיו.
          </p>
        </div>
      </div>
    </Modal>);

}

interface TopicSectionProps {
  topic: StationTopic;
  isExpanded: boolean;
  onToggle: () => void;
  onStartStation: (stationId: string) => void;
}

function TopicSection({ topic, isExpanded, onToggle, onStartStation }: TopicSectionProps) {
  return (
    <div data-ev-id="ev_6636246d97" className="border border-orange-200 rounded-lg overflow-hidden">
      {/* Topic header */}
      <button data-ev-id="ev_a93d29caaa"
      onClick={onToggle}
      className="w-full p-4 bg-orange-50 text-right cursor-pointer transition-colors hover:bg-orange-100 flex justify-between items-center">

        <div data-ev-id="ev_a9fc05acd1" className="flex items-center gap-3">
          <div data-ev-id="ev_6e4d911ab9"
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: '#fed7aa' }}>

            <i data-ev-id="ev_6b11d812da" className={`fa-solid ${topic.icon}`} style={{ color: topic.iconColor }} />
          </div>
          <div data-ev-id="ev_748679aa4d">
            <strong data-ev-id="ev_266af1a497" className="text-base" style={{ color: '#c2410c' }}>{topic.name}</strong>
            <p data-ev-id="ev_893c221625" className="text-xs text-muted-foreground m-0">{topic.stations.length} תחנות</p>
          </div>
        </div>
        {isExpanded ?
        <ChevronUp className="w-5 h-5 text-orange-600" /> :

        <ChevronDown className="w-5 h-5 text-orange-600" />
        }
      </button>

      {/* Stations list */}
      {isExpanded &&
      <div data-ev-id="ev_47b87683da" className="p-3 flex flex-col gap-2 bg-white">
          <p data-ev-id="ev_431d1dfd71" className="text-sm text-muted-foreground mb-2">{topic.description}</p>
          {topic.stations.map((station, index) =>
        <div data-ev-id="ev_18c142b9de"
        key={station.id}
        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">

              <span data-ev-id="ev_15324a42dc"
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
          style={{ backgroundColor: '#fdba74', color: '#7c2d12' }}>

                {index + 1}
              </span>
              <div data-ev-id="ev_8c64aa0157" className="flex-1">
                <strong data-ev-id="ev_98a6a24f34" className="text-sm text-text">{station.name}</strong>
                <p data-ev-id="ev_f218c1b049" className="text-xs text-muted-foreground m-0">{station.description}</p>
                {station.tools.length > 0 &&
            <div data-ev-id="ev_799c8fda38" className="flex gap-1 mt-1">
                    {station.tools.map((toolKey) => {
                const tool = SIMULATION_MODULES[toolKey as keyof typeof SIMULATION_MODULES];
                return tool ?
                <span data-ev-id="ev_4a7cc0ba44"
                key={toolKey}
                className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">

                          {tool.name}
                        </span> :
                null;
              })}
                  </div>
            }
              </div>
              <button data-ev-id="ev_256050a8ef"
          onClick={() => onStartStation(station.id)}
          className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium rounded transition-colors flex items-center gap-1">

                <Play className="w-3 h-3" />
                התחל
              </button>
            </div>
        )}
        </div>
      }
    </div>);

}