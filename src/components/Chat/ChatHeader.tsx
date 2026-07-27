import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';

interface ChatHeaderProps {
  isSimulator: boolean;
  onMenuToggle: () => void;
  onOpenSimulator: () => void;
  onOpenInsights: () => void;
  onOpenJournal: () => void;
  onLogEvent: () => void;
  onOpenSettings: () => void;
  onExitSimulation: () => void;
  onSaveSimulation: () => void;
  onNewChat: () => void;
  syncIndicator?: ReactNode;
  isFeatureEnabled?: (featureId: string) => boolean;
}

export function ChatHeader({
  isSimulator,
  onMenuToggle,
  onOpenSimulator,
  onOpenInsights,
  onOpenJournal,
  onLogEvent,
  onOpenSettings,
  onExitSimulation,
  onSaveSimulation,
  onNewChat,
  syncIndicator,
  isFeatureEnabled = () => true
}: ChatHeaderProps) {
  const navigate = useNavigate();

  return (
    <header data-ev-id="ev_48cf054c36" className="px-6 py-4 border-b border-black/5 flex justify-between items-center bg-white/90 max-md:px-3 max-md:pt-4 max-md:pb-2.5 overflow-hidden">
      <div data-ev-id="ev_94d17ae6c6" className="flex items-center gap-3 max-md:gap-2 min-w-0">
        {/* Mobile Menu Toggle */}
        <button data-ev-id="ev_f651c01402"
        onClick={onMenuToggle}
        className="hidden max-md:flex text-xl text-primary bg-transparent border-none cursor-pointer shrink-0">

          <i data-ev-id="ev_50835ffc6e" className="fa-solid fa-bars" />
        </button>

        {/* Desktop: Full mentor info */}
        <div data-ev-id="ev_6903c5b704" className="flex items-center gap-4 max-md:hidden cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')} title="חזרה לתפריט הראשי">
          <div data-ev-id="ev_bfeebcae12" className="w-11 h-11 bg-secondary text-white rounded-full flex items-center justify-center text-xl shrink-0">
            <i data-ev-id="ev_1a5a0da70e" className="fa-solid fa-user-tie" />
          </div>
          <div data-ev-id="ev_72858a5468">
            <h1 data-ev-id="ev_563cdafb71" className="text-xl font-bold text-primary">לנהל.פלוס</h1>
            <span data-ev-id="ev_ca088181d5" className="text-sm text-text-light">המנטור האישי שלך</span>
          </div>
        </div>

        {/* Mobile: Compact two-line header */}
        <div data-ev-id="ev_a1dfc2138d" className="hidden max-md:flex flex-col min-w-0 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')} title="חזרה לתפריט הראשי">
          <h1 data-ev-id="ev_a398763179" className="text-sm font-bold text-primary leading-tight truncate">לנהל.פלוס</h1>
          <span data-ev-id="ev_895cce0180" className="text-[10px] text-text-light truncate">המנטור האישי שלך</span>
        </div>
        
        {/* Sync Indicator */}
        {!isSimulator && syncIndicator}
      </div>

      {/* Actions */}
      <div data-ev-id="ev_a2afb82986" className="flex gap-4 max-md:gap-1.5 shrink-0">
        {isSimulator ?
        <>
            <HeaderButton
            icon="fa-door-open"
            label="יציאה"
            onClick={onExitSimulation}
            color="#9333ea" />

            <HeaderButton
            icon="fa-download"
            label="סכם ושמור"
            onClick={onSaveSimulation}
            color="#10b981" />

          </> :

        <>
            {(isFeatureEnabled('feature_practice_space') ||
              isFeatureEnabled('sim_ziv_gilad') ||
              isFeatureEnabled('sim_radar') ||
              isFeatureEnabled('sim_root_cause') ||
              isFeatureEnabled('sim_conversation_script') ||
              isFeatureEnabled('sim_partnerships') ||
              isFeatureEnabled('sim_three_horizons') ||
              isFeatureEnabled('sim_parent_conversation') ||
              isFeatureEnabled('sim_meeting_management') ||
              isFeatureEnabled('sim_strategic_planning') ||
              isFeatureEnabled('sim_improvement_team')) && (
            <HeaderButton
            icon="fa-brain"
            label="תירגול"
            onClick={onOpenSimulator}
            color="#8b5cf6" />
            )}

            {isFeatureEnabled('feature_insights') && (
            <HeaderButton
            icon="fa-chart-line"
            label="לוח בקרה"
            onClick={onOpenInsights}
            color="#0ea5e9" />
            )}

            {isFeatureEnabled('feature_journal') && (
            <HeaderButton
            icon="fa-book"
            label="יומן"
            onClick={onOpenJournal}
            color="#f59e0b" />
            )}

            {isFeatureEnabled('feature_journal') && (
            <HeaderButton
            icon="fa-box-archive"
            label="שמור ליומן"
            onClick={onLogEvent}
            color="#10b981" />
            )}

            <HeaderButton
            icon="fa-gear"
            label="הגדרות"
            onClick={onOpenSettings}
            color="#6b7280" />

            {/* New Chat - Desktop only */}
            {isFeatureEnabled('feature_free_chat') && (
            <div data-ev-id="ev_26c465982e" className="max-md:hidden">
              <HeaderButton
              icon="fa-comment-medical"
              label="שיחה חדשה"
              onClick={onNewChat}
              color="#10b981" />
            </div>
            )}

          </>
        }
      </div>
    </header>);


}

interface HeaderButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  color?: string;
}

function HeaderButton({ icon, label, onClick, color }: HeaderButtonProps) {
  return (
    <button data-ev-id="ev_c586818251"
    onClick={onClick}
    className="flex flex-col items-center gap-1 bg-transparent border-none text-xl max-md:text-lg cursor-pointer transition-transform hover:scale-105"
    style={{ color: color || 'var(--color-primary)' }}
    title={label}>

      <i data-ev-id="ev_9b3cc6a8ca" className={`fa-solid ${icon}`} />
      <span data-ev-id="ev_1dc40fbced" className="text-xs font-semibold max-md:hidden">{label}</span>
    </button>);

}