import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Menu, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { ProgressDashboard, OutputWorkspace, OutputsSummary } from '@/components/EntryToRole';
import { Sidebar } from '@/components/Sidebar';
import { ModeExpiredScreen } from '@/components/Admin/ModeExpiredScreen';

export default function EntryToRolePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const featureFlags = useFeatureFlags();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeOutputId, setActiveOutputId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'summary'>('dashboard');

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
    <div data-ev-id="ev_5b9ab4bc52" className="flex min-h-screen bg-background">
      {/* Main Content */}
      <main data-ev-id="ev_b48790acec" className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header data-ev-id="ev_470ee5f1e8" className="bg-card border-b px-4 py-3 flex items-center justify-between">
          <div data-ev-id="ev_f7d069c346" className="flex items-center gap-3">
            <button data-ev-id="ev_5e86d75983"
            onClick={handleMenuToggle}
            className="md:hidden p-2 rounded-lg hover:bg-muted">

              <Menu className="w-5 h-5" />
            </button>
            <div data-ev-id="ev_3762c4a48f" className="cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate('/')} title="חזרה לתפריט הראשי">
              <h1 data-ev-id="ev_cebccb2f74" className="font-bold text-lg text-foreground">כניסה לתפקיד</h1>
              <p data-ev-id="ev_912836566d" className="text-sm text-muted-foreground">מסלול ליווי למנהלים חדשים</p>
            </div>
          </div>
          
                    {featureFlags.currentModule === 'both' &&
          <button data-ev-id="ev_4743539fbf"
          onClick={() => navigate('/menu/hybrid')}
          className="px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-muted flex items-center gap-2">

            <span data-ev-id="ev_4587402be3">ניהול שוטף</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          }
        </header>

        {/* View Tabs */}
        {!activeOutputId &&
        <div data-ev-id="ev_b199ca9c6b" className="bg-card border-b px-4 py-2 flex gap-2">
            <button data-ev-id="ev_2e5f74dc57"
          onClick={() => setActiveView('dashboard')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          activeView === 'dashboard' ?
          'bg-amber-500 text-white' :
          'text-muted-foreground hover:bg-muted'}`
          }>

              דשבורד התקדמות
            </button>
            <button data-ev-id="ev_b1e0ebc83b"
          onClick={() => setActiveView('summary')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          activeView === 'summary' ?
          'bg-amber-500 text-white' :
          'text-muted-foreground hover:bg-muted'}`
          }>

              סיכום תוצרים
            </button>
          </div>
        }

        {/* Content Area */}
        <div data-ev-id="ev_1808eb8a9b" className="flex-1 overflow-auto">
          {activeOutputId ? (
            <OutputWorkspace
              outputId={activeOutputId}
              onClose={handleCloseOutput}
              onNavigate={handleNavigateOutput}
            />
          ) : activeView === 'summary' ? (
            <OutputsSummary />
          ) : (
            <ProgressDashboard onOpenOutput={handleOpenOutput} />
          )}
        </div>
      </main>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen &&
      <div data-ev-id="ev_727f84a718"
      className="fixed inset-0 bg-black/50 z-40 md:hidden"
      onClick={closeSidebar} />

      }

      {/* Simplified Sidebar for Entry to Role */}
      <aside data-ev-id="ev_dbd276da0b"
      className={`w-72 shrink-0 bg-card border-r flex flex-col transition-transform duration-300
          max-md:fixed max-md:top-0 max-md:right-0 max-md:bottom-0 max-md:w-[75vw] max-md:z-50 max-md:bg-background
          ${sidebarOpen ? 'max-md:translate-x-0' : 'max-md:translate-x-full'}`}>

        <div data-ev-id="ev_864a6cd693" className="p-4 bg-primary text-white">
          <h2 data-ev-id="ev_83db85997c" className="font-bold text-xl">לנהל.פלוס</h2>
          <p data-ev-id="ev_f5ccb91eb7" className="text-sm opacity-80">מודול כניסה לתפקיד</p>
        </div>
        
        <div data-ev-id="ev_f688357746" className="flex-1 p-4 overflow-auto">
          <div data-ev-id="ev_e8a754c1ed" className="text-sm text-muted-foreground mb-2">התקדמות מהירה</div>
          <ul data-ev-id="ev_41adc145f3" className="flex flex-col gap-1 text-sm">
            <li data-ev-id="ev_58a0bd51e9" className="p-2 rounded bg-muted/50">✅ 7 תחנות</li>
            <li data-ev-id="ev_344c61b864" className="p-2 rounded bg-muted/50">✅ 9 כלים</li>
            <li data-ev-id="ev_55bce499ae" className="p-2 rounded bg-muted/50">✅ 30 תוצרים</li>
          </ul>
        </div>

        {user &&
        <div data-ev-id="ev_60185c0ec6" className="p-4 border-t text-sm text-muted-foreground">
            {user.email}
          </div>
        }
      </aside>
    </div>);

}