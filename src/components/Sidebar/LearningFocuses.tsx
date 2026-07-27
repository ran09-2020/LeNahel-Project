import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, BookOpen, Clock, X } from 'lucide-react';
import { LEARNING_FOCUSES } from '@/lib/constants';
import type { Station } from '@/lib/types';

interface LearningFocusesProps {
  currentStation: Station;
  suggestedFocuses?: string[]; // IDs of focuses suggested by mentor
  onDismissSuggestion?: (focusId: string) => void; // Callback to dismiss a suggestion
}

export function LearningFocuses({ currentStation, suggestedFocuses = [], onDismissSuggestion }: LearningFocusesProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Find active focus based on current station
  const activeFocusId = LEARNING_FOCUSES[currentStation.num - 1]?.id || 'stabilize';

  // Categorize focuses
  const categorizedFocuses = LEARNING_FOCUSES.map((focus) => ({
    ...focus,
    status: focus.id === activeFocusId ?
    'active' as const :
    suggestedFocuses.includes(focus.id) ?
    'suggested' as const :
    'available' as const
  }));

  const activeFocus = categorizedFocuses.find((f) => f.status === 'active');
  const suggestedList = categorizedFocuses.filter((f) => f.status === 'suggested');

  return (
    <div data-ev-id="ev_2896d43a5a" className="bg-white rounded-xl p-4 shadow-sm">
      {/* Header - clickable to toggle */}
      <button data-ev-id="ev_35e98da3dd"
      onClick={() => setIsExpanded(!isExpanded)}
      className="w-full flex items-center justify-between text-lg text-primary font-semibold mb-2 hover:opacity-80 transition-opacity">

        <span data-ev-id="ev_3db3a54703" className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          מוקדי הלמידה שלי
        </span>
        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>

      {/* Active focus - always visible */}
      {activeFocus &&
      <div data-ev-id="ev_9cd637a199" className="p-3 bg-primary/5 rounded-lg border border-primary/20">
          <div data-ev-id="ev_563b7b1b4a" className="flex items-center gap-2 mb-1">
            <span data-ev-id="ev_e6c0f6c705" className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary text-white text-xs rounded-full">
              <Sparkles className="w-3 h-3" />
              פעיל
            </span>
          </div>
          <div data-ev-id="ev_656a5e6181" className="text-sm font-bold text-primary">{activeFocus.name}</div>
          <div data-ev-id="ev_c82f9c29d4" className="text-xs text-text-light mt-1">{activeFocus.description}</div>
        </div>
      }

      {/* Suggested focuses */}
      {suggestedList.length > 0 &&
      <div data-ev-id="ev_ae993dff61" className="mt-2 space-y-2">
          {suggestedList.map((focus) =>
        <div data-ev-id="ev_1c609ca786" key={focus.id} className="p-2 bg-amber-50 rounded-lg border border-amber-200 relative group">
              {onDismissSuggestion &&
          <button data-ev-id="ev_68ba4644c2"
          onClick={() => onDismissSuggestion(focus.id)}
          className="absolute top-1 left-1 p-1 rounded-full hover:bg-amber-200 transition-colors opacity-60 hover:opacity-100"
          title="סגור הצעה זו">

                  <X className="w-3 h-3 text-amber-700" />
                </button>
          }
              <div data-ev-id="ev_5864270167" className="flex items-center gap-2 mb-1">
                <span data-ev-id="ev_45b2a60464" className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500 text-white text-xs rounded-full">
                  <Clock className="w-3 h-3" />
                  המנטור הציע
                </span>
              </div>
              <div data-ev-id="ev_45ff7bde74" className="text-sm font-medium text-amber-800">{focus.name}</div>
            </div>
        )}
        </div>
      }
      
      {/* Expanded view - all focuses */}
      {isExpanded &&
      <div data-ev-id="ev_313d8cf4df" className="mt-3 pt-3 border-t border-gray-100">
          <div data-ev-id="ev_963c0a532e" className="text-xs text-text-light mb-2">כל מוקדי הלמידה:</div>
          <div data-ev-id="ev_e67b482e0f" className="flex flex-col gap-2">
            {categorizedFocuses.map((focus) => {
            const isActive = focus.status === 'active';
            const isSuggested = focus.status === 'suggested';

            return (
              <div data-ev-id="ev_0f1f1e7f23"
              key={focus.id}
              className={`relative flex items-center gap-2 p-2 rounded-lg transition-all ${
              isActive ?
              'bg-primary/10 border border-primary/20' :
              isSuggested ?
              'bg-amber-50 border border-amber-200' :
              'bg-gray-50 hover:bg-gray-100'}`
              }>

                  {/* Status icon */}
                  <div data-ev-id="ev_7eb78c1ef6"
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                isActive ?
                'bg-primary text-white' :
                isSuggested ?
                'bg-amber-500 text-white' :
                'bg-gray-200 text-gray-500'}`
                }>

                    {isActive ?
                  <Sparkles className="w-3 h-3" /> :
                  isSuggested ?
                  <Clock className="w-3 h-3" /> :

                  <BookOpen className="w-3 h-3" />
                  }
                  </div>
                  
                  {/* Focus name */}
                  <span data-ev-id="ev_6c2ba00f94"
                className={`text-xs leading-tight ${
                isActive ?
                'text-primary font-bold' :
                isSuggested ?
                'text-amber-800 font-medium' :
                'text-gray-600'}`
                }>

                    {focus.name}
                  </span>
                </div>);

          })}
          </div>
          
          {/* Explanation */}
          <div data-ev-id="ev_ae73eabd9e" className="mt-3 p-2 bg-blue-50 rounded-lg">
            <p data-ev-id="ev_4bfd246cfc" className="text-xs text-blue-800">
              💡 מוקדי למידה הם לא לינאריים - אפשר לעבוד על כמה מוקדים במקביל.
            </p>
          </div>
        </div>
      }
    </div>);

}