import { useMemo } from 'react';
import { Modal } from './Modal';
import { formatMarkdown } from '@/lib/tagParser';
import type { JournalEvent } from '@/lib/types';

interface InsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: JournalEvent[];
  insightsReport: string;
  insightsLoading: boolean;
  onGenerateInsights: () => void;
  onDiscussInsights: () => void;
}

export function InsightsModal({
  isOpen,
  onClose,
  events,
  insightsReport,
  insightsLoading,
  onGenerateInsights,
  onDiscussInsights
}: InsightsModalProps) {
  const realEvents = events.filter((ev) => !ev.eventType?.includes('סימולציה'));

  const topTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    realEvents.forEach((ev) => {
      if (ev.eventType) {
        ev.eventType.split(',').forEach((tag) => {
          const trimmed = tag.trim();
          if (trimmed) tagCounts[trimmed] = (tagCounts[trimmed] || 0) + 1;
        });
      }
    });
    return Object.entries(tagCounts).
    sort((a, b) => b[1] - a[1]).
    slice(0, 3);
  }, [realEvents]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="700px">
      <div data-ev-id="ev_1d6f9902bb" className="text-right max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div data-ev-id="ev_02d136343b" className="flex justify-between items-center mb-5 pb-2.5 border-b border-gray-200">
          <h2 data-ev-id="ev_a24378116f" className="text-primary text-xl font-bold m-0">
            <i data-ev-id="ev_8aa9ca3794" className="fa-solid fa-chart-pie" style={{ color: 'var(--color-primary)' }} /> לוח תובנות וזיהוי דפוסים
          </h2>
          <button data-ev-id="ev_e087424f31" onClick={onClose} className="bg-transparent border-none text-2xl text-text-light cursor-pointer">
            <i data-ev-id="ev_a379863b09" className="fa-solid fa-xmark" />
          </button>
        </div>

        {/* Stats */}
        <div data-ev-id="ev_070f65ee49" className="flex gap-4 mb-6 bg-muted p-4 rounded-lg border border-border">
          <div data-ev-id="ev_68d6cabc47" className="flex-1 text-center border-l border-border">
            <h3 data-ev-id="ev_882abf565d" className="text-sm text-text-light mb-1">סה"כ אירועים</h3>
            <div data-ev-id="ev_a0ee508331" className="text-3xl font-bold text-primary">{realEvents.length}</div>
          </div>
          <div data-ev-id="ev_a0f2f5ec5b" className="flex-2 text-right pr-4">
            <h3 data-ev-id="ev_cfbd7230e9" className="text-sm text-text-light mb-2.5">מוקדי עומס מובילים (תגיות נפוצות)</h3>
            <div data-ev-id="ev_dbbb22502e" className="flex gap-1.5 flex-wrap">
              {topTags.length === 0 ?
              <span data-ev-id="ev_4ddb6708e8" className="text-muted-foreground">אין מספיק נתונים</span> :

              topTags.map(([tag, count]) =>
              <span data-ev-id="ev_a5219bcbfc"
              key={tag}
              className="bg-[#e0f2fe] text-[#0369a1] px-3 py-1 rounded-full text-sm font-semibold inline-flex items-center gap-1.5">

                    {tag}
                    <span data-ev-id="ev_40470fde78" className="bg-white rounded-full w-5 h-5 inline-flex justify-center items-center text-xs">
                      {count}
                    </span>
                  </span>
              )
              }
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button data-ev-id="ev_f4c5a37516"
        onClick={onGenerateInsights}
        disabled={insightsLoading}
        className="w-full p-4 mb-5 bg-gradient-to-br from-success to-[#059669] text-white border-none rounded-lg cursor-pointer font-bold text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50">

          <i data-ev-id="ev_be67c05fa8" className="fa-solid fa-brain" /> {insightsReport ? 'רענן תובנות' : 'זהה דפוסים בעזרת בינה מלאכותית'}
        </button>

        {/* Loading */}
        {insightsLoading &&
        <div data-ev-id="ev_88fe28396b" className="text-center py-5">
            <i data-ev-id="ev_53663950d0" className="fa-solid fa-spinner fa-spin text-3xl text-primary mb-2.5" />
            <p data-ev-id="ev_012affde59">מנתח את יומן האירועים ומחפש דפוסים סמויים...</p>
          </div>
        }

        {/* Report */}
        {insightsReport && !insightsLoading &&
        <div data-ev-id="ev_9245efcaf4" className="bg-white border border-border rounded-lg p-5 leading-relaxed">
            <div data-ev-id="ev_802ed9f8ed" dangerouslySetInnerHTML={{ __html: formatMarkdown(insightsReport) }} />
            <button data-ev-id="ev_1e53d40249"
          onClick={onDiscussInsights}
          className="block w-full mt-5 p-3 bg-primary text-white border-none rounded-lg cursor-pointer font-bold text-base">

              <i data-ev-id="ev_97a51d4128" className="fa-solid fa-comments" /> דון עם המנטור על התובנות האלו
            </button>
          </div>
        }
      </div>
    </Modal>);

}