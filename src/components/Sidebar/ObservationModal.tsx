import { useState } from 'react';
import { X, Eye, Plus, Search } from 'lucide-react';
import type { Observation, ObservationContext } from '@/lib/types';

const CONTEXT_OPTIONS: ObservationContext[] = ['שיעור', 'הפסקה', 'ישיבת צוות', 'שיחה', 'אחר'];

interface ObservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  observations: Observation[];
  onAdd: (observation: Omit<Observation, 'id' | 'cloudId'>) => void;
  onDelete: (id: number) => void;
}

export function ObservationModal({ isOpen, onClose, observations, onAdd, onDelete }: ObservationModalProps) {
  const [mode, setMode] = useState<'list' | 'add'>('list');
  const [filter, setFilter] = useState<ObservationContext | 'all'>('all');

  // טופס הוספה
  const [context, setContext] = useState<ObservationContext>('שיעור');
  const [workedWell, setWorkedWell] = useState('');
  const [challenges, setChallenges] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const resetForm = () => {
    setContext('שיעור');
    setWorkedWell('');
    setChallenges('');
    setNotes('');
  };

  const handleAdd = () => {
    if (!workedWell.trim() && !challenges.trim()) return;

    const now = new Date();
    const date = now.toLocaleDateString('he-IL') + ', ' + now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

    onAdd({
      date,
      context,
      workedWell: workedWell.trim(),
      challenges: challenges.trim(),
      notes: notes.trim() || undefined
    });

    resetForm();
    setMode('list');
  };

  const filteredObs = filter === 'all' ?
  observations :
  observations.filter((o) => o.context === filter);

  // חיפוש דפוסים חוזרים
  const findPatterns = () => {
    const words: Record<string, number> = {};
    observations.forEach((obs) => {
      const text = `${obs.workedWell} ${obs.challenges} ${obs.notes || ''}`;
      text.split(/\s+/).forEach((word) => {
        if (word.length > 3) {
          words[word] = (words[word] || 0) + 1;
        }
      });
    });
    return Object.entries(words).
    filter(([, count]) => count >= 2).
    sort((a, b) => b[1] - a[1]).
    slice(0, 5);
  };

  const patterns = observations.length >= 3 ? findPatterns() : [];

  return (
    <div data-ev-id="ev_53ddc6539c" className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
      <div data-ev-id="ev_af2c477f5a" className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div data-ev-id="ev_3bdbfd67e6" className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 data-ev-id="ev_0228f8cc28" className="text-xl font-bold text-primary flex items-center gap-2">
            <Eye className="w-6 h-6" />
            {mode === 'add' ? 'תצפית חדשה' : 'התצפיות שלי'}
          </h2>
          <button data-ev-id="ev_23f85b8c37"
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors">

            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div data-ev-id="ev_2276c10ade" className="flex-1 overflow-y-auto p-4">
          {mode === 'add' ? (
          /* טופס הוספה */
          <div data-ev-id="ev_65c99ea5b0" className="flex flex-col gap-4">
              {/* הקשר */}
              <div data-ev-id="ev_1d82586cd6">
                <label data-ev-id="ev_0c1ec7f375" className="block text-sm font-medium text-gray-700 mb-1">📍 הקשר</label>
                <div data-ev-id="ev_dc72999253" className="flex flex-wrap gap-2">
                  {CONTEXT_OPTIONS.map((opt) =>
                <button data-ev-id="ev_146bdc44c9"
                key={opt}
                onClick={() => setContext(opt)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                context === opt ?
                'bg-primary text-white' :
                'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
                }>

                      {opt}
                    </button>
                )}
                </div>
              </div>
              
              {/* מה עבד */}
              <div data-ev-id="ev_ab63b4b3a2">
                <label data-ev-id="ev_a487f13e63" className="block text-sm font-medium text-gray-700 mb-1">✅ מה עבד טוב?</label>
                <textarea data-ev-id="ev_f676eada83"
              value={workedWell}
              onChange={(e) => setWorkedWell(e.target.value)}
              placeholder="נקודות קצרות, בלי שיפוט..."
              className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
              rows={2} />

              </div>
              
              {/* אתגרים */}
              <div data-ev-id="ev_0dee7dd37e">
                <label data-ev-id="ev_147a53e244" className="block text-sm font-medium text-gray-700 mb-1">⚠️ אתגרים</label>
                <textarea data-ev-id="ev_c3c5ab4cf9"
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="נקודות קצרות, בלי פרשנות..."
              className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
              rows={2} />

              </div>
              
              {/* הערות */}
              <div data-ev-id="ev_ed6cdc4021">
                <label data-ev-id="ev_2465d8d397" className="block text-sm font-medium text-gray-700 mb-1">📝 הערות (אופציונלי)</label>
                <textarea data-ev-id="ev_efb8acf94d"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="הערות נוספות..."
              className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
              rows={2} />

              </div>
              
              {/* טיפ */}
              <div data-ev-id="ev_3aaae4edc7" className="p-3 bg-blue-50 rounded-lg text-xs text-blue-800">
                <strong data-ev-id="ev_f043b4c726">טיפ:</strong> בשלב זה, המטרה היא איסוף נתונים גולמיים. הימנע מניתוח יתר - הניתוח יגיע אחר כך.
              </div>
            </div>) : (

          /* רשימת תצפיות */
          <div data-ev-id="ev_0819f653ad" className="flex flex-col gap-4">
              {/* סינון */}
              <div data-ev-id="ev_19e7ed4648" className="flex flex-wrap gap-2">
                <button data-ev-id="ev_1ca3a97ec3"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
              filter === 'all' ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'}`
              }>

                  הכל ({observations.length})
                </button>
                {CONTEXT_OPTIONS.map((opt) => {
                const count = observations.filter((o) => o.context === opt).length;
                if (count === 0) return null;
                return (
                  <button data-ev-id="ev_c2f048fa36"
                  key={opt}
                  onClick={() => setFilter(opt)}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${
                  filter === opt ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'}`
                  }>

                      {opt} ({count})
                    </button>);

              })}
              </div>
              
              {/* דפוסים חוזרים */}
              {patterns.length > 0 &&
            <div data-ev-id="ev_d5614d585f" className="p-3 bg-amber-50 rounded-lg">
                  <div data-ev-id="ev_1af406f83e" className="flex items-center gap-1 text-sm font-medium text-amber-800 mb-2">
                    <Search className="w-4 h-4" />
                    דפוסים חוזרים
                  </div>
                  <div data-ev-id="ev_c915400132" className="flex flex-wrap gap-1">
                    {patterns.map(([word, count]) =>
                <span data-ev-id="ev_c307f477f7" key={word} className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-xs">
                        {word} ({count})
                      </span>
                )}
                  </div>
                </div>
            }
              
              {/* רשימה */}
              {filteredObs.length === 0 ?
            <p data-ev-id="ev_d86641531d" className="text-center text-text-light py-8">
                  אין תצפיות להצגה
                </p> :

            <div data-ev-id="ev_b461ca524f" className="flex flex-col gap-3">
                  {filteredObs.slice().reverse().map((obs) =>
              <div data-ev-id="ev_87bcec9a69" key={obs.id} className="p-3 bg-gray-50 rounded-lg group relative">
                      <button data-ev-id="ev_54f563b446"
                onClick={() => onDelete(obs.id)}
                className="absolute top-2 left-2 p-1 rounded hover:bg-red-100 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                title="מחק תצפית">

                        <X className="w-4 h-4" />
                      </button>
                      
                      <div data-ev-id="ev_97b63844de" className="flex items-center justify-between mb-2">
                        <span data-ev-id="ev_628522039e" className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs font-medium">
                          {obs.context}
                        </span>
                        <span data-ev-id="ev_53d152ab55" className="text-xs text-text-light">{obs.date}</span>
                      </div>
                      
                      {obs.workedWell &&
                <div data-ev-id="ev_cb4cc914df" className="text-sm mb-1">
                          <span data-ev-id="ev_b05a684db7" className="text-success">✓</span> {obs.workedWell}
                        </div>
                }
                      {obs.challenges &&
                <div data-ev-id="ev_a736bdfd82" className="text-sm mb-1">
                          <span data-ev-id="ev_ccdfc78e16" className="text-amber-600">⚠</span> {obs.challenges}
                        </div>
                }
                      {obs.notes &&
                <div data-ev-id="ev_91b4b80bb8" className="text-xs text-text-light mt-2 pt-2 border-t border-gray-200">
                          📝 {obs.notes}
                        </div>
                }
                    </div>
              )}
                </div>
            }
            </div>)
          }
        </div>
        
        {/* Footer */}
        <div data-ev-id="ev_93899b2514" className="p-4 border-t border-gray-100 flex gap-2">
          {mode === 'add' ?
          <>
              <button data-ev-id="ev_adbe8a291e"
            onClick={() => {resetForm();setMode('list');}}
            className="flex-1 p-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors">

                ביטול
              </button>
              <button data-ev-id="ev_4adda2f497"
            onClick={handleAdd}
            disabled={!workedWell.trim() && !challenges.trim()}
            className="flex-1 p-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">

                שמור תצפית
              </button>
            </> :

          <button data-ev-id="ev_2f7c041364"
          onClick={() => setMode('add')}
          className="flex-1 p-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">

              <Plus className="w-5 h-5" />
              תצפית חדשה
            </button>
          }
        </div>
      </div>
    </div>);

}