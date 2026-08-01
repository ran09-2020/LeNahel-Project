import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Menu, ArrowRight, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { ProgressDashboard, OutputWorkspace, OutputsSummary, EntrySidebar, WelcomeModal } from '@/components/EntryToRole';
import { QuestionsBankModal } from '@/components/Modal/QuestionsBankModal';
import { ModeExpiredScreen } from '@/components/Admin/ModeExpiredScreen';
import { useTheme } from '@/hooks/useTheme';

export default function EntryToRolePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const featureFlags = useFeatureFlags();
  useTheme('theme-entry');

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeOutputId, setActiveOutputId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'summary'>('dashboard');
  const [isQuestionsBankModalOpen, setIsQuestionsBankModalOpen] = useState(false);

  const handleMenuToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleOpenOutput = useCallback((outputId: string) => {
    setActiveOutputId(outputId);
  }, []);

  const handleCloseOutput = useCallback(() => {
    setActiveOutputId(null);
  }, []);

  const handleNavigateOutput = useCallback((outputId: string) => {
    setActiveOutputId(outputId);
  }, []);

  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    if (user?.id) {
      const hasSeen = localStorage.getItem(`has_seen_welcome_modal_${user.id}`);
      if (!hasSeen) {
        setShowWelcomeModal(true);
      }
    }
  }, [user?.id]);

  const handleCloseWelcomeModal = useCallback((dontShowAgain: boolean) => {
    setShowWelcomeModal(false);
    if (dontShowAgain && user?.id) {
      localStorage.setItem(`has_seen_welcome_modal_${user.id}`, 'true');
    }
  }, [user?.id]);

  // Show loading while checking mode
  if (featureFlags.isLoading) {
    return (
      <div data-ev-id="ev_c18f749b78" className="min-h-screen flex items-center justify-center bg-gray-100">
        <div data-ev-id="ev_971ceacbc0" className="text-gray-500">טוען...</div>
      </div>);

  }

  // Show expired screen if mode is invalid
  if (featureFlags.modeError) {
    return <ModeExpiredScreen reason={featureFlags.modeError} />;
  }

  // Check if user has access to entry_to_role module
  const hasAccess = featureFlags.currentModule === 'entry_to_role' || featureFlags.currentModule === 'both';

  if (!hasAccess) {
    return (
      <div data-ev-id="ev_795311f374" className="min-h-screen flex flex-col items-center justify-center bg-gray-100 gap-4">
        <div data-ev-id="ev_426deccff3" className="text-gray-500 text-lg">אין לך גישה למודול זה</div>
        <button data-ev-id="ev_2f0e352cb9"
        onClick={() => navigate('/')}
        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2">

          <ArrowRight className="w-4 h-4" />
          חזרה לדף הבית
        </button>
      </div>);

  }

  return (
    <div data-ev-id="ev_5b9ab4bc52" className="flex h-[100dvh] overflow-hidden bg-background">
      <EntrySidebar 
        sidebarOpen={sidebarOpen} 
        closeSidebar={closeSidebar} 
        onOpenQuestionsBank={() => setIsQuestionsBankModalOpen(true)}
      />
      
      {/* Main Content */}
      <main data-ev-id="ev_b48790acec" className="flex-1 flex flex-col min-w-0">
        {/* Header & View Tabs */}
        <header data-ev-id="ev_470ee5f1e8" className="bg-gradient-to-l from-primary/10 to-primary/5 flex flex-col border-b border-border transition-all">
          <div className={`px-4 flex justify-between ${activeOutputId ? 'py-2 items-center' : 'pt-3 items-start'}`}>
            <div data-ev-id="ev_f7d069c346" className={`flex gap-3 ${activeOutputId ? 'items-center' : 'items-start'}`}>
              <button data-ev-id="ev_5e86d75983"
              onClick={handleMenuToggle}
              className={`md:hidden p-2 rounded-lg hover:bg-muted ${activeOutputId ? '' : 'mt-1'}`}>
                <Menu className="w-5 h-5 text-primary" />
              </button>
              <div className="flex flex-col items-start gap-1">
                <div data-ev-id="ev_3762c4a48f" className="cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')} title="חזרה לתפריט הראשי">
                  <h1 data-ev-id="ev_cebccb2f74" className={`font-bold text-foreground transition-all ${activeOutputId ? 'text-lg' : 'text-2xl'}`}>להכנס נכון</h1>
                  {!activeOutputId && (
                    <>
                      <p data-ev-id="ev_912836566d" className="text-sm text-muted-foreground mt-0.5">מסלול ליווי למנהלים חדשים</p>
                      <p className="text-xs text-muted-foreground/70 hidden sm:block">מאת: ד"ר זיו גלעד ורענן ארבל</p>
                    </>
                  )}
                </div>
                {!activeOutputId && (
                  <button 
                    onClick={() => setShowWelcomeModal(true)}
                    className="mt-1 px-3 py-1 text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 rounded-md transition-colors border border-primary/20"
                  >
                    פתיח והנחיות עבודה
                  </button>
                )}
              </div>
            </div>
            
            {featureFlags.currentModule === 'both' &&
            <button data-ev-id="ev_4743539fbf"
            onClick={() => navigate('/menu/hybrid')}
            className={`px-3 py-1.5 text-sm border border-primary/20 bg-white/50 rounded-lg hover:bg-white flex items-center gap-2 text-primary ${activeOutputId ? 'scale-90 origin-left' : ''}`}>
              <span data-ev-id="ev_4587402be3" className="hidden sm:inline">ניהול שוטף</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            }
          </div>

          {/* View Tabs integrated into header */}
          {!activeOutputId &&
          <div data-ev-id="ev_b199ca9c6b" className="px-4 flex gap-6 mt-4">
              <button data-ev-id="ev_2e5f74dc57"
            onClick={() => setActiveView('dashboard')}
            className={`pb-2.5 px-1 text-sm font-medium transition-colors border-b-2 ${
            activeView === 'dashboard' ?
            'border-primary text-primary' :
            'border-transparent text-muted-foreground hover:text-foreground border-b-transparent hover:border-border'}`
            }>
                דשבורד התקדמות
              </button>
              <button data-ev-id="ev_b1e0ebc83b"
            onClick={() => setActiveView('summary')}
            className={`pb-2.5 px-1 text-sm font-medium transition-colors border-b-2 ${
            activeView === 'summary' ?
            'border-primary text-primary' :
            'border-transparent text-muted-foreground hover:text-foreground border-b-transparent hover:border-border'}`
            }>
                סיכום תוצרים
              </button>
          </div>
          }
        </header>

        {/* Content Area */}
        <div data-ev-id="ev_1808eb8a9b" className="flex-1 overflow-auto">
          {activeOutputId ? (
            <OutputWorkspace
              outputId={activeOutputId}
              onClose={handleCloseOutput}
              onNavigate={handleNavigateOutput}
              onOpenQuestionsBank={() => setIsQuestionsBankModalOpen(true)}
            />
          ) : activeView === 'summary' ? (
            <OutputsSummary />
          ) : (
            <ProgressDashboard onOpenOutput={handleOpenOutput} />
          )}
        </div>
      </main>
      
      <WelcomeModal 
        isOpen={showWelcomeModal}
        onClose={handleCloseWelcomeModal}
      />
      {isQuestionsBankModalOpen && (
        <QuestionsBankModal onClose={() => setIsQuestionsBankModalOpen(false)} />
      )}
    </div>
  );
}