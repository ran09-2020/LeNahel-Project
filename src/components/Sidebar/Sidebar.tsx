import { useState } from 'react';
import { useNavigate } from 'react-router';
import { HelpCircle, Plus, X, ChevronDown, ChevronUp, Mail, Settings2, Rocket, Compass, ArrowLeft, BookOpen } from 'lucide-react';
import { StressMeter } from './StressMeter';
import { TaskList } from './TaskList';

import { ObservationWidget } from './ObservationWidget';
import { DashboardSummary } from '@/components/Dashboard/DashboardSummary';
import { useAuth } from '@/hooks/useAuth';
import type { Task, Station, JournalEvent, Observation } from '@/lib/types';
import type { ModuleType, TierType } from '@/lib/featureConfig';

interface SidebarProps {
  isOpen: boolean;
  stress: number;
  priorities: Task[];
  station: Station;
  journalEvents: JournalEvent[];
  observations: Observation[];
  suggestedFocuses?: string[];
  onStressChange: (value: number) => void;
  onTogglePriority: (id: number) => void;
  onDeletePriority: (id: number) => void;
  onAddPriority?: (text: string) => void;
  onOpenDashboard: () => void;
  onDismissSuggestion?: (focusId: string) => void;
  onOpenObservationModal: () => void;
  // Feature flags
  isFeatureEnabled?: (featureId: string) => boolean;
  isAdmin?: boolean;
  isAdminView?: boolean;
  onOpenAdminPanel?: () => void;
  // Module system
  currentModule?: ModuleType | null;
  currentTier?: TierType | null;
  activeViewModule?: 'entry_to_role' | 'ongoing';
  onViewModuleChange?: (module: 'entry_to_role' | 'ongoing') => void;
}

export function Sidebar({
  isOpen,
  stress,
  priorities,
  station,
  journalEvents,
  observations,
  suggestedFocuses = [],
  onStressChange,
  onTogglePriority,
  onDeletePriority,
  onAddPriority,
  onOpenDashboard,
  onDismissSuggestion,
  onOpenObservationModal,
  onClose,
  isFeatureEnabled = () => true,
  isAdmin = false,
  isAdminView = false,
  onOpenAdminPanel,
  currentModule = null,
  currentTier = null,
  activeViewModule,
  onViewModuleChange
}: SidebarProps & {onClose: () => void;}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [showTooltip, setShowTooltip] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showApproach, setShowApproach] = useState(false);
  const [showSources, setShowSources] = useState(false);

  // הצג רק 5 משימות אחרונות
  const recentTasks = priorities.slice(-5).reverse();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <aside data-ev-id="ev_c493efdcf7"
    className={`w-64 shrink-0 bg-background border-l border-border/60 flex flex-col transition-transform duration-300 
        max-md:fixed max-md:top-0 max-md:right-0 max-md:bottom-0 max-md:w-[260px] max-md:z-[1000] max-md:bg-background max-md:shadow-[-5px_0_15px_rgba(0,0,0,0.1)]
        ${isOpen ? 'max-md:translate-x-0' : 'max-md:translate-x-full'}`}>

      {/* Mobile Close Button */}
      <button data-ev-id="ev_bb18d31724"
      onClick={onClose}
      className="hidden max-md:flex absolute top-3 right-3 w-7 h-7 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80 transition-colors z-10"
      aria-label="סגור תפריט">

        <i data-ev-id="ev_e3653e793d" className="fa-solid fa-xmark text-sm" />
      </button>

      {/* Header */}
      <div data-ev-id="ev_c28ca9397d" className="p-4 bg-background border-b border-border/60 text-center">
        <h2 data-ev-id="ev_eb80363918" className="font-bold text-xl text-primary">לנהל.פלוס</h2>
        <p data-ev-id="ev_09bf215b6c" className="text-sm font-medium mt-1 text-secondary truncate">המנטור האישי שלך</p>
        {user &&
        <p data-ev-id="ev_e181f55277" className="text-xs text-muted-foreground mt-0.5 truncate">{user.email}</p>
        }

        {/* Delicate button for Hybrid view */}
        {(currentModule === 'entry_to_role' || currentModule === 'both') &&
        <button
          onClick={() => navigate(currentModule === 'both' ? '/menu/hybrid/knisa-latafkit' : '/menu/knisa-latafkit')}
          className="mt-4 w-full px-3 py-2 bg-primary/5 hover:bg-primary/10 text-primary rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-medium border border-primary/20 hover:border-primary/30"
        >
          <span>לתצוגת כניסה לתפקיד</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
        }
      </div>





      {/* Content */}
      <div data-ev-id="ev_b19484962f" className="p-4 overflow-y-auto flex-grow flex flex-col divide-y divide-border/40">
        {/* Stress Meter Widget */}
        {isFeatureEnabled('widget_stress_meter') &&
        <div data-ev-id="ev_3de995f434" className="py-4 first:pt-0">
          <h3 data-ev-id="ev_5cb91c0f35" className="text-sm text-foreground font-bold mb-4 flex items-center gap-2">
            <i data-ev-id="ev_5bfe5e17e5" className="fa-solid fa-gauge text-primary" />
            מד עומס
          </h3>
          <StressMeter value={stress} onChange={onStressChange} />
        </div>
        }

        {/* Priorities Widget */}
        {isFeatureEnabled('widget_tasks') &&
        <div data-ev-id="ev_f55d329487" className="py-4">
          <div data-ev-id="ev_0e592d8b51" className="flex items-center justify-between mb-4">
            <h3 data-ev-id="ev_b3881aa433" className="text-sm text-foreground font-bold flex items-center gap-2">
              <i data-ev-id="ev_e9ffc68ab9" className="fa-solid fa-list-check text-primary" />
              משימות
              {/* Tooltip */}
              <div data-ev-id="ev_8d44fd5525" className="relative">
                <button data-ev-id="ev_942ec9e40b"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-muted-foreground hover:text-primary transition-colors">

                  <HelpCircle className="w-4 h-4" />
                </button>
                {showTooltip &&
                <div data-ev-id="ev_4b53099249" className="absolute top-6 right-0 w-48 p-2 bg-foreground text-background text-xs rounded-lg shadow-lg z-50">
                    רשום/י לעצמך משימות למעקב
                    <div data-ev-id="ev_e833e22801" className="absolute -top-1 right-3 w-2 h-2 bg-foreground rotate-45"></div>
                  </div>
                }
              </div>
            </h3>
            {/* Add task button */}
            {onAddPriority &&
            <button data-ev-id="ev_9542e843f7"
            onClick={() => setShowAddTask(!showAddTask)}
            className="text-muted-foreground hover:bg-muted p-1 rounded transition-colors"
            title="הוסף משימה">

                {showAddTask ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </button>
            }
          </div>
          
          {/* Add task form */}
          {showAddTask && onAddPriority &&
          <div data-ev-id="ev_79d36dc101" className="mb-3 flex gap-2">
              <input data-ev-id="ev_1ba001af94"
            type="text"
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTaskText.trim()) {
                onAddPriority(newTaskText.trim());
                setNewTaskText('');
                setShowAddTask(false);
              }
            }}
            placeholder="משימה חדשה..."
            className="flex-1 px-3 py-1.5 text-sm border border-border bg-background rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
            autoFocus />

              <button data-ev-id="ev_78f2131ade"
            onClick={() => {
              if (newTaskText.trim()) {
                onAddPriority(newTaskText.trim());
                setNewTaskText('');
                setShowAddTask(false);
              }
            }}
            className="px-3 py-1.5 bg-primary/10 text-primary text-sm rounded-md hover:bg-primary/20 transition-colors">

                הוסף
              </button>
            </div>
          }
          
          <TaskList
            tasks={recentTasks}
            onToggle={onTogglePriority}
            onDelete={onDeletePriority} />
        </div>
        }

        {/* Observations Widget - hide in entry_to_role mode */}
        {isFeatureEnabled('widget_observations') && activeViewModule !== 'entry_to_role' &&
        <ObservationWidget
          observations={observations}
          onAddNew={onOpenObservationModal}
          onViewAll={onOpenObservationModal} />
        }

        {/* Dashboard Summary Widget - hide in entry_to_role mode */}
        {isFeatureEnabled('widget_dashboard_summary') && activeViewModule !== 'entry_to_role' &&
        <DashboardSummary
          events={journalEvents}
          onOpenDashboard={onOpenDashboard} />
        }

        {/* Real Admin Panel Link - only for admins */}
        {isAdmin &&
        <div className="py-4">
          <button data-ev-id="ev_admin_panel_link"
          onClick={() => { navigate('/admin'); if (window.innerWidth < 768) onClose(); }}
          className="w-full bg-primary/5 rounded-lg p-2.5 flex items-center justify-center gap-2 text-primary hover:bg-primary/10 transition-colors border border-primary/10 text-sm">
            <Settings2 className="w-4 h-4" />
            <span data-ev-id="ev_admin_panel_text" className="font-medium">פאנל ניהול (משתמשים)</span>
          </button>
        </div>
        }


        {/* Admin Button - only in admin view */}
        {isAdminView && onOpenAdminPanel &&
        <div className="py-4">
          <button data-ev-id="ev_df38fde6d9"
          onClick={onOpenAdminPanel}
          className="w-full bg-primary/5 rounded-lg p-2.5 flex items-center justify-center gap-2 text-primary hover:bg-primary/10 transition-colors border border-primary/10 text-sm">
            <Settings2 className="w-4 h-4" />
            <span data-ev-id="ev_2c2dd3af3a" className="font-medium">ניהול מצבים</span>
          </button>
        </div>
        }

        {/* Logout Button */}
        <div className="py-4 mt-auto">
          <button data-ev-id="ev_61cdd268cd"
          onClick={handleLogout}
          className="w-full bg-destructive/5 rounded-lg p-2.5 flex items-center justify-center gap-2 text-destructive hover:bg-destructive/10 transition-colors border border-destructive/10 text-sm">

            <i data-ev-id="ev_8a23e1db62" className="fa-solid fa-right-from-bracket" />
            <span data-ev-id="ev_58a0507d0c" className="font-medium">התנתקות</span>
          </button>
        </div>
      </div>

      {/* Footer Banner */}
      <div data-ev-id="ev_410db68609" className="bg-green-50/80 border-t border-green-100 mt-auto">
        {/* About Accordion */}
        <button data-ev-id="ev_e4eb0e9b2b"
        onClick={() => setShowAbout(!showAbout)}
        className={`w-full px-3 py-1.5 flex items-center justify-center gap-2 text-green-700 hover:text-green-900 transition-colors ${showAbout ? 'border-b border-green-200' : ''}`}>
          {showAbout ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span data-ev-id="ev_c7ee0a0bed" className="text-sm font-medium">אודות לנהל.פלוס</span>
        </button>
        
        {showAbout &&
          <div data-ev-id="ev_1435790bda" className="px-3 py-3 text-xs text-green-800 text-center border-b border-green-200">
            <p data-ev-id="ev_26442b53ef" className="font-medium mb-1">ייזום:</p>
            <p data-ev-id="ev_b46fa65be9">ד"ר זיו גלעד | רענן ארבל</p>
            
            {/* Nested Approach Accordion */}
            <button data-ev-id="ev_de8f842a69"
            onClick={() => setShowApproach(!showApproach)}
            className="w-full mt-3 py-1 flex items-center justify-center gap-1 hover:text-green-900 transition-colors border-t border-green-200 pt-3">
              {showApproach ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span data-ev-id="ev_cc9397d617" className="font-medium">גישה פדגוגית-ניהולית</span>
            </button>
            {showApproach &&
              <div data-ev-id="ev_70a3b7f3c4" className="pt-2 pb-2 leading-relaxed opacity-90">
                <p data-ev-id="ev_58db07a159">האפליקציה משלבת מסגרות עבודה מוכרות מתחומי החינוך, הניהול והפסיכולוגיה: מודל RADAR, כלי 5 Whys לניתוח סיבת שורש, מטריצת אייזנהאואר לתיעדוף משימות, ועקרונות ייצוב רגשי.</p>
              </div>
            }

            {/* Nested Sources Accordion */}
            <button data-ev-id="ev_06644cd3eb"
            onClick={() => setShowSources(!showSources)}
            className="w-full py-1 flex items-center justify-center gap-1 hover:text-green-900 transition-colors border-t border-green-200 mt-2 pt-2">
              {showSources ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span data-ev-id="ev_bc2bceb224" className="font-medium">מקורות</span>
            </button>
            {showSources &&
              <div data-ev-id="ev_8831fdf11e" className="pt-2 pb-1 leading-relaxed opacity-90">
                <p data-ev-id="ev_6f9155c1bd" className="mb-1.5">ד"ר זיו גלעד: להיכנס נכון - ערכת עבודה למנהלים חדשים בכניסה לתפקיד</p>
                <p data-ev-id="ev_5179c1866b">משרד החינוך מחוז הצפון: מודל שותפויות</p>
              </div>
            }
          </div>
        }
        
        {/* Credits */}
        <div data-ev-id="ev_a76c1833bb" className={`px-3 pb-3 text-center ${!showAbout ? 'pt-0.5' : 'pt-2'}`}>
          <p data-ev-id="ev_0d97d283a5" className="text-xs text-green-700">איפיון ופיתוח סוכני AI - רענן ארבל</p>
          <div data-ev-id="ev_e8ad2955c1" className="flex items-center justify-center gap-3 mt-1.5 text-green-700/80">
            <span data-ev-id="ev_27bbec2633" className="text-xs">© ארבל 2026</span>
            <a data-ev-id="ev_55f9828d7e" href="mailto:raanan.arbel@gmail.com" className="hover:text-green-900 transition-colors" title="שלח מייל">
              <Mail className="w-3.5 h-3.5" />
            </a>
            <a data-ev-id="ev_58774e2d2c" href="tel:054-3136363" className="hover:text-green-900 transition-colors text-xs" title="התקשר">
              054-3136363
            </a>
          </div>
        </div>
      </div>
    </aside>);

}