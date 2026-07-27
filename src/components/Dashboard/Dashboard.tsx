import { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import { Modal } from '../Modal/Modal';
import { LEARNING_FOCUSES } from '@/lib/constants';
import type { JournalEvent } from '@/lib/types';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
  events: JournalEvent[];
}

export function Dashboard({
  isOpen,
  onClose,
  events
}: DashboardProps) {
  // Filter out simulations for real event stats
  const realEvents = events.filter((ev) => !ev.eventType?.includes('סימולציה'));
  const simulations = events.filter((ev) => ev.eventType?.includes('סימולציה'));

  // Get current month events
  const currentMonthEvents = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return realEvents.filter((ev) => {
      // Parse Hebrew date format: "DD.MM.YYYY, HH:MM"
      const parts = ev.date.split(',')[0].split('.');
      if (parts.length >= 3) {
        const eventMonth = parseInt(parts[1], 10) - 1;
        const eventYear = parseInt(parts[2], 10);
        return eventMonth === currentMonth && eventYear === currentYear;
      }
      return false;
    });
  }, [realEvents]);

  // Calculate average stress from events with snapshots
  const avgStress = useMemo(() => {
    const eventsWithStress = realEvents.filter((ev) => ev.snapshot?.stress);
    if (eventsWithStress.length === 0) return null;
    const total = eventsWithStress.reduce((sum, ev) => sum + (ev.snapshot?.stress || 0), 0);
    return (total / eventsWithStress.length).toFixed(1);
  }, [realEvents]);

  // Calculate tag distribution
  const tagDistribution = useMemo(() => {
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
    return Object.entries(tagCounts).
    sort((a, b) => b[1] - a[1]).
    slice(0, 6);
  }, [realEvents]);

  // Calculate solution distribution
  const solutionDistribution = useMemo(() => {
    const solutionCounts: Record<string, number> = {};
    realEvents.forEach((ev) => {
      if (ev.solutionType) {
        ev.solutionType.split(',').forEach((tag) => {
          const trimmed = tag.trim();
          if (trimmed && trimmed !== 'כללי') {
            solutionCounts[trimmed] = (solutionCounts[trimmed] || 0) + 1;
          }
        });
      }
    });
    return Object.entries(solutionCounts).
    sort((a, b) => b[1] - a[1]).
    slice(0, 5);
  }, [realEvents]);

  // Calculate learning focus distribution from event tags
  const focusDistribution = useMemo(() => {
    const focusCounts: Record<string, number> = {};

    realEvents.forEach((ev) => {
      if (ev.eventType) {
        const tags = ev.eventType.split(',').map((t) => t.trim());

        // Match tags to learning focuses
        LEARNING_FOCUSES.forEach((focus) => {
          // Check if any tag matches the focus name or related keywords
          const matchesTag = tags.some((tag) => {
            const lowerTag = tag.toLowerCase();
            const focusName = focus.name.toLowerCase();
            const focusDesc = focus.description.toLowerCase();
            return focusName.includes(lowerTag) || lowerTag.includes(focusName.split(' ')[0]) ||
            focusDesc.includes(lowerTag);
          });

          if (matchesTag) {
            focusCounts[focus.name] = (focusCounts[focus.name] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(focusCounts).
    sort((a, b) => b[1] - a[1]).
    slice(0, 5);
  }, [realEvents]);

  const maxTagCount = tagDistribution.length > 0 ? tagDistribution[0][1] : 1;
  const maxFocusCount = focusDistribution.length > 0 ? focusDistribution[0][1] : 1;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="800px">
      <div data-ev-id="ev_c99bf6f1ce" className="text-right max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div data-ev-id="ev_d4c769bfd4" className="flex justify-between items-center mb-5 pb-3 border-b border-gray-200">
          <h2 data-ev-id="ev_a50f7ecd71" className="text-primary text-xl font-bold m-0 flex items-center gap-2">
            <i data-ev-id="ev_2e2d674c3f" className="fa-solid fa-chart-line" style={{ color: 'var(--color-primary)' }} />
            לוח בקרה אישי
          </h2>
        </div>

        {/* KPI Cards */}
        <div data-ev-id="ev_27768bc3a9" className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <KPICard
            icon="fa-calendar-check"
            label="אירועים החודש"
            value={currentMonthEvents.length}
            color="#3b82f6" />

          <KPICard
            icon="fa-list-alt"
            label="סה״כ אירועים"
            value={realEvents.length}
            color="#10b981" />

          <KPICard
            icon="fa-gamepad"
            label="סימולציות"
            value={simulations.length}
            color="#8b5cf6" />

          <KPICard
            icon="fa-heart-pulse"
            label="עומס ממוצע"
            value={avgStress || '—'}
            color="#f59e0b"
            subtitle={avgStress ? '/10' : ''} />

        </div>

        {/* Distribution Charts */}
        <div data-ev-id="ev_0d9f42be58" className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Event Types Distribution */}
          <div data-ev-id="ev_abc527ed3b" className="bg-muted rounded-xl p-4 border border-border">
            <h3 data-ev-id="ev_6f58e72aa7" className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <i data-ev-id="ev_14b550d793" className="fa-solid fa-tags" />
              התפלגות סוגי אירועים
            </h3>
            {tagDistribution.length === 0 ?
            <p data-ev-id="ev_6ec0cea41c" className="text-muted-foreground text-sm text-center py-4">אין מספיק נתונים</p> :

            <div data-ev-id="ev_ba34d5d17c" className="flex flex-col gap-2">
                {tagDistribution.map(([tag, count]) =>
              <div data-ev-id="ev_066f82c9d2" key={tag} className="flex items-center gap-2">
                    <span data-ev-id="ev_7af4041c59" className="text-xs text-text-light w-20 truncate text-left">{tag}</span>
                    <div data-ev-id="ev_b90040b9ec" className="flex-1 h-5 bg-white rounded overflow-hidden">
                      <div data-ev-id="ev_8a84611b04"
                  className="h-full bg-gradient-to-l from-primary to-secondary rounded transition-all"
                  style={{ width: `${count / maxTagCount * 100}%` }} />

                    </div>
                    <span data-ev-id="ev_09c1cc7a3b" className="text-xs font-bold text-primary w-6 text-center">{count}</span>
                  </div>
              )}
              </div>
            }
          </div>

          {/* Learning Focus Distribution */}
          <div data-ev-id="ev_6511033c69" className="bg-muted rounded-xl p-4 border border-border">
            <h3 data-ev-id="ev_e96c17999c" className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              אירועים לפי מוקד למידה
            </h3>
            {focusDistribution.length === 0 ?
            <p data-ev-id="ev_e30ae42a82" className="text-muted-foreground text-sm text-center py-4">אין מספיק נתונים</p> :
            <div data-ev-id="ev_17b858b3ca" className="flex flex-col gap-2">
                {focusDistribution.map(([focus, count]) =>
              <div data-ev-id="ev_e8a0443e6e" key={focus} className="flex items-center gap-2">
                    <span data-ev-id="ev_d42015c314" className="text-xs text-text-light w-24 truncate text-left">{focus}</span>
                    <div data-ev-id="ev_c1baa3b70f" className="flex-1 h-5 bg-white rounded overflow-hidden">
                      <div data-ev-id="ev_dda6b30335"
                  className="h-full bg-gradient-to-l from-emerald-500 to-teal-400 rounded transition-all"
                  style={{ width: `${count / maxFocusCount * 100}%` }} />
                    </div>
                    <span data-ev-id="ev_62082aea62" className="text-xs font-bold text-emerald-600 w-6 text-center">{count}</span>
                  </div>
              )}
              </div>
            }
          </div>
        </div>
        
        {/* Second Row: Solution Types */}
        <div data-ev-id="ev_43701236b7" className="mb-6">
          <div data-ev-id="ev_54a1838323" className="bg-muted rounded-xl p-4 border border-border">
            <h3 data-ev-id="ev_d2cd425dc3" className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <i data-ev-id="ev_f8a920eb68" className="fa-solid fa-lightbulb" />
              סוגי פתרונות שנוסו
            </h3>
            {solutionDistribution.length === 0 ?
            <p data-ev-id="ev_26ff480069" className="text-muted-foreground text-sm text-center py-4">אין מספיק נתונים</p> :

            <div data-ev-id="ev_cd5dabeda1" className="flex flex-wrap gap-2">
                {solutionDistribution.map(([solution, count]) =>
              <span data-ev-id="ev_3bc523a8a6"
              key={solution}
              className="bg-[#e0f2fe] text-[#0369a1] px-3 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5">

                    {solution}
                    <span data-ev-id="ev_de19a170e3" className="bg-white rounded-full w-5 h-5 inline-flex justify-center items-center text-xs font-bold">
                      {count}
                    </span>
                  </span>
              )}
              </div>
            }
          </div>
        </div>

        {/* AI Insights Section - Link to Journal */}
        <div data-ev-id="ev_8b06177a3f" className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-xl p-5 border border-primary/20">
          <h3 data-ev-id="ev_6155d7e62b" className="text-base font-bold text-primary mb-3 flex items-center gap-2">
            <i data-ev-id="ev_fcac5c7a01" className="fa-solid fa-brain" />
            תובנות AI על הדפוסים שלך
          </h3>
          <p data-ev-id="ev_afc223715a" className="text-sm text-muted-foreground text-center">
            לניתוח דפוסים והוספת תובנות - פתח את יומן האירועים ועבור לטאב "תובנות"
          </p>
        </div>
      </div>
    </Modal>);

}

interface KPICardProps {
  icon: string;
  label: string;
  value: string | number;
  color: string;
  subtitle?: string;
}

function KPICard({ icon, label, value, color, subtitle }: KPICardProps) {
  return (
    <div data-ev-id="ev_193480394f" className="bg-white rounded-xl p-3 max-md:p-2 border border-border shadow-sm text-center">
      <div data-ev-id="ev_73f44000b3"
      className="w-10 h-10 max-md:w-8 max-md:h-8 rounded-full flex items-center justify-center mx-auto mb-1.5 max-md:mb-1"
      style={{ backgroundColor: `${color}15` }}>

        <i data-ev-id="ev_ed60357f7f" className={`fa-solid ${icon} max-md:text-sm`} style={{ color }} />
      </div>
      <div data-ev-id="ev_cc143980d7" className="text-2xl max-md:text-xl font-bold text-gray-800 flex items-baseline justify-center gap-0.5">
        {value}
        {subtitle && <span data-ev-id="ev_48a9dbbaee" className="text-xs text-muted-foreground">{subtitle}</span>}
      </div>
      <div data-ev-id="ev_92dd40e061" className="text-xs max-md:text-[10px] text-text-light mt-0.5">{label}</div>
    </div>);

}