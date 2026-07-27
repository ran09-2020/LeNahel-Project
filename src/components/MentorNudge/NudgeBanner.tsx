import { useState } from 'react';
import type { Nudge } from '@/lib/nudgeRules';

interface NudgeBannerProps {
  nudge: Nudge;
  onEngage: () => void;
  onDismiss: () => void;
  onMuteToday: () => void;
  onMuteWeek: () => void;
}

export function NudgeBanner({ nudge, onEngage, onDismiss, onMuteToday, onMuteWeek }: NudgeBannerProps) {
  const [showMuteMenu, setShowMuteMenu] = useState(false);

  return (
    <div data-ev-id="ev_79e5af27d8"
    className="relative overflow-visible bg-gradient-to-l from-white/95 to-white/85 backdrop-blur-sm border-b border-black/10 px-4 py-3 animate-slide-down flex-shrink-0 z-20 max-md:px-3 max-md:py-2"
    style={{ borderRight: `4px solid ${nudge.color}` }}>

      {/* Background decoration */}
      <div data-ev-id="ev_964f7db994"
      className="absolute inset-0 opacity-10"
      style={{ background: `linear-gradient(135deg, ${nudge.color}30 0%, transparent 50%)` }} />


      <div data-ev-id="ev_b77e0e0aba" className="relative max-w-3xl mx-auto">
        {/* Main content - stacks on mobile */}
        <div data-ev-id="ev_0131deb1fa" className="flex items-center gap-3 max-md:flex-col max-md:items-stretch max-md:gap-2">
          
          {/* Top row: Icon + Text */}
          <div data-ev-id="ev_4e79920309" className="flex items-center gap-3 flex-1 min-w-0">
            {/* Icon */}
            <div data-ev-id="ev_cfee9509d9"
            className="w-10 h-10 max-md:w-8 max-md:h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm"
            style={{ backgroundColor: `${nudge.color}20` }}>

              <i data-ev-id="ev_f14b810089"
              className={`fa-solid ${nudge.icon} text-lg max-md:text-base`}
              style={{ color: nudge.color }} />

            </div>
            
            {/* Content */}
            <div data-ev-id="ev_7726533e78" className="flex-1 min-w-0">
              <h4 data-ev-id="ev_bd9a1bbfec" className="text-sm font-bold text-gray-800 leading-tight">
                {nudge.title}
              </h4>
              <p data-ev-id="ev_0f0bde088e" className="text-xs text-gray-600 leading-tight mt-0.5">
                {nudge.message}
              </p>
            </div>
          </div>
          
          {/* Actions row */}
          <div data-ev-id="ev_a359cec8c5" className="flex items-center gap-2 flex-shrink-0 max-md:justify-end max-md:pt-1 max-md:border-t max-md:border-gray-100">
            <button data-ev-id="ev_eb81833182"
            onClick={onEngage}
            className="px-3 py-1.5 text-xs font-bold text-white rounded-lg shadow-sm hover:shadow-md transition-all"
            style={{ backgroundColor: nudge.color }}>

              {nudge.actionLabel}
            </button>
            
            {/* Mute dropdown */}
            <div data-ev-id="ev_d8d9f89902" className="relative">
              <button data-ev-id="ev_2f8f230a32"
              onClick={() => setShowMuteMenu(!showMuteMenu)}
              className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
              title="השתק הכוונה">

                <i data-ev-id="ev_df8871c15f" className="fa-solid fa-bell-slash text-sm" />
              </button>
              
              {showMuteMenu &&
              <div data-ev-id="ev_b560246ad0" className="absolute left-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[120px] z-50">
                  <button data-ev-id="ev_3bfdb20cbb"
                onClick={() => {onMuteToday();setShowMuteMenu(false);}}
                className="w-full px-3 py-1.5 text-right text-xs hover:bg-gray-50 transition-colors flex items-center gap-2">

                    <i data-ev-id="ev_e20109c412" className="fa-solid fa-clock text-gray-400" />
                    השתק להיום
                  </button>
                  <button data-ev-id="ev_6530c5deb7"
                onClick={() => {onMuteWeek();setShowMuteMenu(false);}}
                className="w-full px-3 py-1.5 text-right text-xs hover:bg-gray-50 transition-colors flex items-center gap-2">

                    <i data-ev-id="ev_8b4acfc120" className="fa-solid fa-calendar-week text-gray-400" />
                    השתק לשבוע
                  </button>
                </div>
              }
            </div>
            
            <button data-ev-id="ev_f17de7ffea"
            onClick={onDismiss}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
            title="לא עכשיו">

              <i data-ev-id="ev_086818ee45" className="fa-solid fa-xmark text-sm" />
            </button>
          </div>
        </div>
      </div>
    </div>);

}