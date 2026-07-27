import type { JournalEvent } from '@/lib/types';
import { useMemo } from 'react';

interface DashboardSummaryProps {
  events: JournalEvent[];
  onOpenDashboard: () => void;
}

export function DashboardSummary({ events, onOpenDashboard }: DashboardSummaryProps) {
  // Filter out simulations
  const realEvents = events.filter((ev) => !ev.eventType?.includes('סימולציה'));

  // Get current month events
  const currentMonthCount = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return realEvents.filter((ev) => {
      const parts = ev.date.split(',')[0].split('.');
      if (parts.length >= 3) {
        const eventMonth = parseInt(parts[1], 10) - 1;
        const eventYear = parseInt(parts[2], 10);
        return eventMonth === currentMonth && eventYear === currentYear;
      }
      return false;
    }).length;
  }, [realEvents]);

  // Get top tag this month
  const topTag = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    realEvents.forEach((ev) => {
      if (ev.eventType) {
        ev.eventType.split(',').forEach((tag) => {
          const trimmed = tag.trim();
          if (trimmed && trimmed !== 'כללי') {
            tagCounts[trimmed] = (tagCounts[trimmed] || 0) + 1;
          }
        });
      }
    });
    const sorted = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? sorted[0][0] : null;
  }, [realEvents]);

  return (
    <div data-ev-id="ev_f85b595cd4" className="bg-white rounded-xl p-4 shadow-sm">
      <h3 data-ev-id="ev_25d1003915" className="text-lg text-primary font-semibold mb-3 flex items-center gap-2">
        <i data-ev-id="ev_97ca1e4618" className="fa-solid fa-chart-line" />
        החודש שלי
      </h3>
      
      <div data-ev-id="ev_78cd572dd1" className="flex flex-col gap-2 text-sm">
        <div data-ev-id="ev_f8af67abc3" className="flex justify-between items-center">
          <span data-ev-id="ev_245f07f1a7" className="text-text-light">אירועים:</span>
          <span data-ev-id="ev_d89f4be693" className="font-bold text-primary">{currentMonthCount}</span>
        </div>
        
        {topTag &&
        <div data-ev-id="ev_6b251861e9" className="flex justify-between items-center">
            <span data-ev-id="ev_bcc624f365" className="text-text-light">נושא מוביל:</span>
            <span data-ev-id="ev_b2097eb07e" className="bg-[#e0f2fe] text-[#0369a1] px-2 py-0.5 rounded-full text-xs font-medium">
              {topTag}
            </span>
          </div>
        }
      </div>

      <button data-ev-id="ev_32de15ff12"
      onClick={onOpenDashboard}
      className="w-full mt-3 p-2 bg-primary/10 text-primary border-none rounded-lg cursor-pointer font-medium text-sm hover:bg-primary/20 transition-colors flex items-center justify-center gap-1.5">

        <i data-ev-id="ev_544a356e64" className="fa-solid fa-chart-pie text-xs" />
        צפה בלוח הבקרה המלא
      </button>
    </div>);

}