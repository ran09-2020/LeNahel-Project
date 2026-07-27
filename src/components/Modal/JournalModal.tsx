import { useState, useMemo } from 'react';
import { Modal } from './Modal';
import { formatMarkdown } from '@/lib/tagParser';
import type { JournalEvent, InsightReport } from '@/lib/types';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: JournalEvent[];
  insightReports: InsightReport[];
  getUniqueTags: (field: 'eventType' | 'solutionType') => string[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onResume: (id: number) => void;
  onOpenManualEvent: () => void;
  onDiscussInsight: (content: string) => void;
  onToggleEventTask?: (eventId: number, taskId: number) => void;
  // New props for insights
  onGenerateInsights?: () => void;
  onAddManualInsight?: (content: string) => void;
  insightsLoading?: boolean;
}

export function JournalModal({
  isOpen,
  onClose,
  events,
  insightReports,
  getUniqueTags,
  onEdit,
  onDelete,
  onResume,
  onOpenManualEvent,
  onDiscussInsight,
  onToggleEventTask,
  onGenerateInsights,
  onAddManualInsight,
  insightsLoading = false
}: JournalModalProps) {
  const [currentTab, setCurrentTab] = useState<'real' | 'simulations' | 'insights'>('real');
  const [eventFilter, setEventFilter] = useState('all');
  const [solutionFilter, setSolutionFilter] = useState('all');
  const [showManualInsightForm, setShowManualInsightForm] = useState(false);
  const [manualInsightText, setManualInsightText] = useState('');

  const uniqueEventTypes = useMemo(() => getUniqueTags('eventType'), [getUniqueTags]);
  const uniqueSolutionTypes = useMemo(() => getUniqueTags('solutionType'), [getUniqueTags]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const isSimulation = ev.eventType?.includes('סימולציה');
      if (currentTab === 'real' && isSimulation) return false;
      if (currentTab === 'simulations' && !isSimulation) return false;

      const eventTags = ev.eventType?.split(',').map((t) => t.trim()).filter(Boolean) || [];
      const solutionTags = ev.solutionType?.split(',').map((t) => t.trim()).filter(Boolean) || [];

      const matchEvent = eventFilter === 'all' || eventTags.includes(eventFilter);
      const matchSolution = solutionFilter === 'all' || solutionTags.includes(solutionFilter);

      return matchEvent && matchSolution;
    });
  }, [events, currentTab, eventFilter, solutionFilter]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="600px">
      <div data-ev-id="ev_b9ff258e6d" className="text-right max-h-[80vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div data-ev-id="ev_bc7fbffa71" className="flex justify-between items-center mb-5 pb-2.5 border-b border-gray-200">
          <h2 data-ev-id="ev_98732610d8" className="text-primary text-xl font-bold m-0">
            <i data-ev-id="ev_65e51289a1" className="fa-solid fa-book" style={{ color: 'var(--color-primary)' }} /> יומן אירועים
          </h2>
        </div>

        {/* Tabs */}
        <div data-ev-id="ev_84ffd8b278" className="flex border-b-2 border-border mb-4">
          <button data-ev-id="ev_1057bf0be8"
          onClick={() => setCurrentTab('real')}
          className={`flex-1 p-2.5 bg-transparent border-none font-bold cursor-pointer text-sm transition-all ${
          currentTab === 'real' ?
          'opacity-100 border-b-3 border-primary text-primary' :
          'opacity-50 text-primary'}`
          }>
            <i data-ev-id="ev_9ebb72067c" className="fa-solid fa-calendar-check" /> אירועים
          </button>
          <button data-ev-id="ev_b88dcc9f2e"
          onClick={() => setCurrentTab('insights')}
          className={`flex-1 p-2.5 bg-transparent border-none font-bold cursor-pointer text-sm transition-all ${
          currentTab === 'insights' ?
          'opacity-100 border-b-3 border-[#10b981] text-[#10b981]' :
          'opacity-50 text-[#10b981]'}`
          }>
            <i data-ev-id="ev_e49e70cd8a" className="fa-solid fa-lightbulb" /> תובנות
          </button>
          <button data-ev-id="ev_26c70ac5b7"
          onClick={() => setCurrentTab('simulations')}
          className={`flex-1 p-2.5 bg-transparent border-none font-bold cursor-pointer text-sm transition-all ${
          currentTab === 'simulations' ?
          'opacity-100 border-b-3 border-[#8b5cf6] text-[#8b5cf6]' :
          'opacity-50 text-[#8b5cf6]'}`
          }>
            <i data-ev-id="ev_fffc641282" className="fa-solid fa-flask" /> סימולציות
          </button>
        </div>

        {/* Events Content */}
        {currentTab !== 'insights' &&
        <>
            {/* Filters */}
            <div data-ev-id="ev_9a1470b930" className="flex gap-2.5 mb-4 max-md:flex-col">
              <select data-ev-id="ev_60a65da1c7"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="flex-1 p-3 rounded-lg border border-gray-300 text-base max-md:w-full">
                <option data-ev-id="ev_2d3896373d" value="all">כל סוגי האירועים</option>
                {uniqueEventTypes.map((type) =>
              <option data-ev-id="ev_03b88713a7" key={type} value={type}>{type}</option>
              )}
              </select>
              <select data-ev-id="ev_b2aae487f5"
            value={solutionFilter}
            onChange={(e) => setSolutionFilter(e.target.value)}
            className="flex-1 p-3 rounded-lg border border-gray-300 text-base max-md:w-full">
                <option data-ev-id="ev_2aab97f150" value="all">כל סוגי הפתרונות</option>
                {uniqueSolutionTypes.map((type) =>
              <option data-ev-id="ev_ad057bf3ac" key={type} value={type}>{type}</option>
              )}
              </select>
            </div>

            {/* Add Manual Event Button */}
            <button data-ev-id="ev_5452041b55"
          onClick={() => {
            onClose();
            onOpenManualEvent();
          }}
          className="w-full p-4 mb-5 bg-muted text-primary border-2 border-dashed border-border rounded-lg cursor-pointer font-bold text-base transition-colors hover:bg-gray-100 flex justify-center items-center gap-2.5 active:scale-[0.98]">
              <i data-ev-id="ev_3e043bbbbb" className="fa-solid fa-plus" /> הוסף אירוע ידני ליומן
            </button>

            {/* Events List */}
            <div data-ev-id="ev_ed7813077d" className="flex flex-col gap-4 pb-4">
              {filteredEvents.length === 0 ?
            <p data-ev-id="ev_edfff27d85" className="text-center text-text-light my-5">
                  {events.length === 0 ?
              'היומן ריק. תעד שיחות כדי לשמור כאן אירועים.' :
              'לא נמצאו אירועים התואמים לסינון בלשונית זו.'}
                </p> :
            filteredEvents.map((ev) =>
            <JournalCard
              key={ev.id}
              event={ev}
              onEdit={() => {
                onClose();
                onEdit(ev.id);
              }}
              onDelete={() => onDelete(ev.id)}
              onResume={() => {
                onClose();
                onResume(ev.id);
              }}
              onToggleTask={onToggleEventTask} />
            )
            }
            </div>
          </>
        }

        {/* Insights Content */}
        {currentTab === 'insights' &&
        <div data-ev-id="ev_964e4b52cb" className="flex flex-col gap-4 pb-4">
            {/* Action Buttons */}
            <div data-ev-id="ev_0c5909f1c2" className="flex flex-col gap-2">
              {onGenerateInsights &&
            <button data-ev-id="ev_272c384158"
            onClick={onGenerateInsights}
            disabled={insightsLoading}
            className="w-full p-3 bg-gradient-to-br from-success to-[#059669] text-white border-none rounded-lg cursor-pointer font-bold text-base transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">

                  <i data-ev-id="ev_07f2f988f3" className="fa-solid fa-wand-magic-sparkles" />
                  {insightsLoading ? 'מנתח...' : 'נתח דפוסים בעזרת בינה מלאכותית'}
                </button>
            }
              
              {onAddManualInsight && !showManualInsightForm &&
            <button data-ev-id="ev_6528d1eeab"
            onClick={() => setShowManualInsightForm(true)}
            className="w-full p-3 bg-muted text-primary border-2 border-dashed border-border rounded-lg cursor-pointer font-bold text-base transition-colors hover:bg-gray-100 flex items-center justify-center gap-2">

                  <i data-ev-id="ev_8634968ce7" className="fa-solid fa-plus" /> הוסף תובנה ידנית
                </button>
            }
            </div>

            {/* Manual Insight Form */}
            {showManualInsightForm && onAddManualInsight &&
          <div data-ev-id="ev_36c68880e7" className="p-4 bg-white border border-border rounded-lg">
                <textarea data-ev-id="ev_b5b301be48"
            value={manualInsightText}
            onChange={(e) => setManualInsightText(e.target.value)}
            placeholder="כתוב את התובנה שלך כאן..."
            className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 text-right"
            autoFocus />

                <div data-ev-id="ev_c2d3257855" className="flex gap-2 mt-3 justify-end">
                  <button data-ev-id="ev_2873e6a810"
              onClick={() => {
                setShowManualInsightForm(false);
                setManualInsightText('');
              }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">

                    ביטול
                  </button>
                  <button data-ev-id="ev_c2ee82d67f"
              onClick={() => {
                if (manualInsightText.trim()) {
                  onAddManualInsight(manualInsightText.trim());
                  setManualInsightText('');
                  setShowManualInsightForm(false);
                }
              }}
              disabled={!manualInsightText.trim()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">

                    שמור תובנה
                  </button>
                </div>
              </div>
          }

            {/* Loading */}
            {insightsLoading &&
          <div data-ev-id="ev_36cc5581c6" className="text-center py-5">
                <i data-ev-id="ev_962c8238f9" className="fa-solid fa-spinner fa-spin text-3xl text-primary mb-2" />
                <p data-ev-id="ev_40646fc45c" className="text-text-light">מנתח את הדפוסים ביומן...</p>
              </div>
          }

            {/* Insights List */}
            {!insightsLoading && insightReports.length === 0 && !showManualInsightForm &&
          <p data-ev-id="ev_b0b0fb6ea3" className="text-center text-text-light my-5">
                עדיין אין תובנות. לחץ על "נתח דפוסים" או הוסף תובנה ידנית.
              </p>
          }
            
            {!insightsLoading && insightReports.map((insight) =>
          <InsightCard
            key={insight.id}
            insight={insight}
            onDiscuss={() => {
              onClose();
              onDiscussInsight(insight.content);
            }} />
          )}
          </div>
        }
      </div>
    </Modal>);



}

interface JournalCardProps {
  event: JournalEvent;
  onEdit: () => void;
  onDelete: () => void;
  onResume: () => void;
  onToggleTask?: (eventId: number, taskId: number) => void;
}

function JournalCard({ event, onEdit, onDelete, onResume, onToggleTask }: JournalCardProps) {
  const isSimulation = event.eventType?.includes('סימולציה');
  const eventTags = event.eventType?.split(',').map((t) => t.trim()).filter(Boolean) || [];
  const solutionTags = event.solutionType?.split(',').map((t) => t.trim()).filter(Boolean) || [];
  const tasks = event.tasks || [];

  return (
    <div data-ev-id="ev_dc3e0bb2a5"
    className={`p-4 rounded-xl shadow-sm transition-all active:scale-[0.99] ${
    isSimulation ?
    'bg-[#faf5ff] border border-[#d8b4fe]' :
    'bg-white border border-border'}`
    }>

      <div data-ev-id="ev_3573778f02" className={`text-sm font-bold mb-2 flex items-center gap-2 ${isSimulation ? 'text-[#9333ea]' : 'text-text-light'}`}>
        <span data-ev-id="ev_92d7398ca2"><i data-ev-id="ev_3d778f8d0a" className="fa-regular fa-clock" /> {event.date}</span>
        {event.isInterim &&
        <span data-ev-id="ev_0dd650a0a0" className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
            ביניים
          </span>
        }
      </div>

      <div data-ev-id="ev_574e992d35" className="text-base text-text-main mb-3 leading-relaxed">{event.summary}</div>

      {event.fullPlan &&
      <details data-ev-id="ev_9659b95834" className="mt-4 p-2.5 border border-border rounded-md bg-muted">
          <summary data-ev-id="ev_baebf42fe5" className="font-bold text-primary cursor-pointer py-1">
            <i data-ev-id="ev_47197ae053" className="fa-solid fa-list-check" /> הצג תוכנית מפורטת
          </summary>
          <div data-ev-id="ev_3145a4f9a3"
        className="mt-2.5 pt-2.5 border-t border-border text-sm leading-relaxed text-right"
        dangerouslySetInnerHTML={{ __html: formatMarkdown(event.fullPlan) }} />

        </details>
      }

      {/* Tags */}
      <div data-ev-id="ev_b8e938fc7e" className="mt-2.5 flex gap-1.5 flex-wrap">
        {eventTags.map((tag) =>
        <span data-ev-id="ev_efba8b6564"
        key={tag}
        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
        tag === 'סימולציה' ? 'bg-[#f3e8ff] text-[#7e22ce]' : 'bg-[#e0f2fe] text-[#0369a1]'}`
        }>

            {tag}
          </span>
        )}
        {solutionTags.map((tag) =>
        <span data-ev-id="ev_5f71d5869f" key={tag} className="text-xs px-2.5 py-1 rounded-full font-semibold bg-[#dcfce7] text-[#15803d]">
            {tag}
          </span>
        )}
      </div>

      {/* Tasks - מעקבי ביצוע */}
      {tasks.length > 0 &&
      <div data-ev-id="ev_81a4866191" className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div data-ev-id="ev_352a81f559" className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-1">
            <i data-ev-id="ev_12ff02c6c9" className="fa-solid fa-list-check" /> מעקב ביצוע ({tasks.filter((t) => t.done).length}/{tasks.length})
          </div>
          <ul data-ev-id="ev_a9f09502f6" className="list-none flex flex-col gap-1">
            {tasks.map((task) =>
          <li data-ev-id="ev_f146798fbb"
          key={task.id}
          className={`flex items-center gap-2 text-sm ${task.done ? 'text-gray-400' : 'text-gray-700'}`}>

                <button data-ev-id="ev_fa09e10c5b"
            onClick={() => onToggleTask?.(event.id, task.id)}
            className={`text-base cursor-pointer transition-transform active:scale-90 ${task.done ? 'text-green-600' : 'text-amber-600'}`}>

                  <i data-ev-id="ev_1ac260e98c" className={`fa-solid ${task.done ? 'fa-square-check' : 'fa-square'}`} />
                </button>
                <span data-ev-id="ev_9d56836fb8" className={task.done ? 'line-through' : ''}>{task.text}</span>
                {task.date &&
            <span data-ev-id="ev_49af452908" className="text-xs text-amber-600 mr-auto">
                    <i data-ev-id="ev_0974dfc546" className="fa-regular fa-calendar" /> {task.date}
                  </span>
            }
              </li>
          )}
          </ul>
        </div>
      }

      {/* Actions - improved touch targets */}
      <div data-ev-id="ev_a7c9d4987f" className="mt-4 flex justify-between items-center border-t border-border pt-3 gap-2 max-md:flex-col max-md:gap-3">
        {event.snapshot ?
        <button data-ev-id="ev_74ec8d6107"
        onClick={onResume}
        className="px-4 py-3 bg-primary text-white border-none rounded-lg cursor-pointer font-bold transition-colors hover:bg-secondary active:scale-[0.97] max-md:w-full">

            <i data-ev-id="ev_5a05aa1087" className="fa-solid fa-arrow-rotate-left" /> המשך שיחה מכאן
          </button> :

        <div data-ev-id="ev_192778fdfc" className="max-md:hidden" />
        }
        <div data-ev-id="ev_c6e68dea52" className="flex gap-3 max-md:w-full max-md:justify-center">
          <button data-ev-id="ev_1fac210bbc"
          onClick={onEdit}
          className="w-11 h-11 rounded-full bg-[#eff6ff] text-[#3b82f6] border-none cursor-pointer text-lg flex items-center justify-center transition-all hover:bg-[#dbeafe] active:scale-95"
          title="ערוך סיכום">

            <i data-ev-id="ev_28a1ac0673" className="fa-solid fa-pen" />
          </button>
          <button data-ev-id="ev_6d657223c9"
          onClick={onDelete}
          className="w-11 h-11 rounded-full bg-red-50 text-danger border-none cursor-pointer text-lg flex items-center justify-center transition-all hover:bg-red-100 active:scale-95"
          title="מחק אירוע">

            <i data-ev-id="ev_f0d9514b8d" className="fa-solid fa-trash" />
          </button>
        </div>
      </div>
    </div>);
}

interface InsightCardProps {
  insight: InsightReport;
  onDiscuss: () => void;
}

function InsightCard({ insight, onDiscuss }: InsightCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div data-ev-id="ev_9776672b51" className="p-4 rounded-xl shadow-sm bg-gradient-to-br from-[#ecfdf5] to-white border border-[#a7f3d0]">
      <div data-ev-id="ev_92bfb0e61d" className="flex justify-between items-start mb-2">
        <div data-ev-id="ev_5e8d14bf55" className="text-sm font-bold text-[#059669]">
          <i data-ev-id="ev_24c1943764" className="fa-solid fa-lightbulb" /> {insight.date}
        </div>
        <span data-ev-id="ev_403694e29b" className="text-xs bg-[#d1fae5] text-[#065f46] px-2 py-1 rounded-full">
          {insight.eventsCount} אירועים
        </span>
      </div>

      <div data-ev-id="ev_fba8f80abd"
      className={`text-sm text-text-main leading-relaxed prose prose-sm max-w-none ${
      isExpanded ? '' : 'line-clamp-4'}`
      }
      dangerouslySetInnerHTML={{ __html: formatMarkdown(insight.content) }} />


      <div data-ev-id="ev_ceec4e5643" className="mt-3 flex gap-2">
        <button data-ev-id="ev_b7e8f595ce"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex-1 py-2 px-3 bg-white text-[#059669] border border-[#a7f3d0] rounded-lg cursor-pointer font-medium text-sm hover:bg-[#ecfdf5] transition-colors">
          <i data-ev-id="ev_749f829bb3" className={`fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
          {isExpanded ? ' צמצם' : ' הצג הכל'}
        </button>
        <button data-ev-id="ev_7dd62f71bb"
        onClick={onDiscuss}
        className="flex-1 py-2 px-3 bg-[#059669] text-white border-none rounded-lg cursor-pointer font-medium text-sm hover:bg-[#047857] transition-colors">
          <i data-ev-id="ev_8bfb5ba77f" className="fa-solid fa-comments" /> דון עם המנטור
        </button>
      </div>
    </div>);

}