import { useState, useCallback } from 'react';
import { useCopilot } from '@/hooks/useCopilot';
import { useMentorNudge } from '@/hooks/useMentorNudge';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { Sidebar, ObservationModal } from '@/components/Sidebar';
import { ChatHeader, ChatMessages, QuickReplies, ChatInput } from '@/components/Chat';
import { NewChatFAB } from '@/components/Chat/NewChatFAB';
import { NudgeBanner } from '@/components/MentorNudge';
import {
  SettingsModal,
  LoadingModal,
  SimulatorModal,
  JournalModal,
  EditEventModal,
  ManualEventModal,
  MigrationModal } from
'@/components/Modal';
import { Dashboard } from '@/components/Dashboard/Dashboard';
import { AdminPanel } from '@/components/Admin';
import { ModeExpiredScreen } from '@/components/Admin/ModeExpiredScreen';
import { SyncIndicator } from '@/components/SyncIndicator';
import { SIMULATION_MODULES, HELP_TYPE_REPLIES } from '@/lib/constants';
import { Eye, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useTheme } from '@/hooks/useTheme';

export default function Index() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const copilot = useCopilot();
  useTheme('theme-ongoing');

  // Feature flags for demo modes
  const featureFlags = useFeatureFlags();
  
  // Active view module - defaults to user's assigned module (or 'ongoing' for 'both')
  const defaultViewModule = featureFlags.currentModule === 'both' || featureFlags.currentModule === 'entry_to_role' 
    ? 'entry_to_role' as const 
    : 'ongoing' as const;
  const [activeViewModule, setActiveViewModule] = useState<'entry_to_role' | 'ongoing'>(defaultViewModule);

  // Mentor nudge system
  const {
    currentNudge,
    dismissNudge,
    engageNudge,
    muteMode,
    muteForToday,
    muteForWeek,
    setMuteMode
  } = useMentorNudge(
    copilot.journalEvents,
    copilot.station,
    copilot.stress,
    copilot.cloudNudgeState,
    copilot.saveNudgeState
  );

  const handleNudgeEngage = useCallback(() => {
    const mentorPrompt = engageNudge();
    if (mentorPrompt && currentNudge) {
      copilot.handleNudgeEngage(
        `היי, ראיתי את ההתראה שלך. ${currentNudge.actionLabel}.`,
        mentorPrompt
      );
    }
  }, [engageNudge, currentNudge, copilot]);

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Close sidebar when clicking outside on mobile
  const handleMainClick = useCallback(() => {
    if (window.innerWidth <= 768 && sidebarOpen) {
      setSidebarOpen(false);
    }
  }, [sidebarOpen]);

  const editingEvent = copilot.editingEventId ?
  copilot.journalEvents.find((e) => e.id === copilot.editingEventId) || null :
  null;

  // Show loading while checking mode
  if (featureFlags.isLoading) {
    return (
      <div data-ev-id="ev_4291952dfe" className="min-h-screen flex items-center justify-center bg-gray-100">
        <div data-ev-id="ev_37c095d8ea" className="text-gray-500">טוען...</div>
      </div>);

  }

  // Show expired screen if mode is invalid
  if (featureFlags.modeError) {
    return <ModeExpiredScreen reason={featureFlags.modeError} />;
  }

  // Require login - redirect to login page
  if (featureFlags.requiresLogin) {
    return (
      <div data-ev-id="ev_login_required" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div data-ev-id="ev_login_card" className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4 text-center">
          <div data-ev-id="ev_9219df9627" className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i data-ev-id="ev_2c0c67357f" className="fa-solid fa-user-lock text-2xl text-indigo-600" />
          </div>
          <h1 data-ev-id="ev_76b83f0ded" className="text-2xl font-bold text-gray-800 mb-2">ברוכים הבאים למנהל החדש</h1>
          <p data-ev-id="ev_c66239d981" className="text-gray-600 mb-6">יש להתחבר כדי להשתמש במערכת</p>
          <a data-ev-id="ev_69bceb6040"
          href="/login"
          className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors">

            <i data-ev-id="ev_bf07c43557" className="fa-solid fa-right-to-bracket" />
            התחברות
          </a>
          <p data-ev-id="ev_c9df597936" className="text-sm text-gray-500 mt-4">
            עדיין אין לך חשבון?
            <a data-ev-id="ev_ee8900b85e" href="/signup" className="text-indigo-600 hover:underline mr-1">הרשמה</a>
          </p>
        </div>
      </div>);

  }

  return (
    <div data-ev-id="ev_1863d8b981"
    dir="rtl"
    className="flex flex-col w-full h-dvh max-w-[1400px] mx-auto bg-white/40 backdrop-blur-sm shadow-[0_0_20px_rgba(0,0,0,0.05)] overflow-hidden">
      
      {/* Package Banner - shows current module for all users */}
      {featureFlags.currentModule && !featureFlags.isAdmin && (() => {
        const moduleLabels: Record<string, { name: string; icon: string; color: string }> = {
          entry_to_role: { name: 'כניסה לתפקיד', icon: 'fa-rocket', color: 'amber' },
          ongoing: { name: 'ניהול שוטף', icon: 'fa-compass', color: 'blue' },
          both: { name: 'ניהול שוטף + כניסה לתפקיד', icon: 'fa-layer-group', color: 'purple' }
        };
        const moduleInfo = moduleLabels[featureFlags.currentModule];
        if (!moduleInfo) return null;
        const colorMap: Record<string, {bg: string;border: string;text: string;icon: string;}> = {
          amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: 'text-amber-600' },
          blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'text-blue-600' },
          purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'text-purple-600' }
        };
        const colors = colorMap[moduleInfo.color] || colorMap.amber;
        return (
          <div data-ev-id="ev_package_banner" className={`${colors.bg} border-b ${colors.border} px-3 py-1.5 flex items-center justify-between`}>
            <div data-ev-id="ev_pkg_info" className="flex items-center gap-2">
              <i data-ev-id="ev_6c5ee10cc4" className={`fa-solid ${moduleInfo.icon} ${colors.icon} text-sm`} />
              <span data-ev-id="ev_715fafe8a8" className={`${colors.text} text-sm font-medium`}>חבילת {moduleInfo.name}</span>
            </div>
          </div>);

      })()}
      
      {/* Global Preview Mode Banner - above everything including modals */}
      {featureFlags.isPreviewMode &&
      <div data-ev-id="ev_ff73f4cadf" className="fixed top-0 left-0 right-0 bg-purple-600 text-white px-4 py-2 flex items-center justify-between z-[3000]">
          <div data-ev-id="ev_037775dcc5" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            <span data-ev-id="ev_e898d1d773" className="text-sm font-medium">מצב תצוגה מקדימה פעיל — את רואה מה הנסיין יראה</span>
          </div>
          <button data-ev-id="ev_1f94ef76df"
        onClick={featureFlags.exitPreview}
        className="flex items-center gap-1 text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-colors">
            <X className="w-4 h-4" />
            צא מתצוגה מקדימה
          </button>
        </div>
      }
      
      <div data-ev-id="ev_7af8f80611" className="flex flex-1 min-h-0">

      {/* Sidebar */}
      <Sidebar
          isOpen={sidebarOpen}
          stress={copilot.stress}
          priorities={copilot.priorities}
          station={copilot.station}
          journalEvents={copilot.journalEvents}
          observations={copilot.observations}
          suggestedFocuses={copilot.suggestedFocuses}
          onStressChange={copilot.handleStressChange}
          onTogglePriority={copilot.togglePriority}
          onDeletePriority={copilot.deletePriority}
          onAddPriority={(text) => copilot.addPriority(text, null)}
          onOpenDashboard={() => copilot.setShowInsights(true)}
          onDismissSuggestion={copilot.dismissSuggestion}
          onOpenObservationModal={() => copilot.setShowObservationModal(true)}
          // Feature flags
          isFeatureEnabled={featureFlags.isFeatureEnabled}
          isAdmin={featureFlags.isAdmin}
          isAdminView={featureFlags.isAdminView}
          onOpenAdminPanel={() => setShowAdminPanel(true)}
          // Module system
          currentModule={featureFlags.currentModule}
          currentTier={featureFlags.currentTier}
          activeViewModule={activeViewModule}
          onViewModuleChange={setActiveViewModule}
          onClose={closeSidebar} />



      {/* Main Chat Area */}
      <main data-ev-id="ev_b72948fb5d"
        className="flex-grow flex flex-col bg-chat-bg relative min-w-0"
        onClick={handleMainClick}>

        <ChatHeader
            isSimulator={copilot.isSimulator}
            onMenuToggle={handleMenuToggle}
            onOpenSimulator={() => copilot.setShowSimulator(true)}
            onOpenInsights={() => copilot.setShowInsights(true)}
            onOpenJournal={() => copilot.setShowJournal(true)}
            onLogEvent={copilot.logCurrentEvent}
            onOpenSettings={() => copilot.setShowSettings(true)}
            onExitSimulation={copilot.exitSimulation}
            onSaveSimulation={copilot.summarizeAndSaveSimulation}
            onNewChat={() => {
              if (copilot.uiMessages.length <= 1 || confirm('להתחיל שיחה חדשה? השיחה הנוכחית תימחק.')) {
                copilot.startConversation();
              }
            }}
            syncIndicator={
            <SyncIndicator
              status={copilot.syncStatus}
              errorMessage={copilot.lastSyncError}
              onRetry={copilot.retrySync} />
            }
            isFeatureEnabled={featureFlags.isFeatureEnabled} />


        {/* Mentor Nudge Banner - DISABLED until further notice
                   {currentNudge && !copilot.isSimulator && (
                    <NudgeBanner
                      nudge={currentNudge}
                      onEngage={handleNudgeEngage}
                      onDismiss={dismissNudge}
                      onMuteToday={muteForToday}
                      onMuteWeek={muteForWeek}
                    />
                   )}
                   */}


        <ChatMessages
            messages={copilot.uiMessages}
            isLoading={copilot.isLoading}
            isSimulator={copilot.isSimulator}
            onUpdateMessage={copilot.updateMessage} />


        {/* Quick replies - help type buttons visible throughout conversation */}
        {!copilot.isSimulator &&
          <QuickReplies
            onSelect={copilot.handleQuickReply}
            disabled={copilot.isLoading}
            replies={HELP_TYPE_REPLIES}
            variant="help-type" />
          }

        <ChatInput
            onSubmit={copilot.handleUserInput}
            disabled={copilot.isLoading} />

        {/* Mobile FAB for new chat */}
        <NewChatFAB
            isSimulator={copilot.isSimulator}
            onClick={() => {
              if (copilot.uiMessages.length <= 1 || confirm('להתחיל שיחה חדשה? השיחה הנוכחית תימחק.')) {
                copilot.startConversation();
              }
            }} />

      </main>

      {/* Modals */}
      <SettingsModal
          isOpen={copilot.showSettings}
          onClose={() => copilot.setShowSettings(false)}
          apiKey={copilot.apiKey}
          selectedModel={copilot.selectedModel}
          onSave={copilot.saveSettings}
          nudgeMuteMode={muteMode}
          onNudgeMuteModeChange={setMuteMode} />


      <LoadingModal
          isOpen={!!copilot.loadingMessage}
          message={copilot.loadingMessage} />


      <SimulatorModal
          isOpen={copilot.showSimulator}
          onClose={() => copilot.setShowSimulator(false)}
          onStartSimulation={(moduleName) =>
          copilot.startSimulation(moduleName as keyof typeof SIMULATION_MODULES)
          }
          isSimulationEnabled={featureFlags.isSimulationEnabled} />

      <JournalModal
          isOpen={copilot.showJournal}
          onClose={() => copilot.setShowJournal(false)}
          events={copilot.journalEvents}
          insightReports={copilot.insightReports}
          getUniqueTags={copilot.getUniqueTags}
          onEdit={(id) => {
            copilot.setEditingEventId(id);
            copilot.setShowEditModal(true);
          }}
          onDelete={copilot.deleteEvent}
          onResume={copilot.resumeEvent}
          onOpenManualEvent={() => copilot.setShowManualEventModal(true)}
          onDiscussInsight={(content) => {
            copilot.handleUserInput(`קראתי את דוח התובנות שלי, ואני רוצה להתייעץ. הנה הדוח:\n\n${content}`);
          }}
          onToggleEventTask={copilot.toggleEventTask}
          onGenerateInsights={copilot.generateInsights}
          onAddManualInsight={copilot.addManualInsight}
          insightsLoading={copilot.insightsLoading} />


      <Dashboard
          isOpen={copilot.showInsights}
          onClose={() => copilot.setShowInsights(false)}
          events={copilot.journalEvents} />


      <EditEventModal
          isOpen={copilot.showEditModal}
          onClose={() => {
            copilot.setShowEditModal(false);
            copilot.setEditingEventId(null);
          }}
          event={editingEvent}
          getUniqueTags={copilot.getUniqueTags}
          onSave={copilot.editEvent} />


      <ManualEventModal
          isOpen={copilot.showManualEventModal}
          onClose={() => copilot.setShowManualEventModal(false)}
          getUniqueTags={copilot.getUniqueTags}
          onSave={copilot.addManualEvent} />

      {/* Migration Modal */}
      <MigrationModal
          isOpen={copilot.showMigrationModal}
          onMigrate={copilot.handleMigrate}
          onStartFresh={copilot.handleStartFresh}
          messageCount={copilot.pendingMigration?.messages.filter((m) => m.sender === 'user').length ?? 0}
          eventCount={copilot.pendingMigration?.journalEvents.length ?? 0}
          priorityCount={copilot.pendingMigration?.priorities.length ?? 0} />

      
      {/* Observation Modal */}
      <ObservationModal
          isOpen={copilot.showObservationModal}
          onClose={() => copilot.setShowObservationModal(false)}
          observations={copilot.observations}
          onAdd={copilot.addObservation}
          onDelete={copilot.deleteObservation} />

      {/* Admin Panel - only visible in admin view */}
      {featureFlags.isAdminView &&
        <AdminPanel
          isOpen={showAdminPanel}
          onClose={() => setShowAdminPanel(false)}
          onPreview={featureFlags.previewMode}
          isPreviewMode={featureFlags.isPreviewMode}
          onExitPreview={featureFlags.exitPreview} />
        }

      </div>
    </div>);

}