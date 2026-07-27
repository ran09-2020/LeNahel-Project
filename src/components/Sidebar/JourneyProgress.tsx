import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Station } from '@/lib/types';
import { STATIONS } from '@/lib/constants';

interface JourneyProgressProps {
  currentStation: Station;
}

export function JourneyProgress({ currentStation }: JourneyProgressProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div data-ev-id="ev_d26544aa6e" className="bg-white rounded-xl p-4 shadow-sm">
      {/* Header - clickable to toggle */}
      <button data-ev-id="ev_571551cf87"
      onClick={() => setIsExpanded(!isExpanded)}
      className="w-full flex items-center justify-between text-lg text-primary font-semibold mb-2 hover:opacity-80 transition-opacity">

        <span data-ev-id="ev_ebb5280903" className="flex items-center gap-2">
          <i data-ev-id="ev_fa6e877c69" className="fa-solid fa-route" />
          המסע שלי
        </span>
        {isExpanded ?
        <ChevronUp className="w-5 h-5" /> :

        <ChevronDown className="w-5 h-5" />
        }
      </button>

      {/* Current station - always visible */}
      <div data-ev-id="ev_9233f393a0" className="p-2 bg-primary/5 rounded-lg border border-primary/10 flex items-center gap-2">
        <div data-ev-id="ev_1d585ebb27" className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
          {currentStation.num}
        </div>
        <div data-ev-id="ev_a7188633af" className="flex-1">
          <div data-ev-id="ev_eaf7da2e5f" className="text-xs text-text-light">תחנה {currentStation.num} מתוך 5</div>
          <div data-ev-id="ev_f2e0bd896d" className="text-sm font-bold text-primary">{currentStation.name}</div>
        </div>
      </div>
      
      {/* Expanded view - all stations */}
      {isExpanded &&
      <div data-ev-id="ev_79a5e77177" className="mt-3 pt-3 border-t border-gray-100">
          <div data-ev-id="ev_f344a3e209" className="relative">
            {/* Progress line */}
            <div data-ev-id="ev_5badafab2d" className="absolute right-[11px] top-2 bottom-2 w-0.5 bg-gray-200" />
            
            {/* Stations */}
            <div data-ev-id="ev_5e52eddff7" className="flex flex-col gap-1.5">
              {STATIONS.map((station) => {
              const isActive = station.num === currentStation.num;
              const isPast = station.num < currentStation.num;

              return (
                <div data-ev-id="ev_6b73dc68a3"
                key={station.num}
                className={`relative flex items-center gap-2 pr-1 transition-all ${
                isActive ? 'scale-[1.02]' : ''}`
                }>

                    {/* Station dot */}
                    <div data-ev-id="ev_022cfbb225"
                  className={`relative z-10 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                  isActive ?
                  'bg-primary text-white shadow-md ring-2 ring-primary/30' :
                  isPast ?
                  'bg-success text-white' :
                  'bg-gray-200 text-gray-500'}`
                  }>

                      {isPast ?
                    <i data-ev-id="ev_0420441e8e" className="fa-solid fa-check text-[8px]" /> :

                    station.num
                    }
                    </div>
                    
                    {/* Station name */}
                    <span data-ev-id="ev_33c88687b6"
                  className={`text-xs leading-tight transition-all ${
                  isActive ?
                  'text-primary font-bold' :
                  isPast ?
                  'text-success' :
                  'text-gray-400'}`
                  }>

                      {station.name}
                    </span>
                  </div>);

            })}
            </div>
          </div>
        </div>
      }
    </div>);

}