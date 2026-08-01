import { useState } from 'react';
import { Eye, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import type { Observation } from '@/lib/types';

interface ObservationWidgetProps {
  observations: Observation[];
  onAddNew: () => void;
  onViewAll: () => void;
}

export function ObservationWidget({ observations, onAddNew, onViewAll }: ObservationWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // חישוב סטטיסטיקות
  const today = new Date().toLocaleDateString('he-IL');
  const todayCount = observations.filter((o) => o.date.startsWith(today)).length;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekCount = observations.filter((o) => {
    const obsDate = new Date(o.date.split(',')[0].split('.').reverse().join('-'));
    return obsDate >= weekAgo;
  }).length;

  // 3 תצפיות אחרונות
  const recentObs = observations.slice(-3).reverse();

  return (
    <div data-ev-id="ev_b0683308f5" className="py-4">
      {/* Header */}
      <div data-ev-id="ev_c6a8516548" className="flex items-center justify-between mb-3">
        <h3 data-ev-id="ev_b960b805f2" className="text-sm text-foreground font-bold flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          תצפיות
        </h3>
        <button data-ev-id="ev_358e994800"
        onClick={onAddNew}
        className="text-muted-foreground hover:text-primary hover:bg-muted p-1 rounded transition-colors"
        title="תצפית חדשה">

          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      {/* סטטיסטיקות */}
      <div data-ev-id="ev_06bd0289c4" className="flex gap-4 text-sm mb-3">
        <div data-ev-id="ev_1c8e65ad5d" className="flex items-center gap-1">
          <span data-ev-id="ev_68702ddea6" className="text-text-light">היום:</span>
          <span data-ev-id="ev_91c03bdc43" className="font-bold text-primary">{todayCount}</span>
        </div>
        <div data-ev-id="ev_979b7eecce" className="flex items-center gap-1">
          <span data-ev-id="ev_e963051923" className="text-text-light">השבוע:</span>
          <span data-ev-id="ev_52d3523d4e" className="font-bold text-primary">{weekCount}</span>
        </div>
      </div>
      
      {/* תצפיות אחרונות */}
      {recentObs.length > 0 ?
      <>
          <button data-ev-id="ev_87f6da0a6e"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-xs text-text-light hover:text-primary transition-colors mb-2">

            <span data-ev-id="ev_84b4c75673">תצפיות אחרונות</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {isExpanded &&
        <div data-ev-id="ev_f2c854cd49" className="flex flex-col gap-2 mb-3">
              {recentObs.map((obs) =>
          <div data-ev-id="ev_3c89b8bb23" key={obs.id} className="p-2 bg-gray-50 rounded-lg text-xs">
                  <div data-ev-id="ev_f43cef7e49" className="flex items-center justify-between mb-1">
                    <span data-ev-id="ev_57709ab10f" className="text-primary font-medium">{obs.context}</span>
                    <span data-ev-id="ev_6715396415" className="text-text-light">{obs.date.split(',')[0]}</span>
                  </div>
                  {obs.workedWell &&
            <div data-ev-id="ev_0515aa2f25" className="text-success truncate">✓ {obs.workedWell}</div>
            }
                  {obs.challenges &&
            <div data-ev-id="ev_483b3e721c" className="text-amber-600 truncate">⚠ {obs.challenges}</div>
            }
                </div>
          )}
            </div>
        }
        </> :

      <p data-ev-id="ev_6386582e92" className="text-text-light text-xs italic mb-3">
          טרם נרשמו תצפיות. לחץ/י על + כדי להוסיף.
        </p>
      }
      
      {/* כפתור צפייה בכל התצפיות */}
      {observations.length > 0 &&
      <button data-ev-id="ev_c3fd9bcd21"
      onClick={onViewAll}
      className="w-full p-2 bg-primary/10 text-primary border-none rounded-lg cursor-pointer font-medium text-sm hover:bg-primary/20 transition-colors flex items-center justify-center gap-1.5">

          <Eye className="w-4 h-4" />
          צפה בכל התצפיות ({observations.length})
        </button>
      }
    </div>);

}