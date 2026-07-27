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
    className={`w-80 shrink-0 bg-white/80 border-l border-black/5 flex flex-col transition-transform duration-300 
        max-md:fixed max-md:top-0 max-md:right-0 max-md:bottom-0 max-md:w-[75vw] max-md:z-[1000] max-md:bg-white max-md:shadow-[-5px_0_15px_rgba(0,0,0,0.1)]
        ${isOpen ? 'max-md:translate-x-0' : 'max-md:translate-x-full'}`}>

      {/* Mobile Close Button */}
      <button data-ev-id="ev_bb18d31724"
      onClick={onClose}
      className="hidden max-md:flex absolute top-3 right-3 w-7 h-7 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors z-10"
      aria-label="סגור תפריט">

        <i data-ev-id="ev_e3653e793d" className="fa-solid fa-xmark text-sm" />
      </button>

      {/* Header */}
      <div data-ev-id="ev_c28ca9397d" className="p-5 bg-primary text-white text-center">
        <h2 data-ev-id="ev_eb80363918" className="font-bold text-2xl">לנהל.פלוס</h2>
        <p data-ev-id="ev_09bf215b6c" className="text-sm opacity-80">המנטור האישי שלך</p>
        {user &&
        <p data-ev-id="ev_e181f55277" className="text-xs opacity-70 mt-2 truncate">{user.email}</p>
        }
      </div>

      {/* Module Toggle - only show if user has access to both modules */}
      {currentModule === 'both' && onViewModuleChange &&
      <div data-ev-id="ev_module_toggle" className="px-5 py-3 bg-gray-50 border-b border-gray-100">
          <div data-ev-id="ev_module_tabs" className="flex gap-1 p-1 bg-gray-200 rounded-lg">
            <button
            data-ev-id="ev_toggle_entry"
            onClick={() => onViewModuleChange('entry_to_role')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeViewModule === 'entry_to_role' ?
            'bg-orange-500 text-white shadow-sm' :
            'text-gray-600 hover:text-orange-600'}`
            }>

              <Rocket className="w-4 h-4" />
              <span data-ev-id="ev_8bc6fae910">כניסה לתפקיד</span>
            </button>
            <button
            data-ev-id="ev_toggle_ongoing"
            onClick={() => onViewModuleChange('ongoing')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeViewModule === 'ongoing' ?
            'bg-blue-500 text-white shadow-sm' :
            'text-gray-600 hover:text-blue-600'}`
            }>

              <Compass className="w-4 h-4" />
              <span data-ev-id="ev_4f1a9fbe7e">ניהול שוטף</span>
            </button>
          </div>
        </div>
      }

      {/* Entry to Role Module Link - show when user has access */}
      {(currentModule === 'entry_to_role' || currentModule === 'both' && activeViewModule === 'entry_to_role') &&
      <div data-ev-id="ev_entry_to_role_link" className="px-5 py-3">
        <button data-ev-id="ev_a2ea52db4b"
        onClick={() => navigate(currentModule === 'both' ? '/menu/hybrid/knisa-latafkit' : '/menu/knisa-latafkit')}
        className="w-full bg-gradient-to-l from-orange-500 to-orange-600 text-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all flex items-center gap-3">

          <div data-ev-id="ev_1e3ed97c47" className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div data-ev-id="ev_35ba971dd8" className="flex-1 text-right">
            <div data-ev-id="ev_858f61aa61" className="font-semibold">מסלול כניסה לתפקיד</div>
            <div data-ev-id="ev_507d8fe451" className="text-sm text-white/80">7 תחנות • 30 תוצרים</div>
          </div>
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>
      }

      {/* Content */}
      <div data-ev-id="ev_b19484962f" className="p-5 overflow-y-auto flex-grow flex flex-col gap-5">
        {/* Stress Meter Widget */}
        {isFeatureEnabled('widget_stress_meter') &&
        <div data-ev-id="ev_3de995f434" className="bg-white rounded-xl p-4 shadow-sm">
          <h3 data-ev-id="ev_5cb91c0f35" className="text-lg text-primary font-semibold mb-4 flex items-center gap-2">
            <i data-ev-id="ev_5bfe5e17e5" className="fa-solid fa-gauge" />
            מד עומס
          </h3>
          <StressMeter value={stress} onChange={onStressChange} />
        </div>
        }

        {/* Priorities Widget */}
        {isFeatureEnabled('widget_tasks') &&
        <div data-ev-id="ev_f55d329487" className="bg-white rounded-xl p-4 max-md:p-3 shadow-sm">
          <div data-ev-id="ev_0e592d8b51" className="flex items-center justify-between mb-4">
            <h3 data-ev-id="ev_b3881aa433" className="text-lg text-primary font-semibold flex items-center gap-2">
              <i data-ev-id="ev_e9ffc68ab9" className="fa-solid fa-list-check" />
              משימות
              {/* Tooltip */}
              <div data-ev-id="ev_8d44fd5525" className="relative">
                <button data-ev-id="ev_942ec9e40b"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-gray-400 hover:text-primary transition-colors">

                  <HelpCircle className="w-4 h-4" />
                </button>
                {showTooltip &&
                <div data-ev-id="ev_4b53099249" className="absolute top-6 right-0 w-48 p-2 bg-gray-800 text-white text-xs rounded-lg shadow-lg z-50">
                    רשום/י לעצמך משימות למעקב
                    <div data-ev-id="ev_e833e22801" className="absolute -top-1 right-3 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                }
              </div>
            </h3>
            {/* Add task button */}
            {onAddPriority &&
            <button data-ev-id="ev_9542e843f7"
            onClick={() => setShowAddTask(!showAddTask)}
            className="text-primary hover:bg-primary/10 p-1 rounded transition-colors"
            title="הוסף משימה">

                {showAddTask ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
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
            className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
            autoFocus />

              <button data-ev-id="ev_78f2131ade"
            onClick={() => {
              if (newTaskText.trim()) {
                onAddPriority(newTaskText.trim());
                setNewTaskText('');
                setShowAddTask(false);
              }
            }}
            className="px-3 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary/90 transition-colors">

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
        <button data-ev-id="ev_admin_panel_link"
        onClick={() => { navigate('/admin'); if (window.innerWidth < 768) onClose(); }}
        className="bg-indigo-50 rounded-xl p-4 shadow-sm flex items-center justify-center gap-2 text-indigo-700 hover:bg-indigo-100 transition-colors border border-indigo-200">
          <Settings2 className="w-5 h-5" />
          <span data-ev-id="ev_admin_panel_text" className="font-medium">פאנל ניהול (ניהול משתמשים)</span>
        </button>
        }


        {/* Admin Button - only in admin view */}
        {isAdminView && onOpenAdminPanel &&
        <button data-ev-id="ev_df38fde6d9"
        onClick={onOpenAdminPanel}
        className="bg-indigo-50 rounded-xl p-4 shadow-sm flex items-center justify-center gap-2 text-indigo-600 hover:bg-indigo-100 transition-colors border border-indigo-200">
          <Settings2 className="w-5 h-5" />
          <span data-ev-id="ev_2c2dd3af3a">ניהול מצבים</span>
        </button>
        }

        {/* Logout Button */}
        <button data-ev-id="ev_61cdd268cd"
        onClick={handleLogout}
        className="mt-auto bg-white rounded-xl p-4 shadow-sm flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 transition-colors">

          <i data-ev-id="ev_8a23e1db62" className="fa-solid fa-right-from-bracket" />
          <span data-ev-id="ev_58a0507d0c">התנתקות</span>
        </button>
      </div>

      {/* Footer Banner */}
      <div data-ev-id="ev_410db68609" className="bg-primary text-white">
        {/* About Accordion */}
        <button data-ev-id="ev_e4eb0e9b2b"
        onClick={() => setShowAbout(!showAbout)}
        className="w-full px-4 py-2 flex items-center justify-center gap-2 hover:bg-primary-foreground/10 transition-colors border-b border-white/10">

          {showAbout ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span data-ev-id="ev_c7ee0a0bed" className="text-sm font-medium">אודות</span>
        </button>
        {showAbout &&
        <div data-ev-id="ev_1435790bda" className="px-4 py-3 text-sm opacity-90 text-center border-b border-white/10">
            <p data-ev-id="ev_26442b53ef" className="font-medium mb-1">ייזום:</p>
            <p data-ev-id="ev_b46fa65be9">ד"ר זיו גלעד</p>
            <p data-ev-id="ev_4da0395a81">רענן ארבל</p>
          </div>
        }

        {/* Approach Accordion */}
        <button data-ev-id="ev_de8f842a69"
        onClick={() => setShowApproach(!showApproach)}
        className="w-full px-4 py-2 flex items-center justify-center gap-2 hover:bg-primary-foreground/10 transition-colors border-b border-white/10">

          {showApproach ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span data-ev-id="ev_cc9397d617" className="text-sm font-medium">גישה</span>
        </button>
        {showApproach &&
        <div data-ev-id="ev_70a3b7f3c4" className="px-4 py-3 text-sm opacity-90 text-center border-b border-white/10">
            <p data-ev-id="ev_58db07a159">האפליקציה משלבת מסגרות עבודה מוכרות מתחומי החינוך, הניהול והפסיכולוגיה: מודל RADAR, כלי 5 Whys לניתוח סיבת שורש, מטריצת אייזנהאואר לתיעדוף משימות, ועקרונות ייצוב רגשי.</p>
          </div>
        }

        {/* Sources Accordion */}
        <button data-ev-id="ev_06644cd3eb"
        onClick={() => setShowSources(!showSources)}
        className="w-full px-4 py-2 flex items-center justify-center gap-2 hover:bg-primary-foreground/10 transition-colors border-b border-white/10">

          {showSources ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span data-ev-id="ev_bc2bceb224" className="text-sm font-medium">מקורות</span>
        </button>
        {showSources &&
        <div data-ev-id="ev_8831fdf11e" className="px-4 py-3 text-sm opacity-90 text-center border-b border-white/10">
            <p data-ev-id="ev_6f9155c1bd" className="mb-2">ד"ר זיו גלעד: להיכנס נכון - ערכת עבודה למנהלים חדשים בכניסה לתפקיד</p>
            <p data-ev-id="ev_5179c1866b">משרד החינוך מחוז הצפון: מודל שותפויות</p>
          </div>
        }
        
        {/* Credits */}
        <div data-ev-id="ev_a76c1833bb" className="border-t border-white/20 px-4 py-3 text-center">
          <p data-ev-id="ev_0d97d283a5" className="text-xs opacity-80">איפיון ופיתוח סוכני AI - רענן ארבל</p>
          <div data-ev-id="ev_e8ad2955c1" className="flex items-center justify-center gap-3 mt-2">
            <span data-ev-id="ev_27bbec2633" className="text-xs opacity-70">© ארבל 2026</span>
            <a data-ev-id="ev_55f9828d7e" href="mailto:raanan.arbel@gmail.com" className="opacity-70 hover:opacity-100 transition-opacity" title="שלח מייל">
              <Mail className="w-3.5 h-3.5" />
            </a>
            <a data-ev-id="ev_58774e2d2c" href="tel:054-3136363" className="opacity-70 hover:opacity-100 transition-opacity text-xs" title="התקשר">
              054-3136363
            </a>
          </div>
        </div>
      </div>
    </aside>);

}