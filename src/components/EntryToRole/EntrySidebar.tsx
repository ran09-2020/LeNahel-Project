import { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronDown, ChevronUp, Link as LinkIcon, BookOpen, Plus, Trash2, Edit2, ArrowRight, X, LogOut, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import {
  type OutputStatus,
} from '@/hooks/useStationOutputsConfig';
import { useStationOutputsConfig } from '@/hooks/useStationOutputsConfig';
import { Json } from '@/integrations/supabase/types';
import { useLocation, useNavigate } from 'react-router';
import { ActionPlanModal } from './ActionPlanModal';

interface EntrySidebarProps {
  sidebarOpen: boolean;
  closeSidebar: () => void;
  onOpenQuestionsBank?: () => void;
}

interface Note {
  id: string;
  title: string;
  text: string;
}

interface CustomLink {
  id: string;
  title: string;
  url: string;
}

export function EntrySidebar({ sidebarOpen, closeSidebar, onOpenQuestionsBank }: EntrySidebarProps) {
  const { user } = useAuth();
  const { STATIONS, OUTPUTS } = useStationOutputsConfig();
  const location = useLocation();
  const navigate = useNavigate();
  const isHybrid = location.pathname.includes('/hybrid');
  
  // Progress states
  const [completedOutputsCount, setCompletedOutputsCount] = useState(0);
  const [completedToolsCount, setCompletedToolsCount] = useState(0);
  const [completedStationsCount, setCompletedStationsCount] = useState(0);
  
  // Accordion states
  const [notepadOpen, setNotepadOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  
  // Notes state
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Links state
  const [links, setLinks] = useState<CustomLink[]>([]);
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [isAddingLink, setIsAddingLink] = useState(false);

  // Action Plan
  const [showActionPlanModal, setShowActionPlanModal] = useState(false);

  const fetchSidebarData = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('station_outputs')
        .select('output_id, status, content')
        .eq('user_id', user.id);

      if (error) throw error;
      
      const safeData = data || [];
      
      // Load Notepad
      const notepadData = safeData.find(d => d.output_id === 'user_notepad');
      if (notepadData && notepadData.content && typeof notepadData.content === 'object') {
        if (Array.isArray((notepadData.content as any).notes)) {
          setNotes((notepadData.content as any).notes);
        } else if ('text' in (notepadData.content as any)) {
          // Migrate old single note
          setNotes([{ id: Date.now().toString(), title: 'פתק ראשון', text: (notepadData.content as any).text }]);
        }
      }

      // Load Links
      const linksData = safeData.find(d => d.output_id === 'user_links');
      if (linksData && linksData.content && typeof linksData.content === 'object' && Array.isArray((linksData.content as any).links)) {
        setLinks((linksData.content as any).links);
      } else {
        // Defaults
        setLinks([
          { id: '1', title: 'חוזר מנכ"ל', url: 'https://cms.education.gov.il/EducationCMS/Units/HozerMancal' },
          { id: '2', title: 'פורטל עובדי הוראה', url: 'https://portnet.education.gov.il/irj/portal' }
        ]);
      }
      
      setIsLoaded(true);

      // Calculate Progress
      const outputsCompleted = new Set(
        safeData.filter(d => d.status === 'complete' && d.output_id !== 'user_notepad' && d.output_id !== 'user_links' && d.output_id !== 'summary_insights').map(d => d.output_id)
      );
      
      setCompletedOutputsCount(outputsCompleted.size);

      // Calculate Tools
      const uniqueTools = Array.from(new Set(OUTPUTS.map(o => o.toolId)));
      let toolsDone = 0;
      uniqueTools.forEach(toolId => {
        const toolOutputs = OUTPUTS.filter(o => o.toolId === toolId);
        const isToolDone = toolOutputs.every(o => outputsCompleted.has(o.id));
        if (isToolDone && toolOutputs.length > 0) toolsDone++;
      });
      setCompletedToolsCount(toolsDone);

      // Calculate Stations
      let stationsDone = 0;
      STATIONS.forEach(station => {
        const stationOutputs = OUTPUTS.filter(o => o.stationId === station.id);
        const isStationDone = stationOutputs.every(o => outputsCompleted.has(o.id));
        if (isStationDone && stationOutputs.length > 0) stationsDone++;
      });
      setCompletedStationsCount(stationsDone);

    } catch (err) {
      console.error('Error fetching sidebar data:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchSidebarData();
  }, [fetchSidebarData]);

  // Save notes to cloud
  const saveNotesToCloud = async (currentNotes: Note[]) => {
    if (!user) return;
    setIsSavingNote(true);
    try {
      await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'user_notepad',
          station_id: 1, 
          tool_id: 1, 
          status: 'complete' as OutputStatus,
          content: { notes: currentNotes } as Json,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,output_id' });
    } catch (err) {
      console.error('Error saving notepad:', err);
    } finally {
      setIsSavingNote(false);
    }
  };

  // Auto-save active note
  useEffect(() => {
    if (!isLoaded || !user || !activeNoteId) return;
    const timer = setTimeout(() => {
      saveNotesToCloud(notes);
    }, 1500);
    return () => clearTimeout(timer);
  }, [notes, activeNoteId, isLoaded, user]);

  const handleAddNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'רשימה חדשה',
      text: ''
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    setActiveNoteId(newNote.id);
    saveNotesToCloud(updated);
  };

  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('למחוק רשימה זו?')) return;
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    if (activeNoteId === id) setActiveNoteId(null);
    saveNotesToCloud(updated);
  };

  const updateActiveNote = (updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, ...updates } : n));
  };

  // Save links to cloud
  const saveLinksToCloud = async (currentLinks: CustomLink[]) => {
    if (!user) return;
    try {
      await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'user_links',
          station_id: 1, 
          tool_id: 1, 
          status: 'complete' as OutputStatus,
          content: { links: currentLinks } as Json,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,output_id' });
    } catch (err) {
      console.error('Error saving links:', err);
    }
  };

  const handleAddLink = () => {
    if (!newLinkTitle.trim() || !newLinkUrl.trim()) return;
    let url = newLinkUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    const newLink: CustomLink = {
      id: Date.now().toString(),
      title: newLinkTitle.trim(),
      url: url
    };
    const updated = [...links, newLink];
    setLinks(updated);
    setNewLinkTitle('');
    setNewLinkUrl('');
    setIsAddingLink(false);
    saveLinksToCloud(updated);
  };

  const handleDeleteLink = (id: string) => {
    if (!confirm('למחוק קישור זה?')) return;
    const updated = links.filter(l => l.id !== id);
    setLinks(updated);
    saveLinksToCloud(updated);
  };

  const totalOutputs = OUTPUTS.length;
  const totalTools = Array.from(new Set(OUTPUTS.map(o => o.toolId))).length;
  const totalStations = STATIONS.length;
  const activeNote = notes.find(n => n.id === activeNoteId);

  return (
    <>
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`w-80 md:w-64 shrink-0 min-h-0 bg-card border-r flex flex-col transition-transform duration-300
          max-md:fixed max-md:top-0 max-md:right-0 max-md:bottom-0 max-md:w-[85vw] max-md:z-50 max-md:bg-background
          ${sidebarOpen ? 'max-md:translate-x-0' : 'max-md:translate-x-full'}`}
      >
        <div className="p-4 bg-primary text-white text-center relative">
          <button 
            onClick={closeSidebar}
            className="md:hidden absolute top-4 left-4 p-1 hover:bg-white/20 rounded-md transition-colors"
            title="סגור תפריט"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-xl">לנהל.פלוס</h2>
          <p className="text-sm font-medium mt-1 truncate" title={user?.user_metadata?.full_name || 'משתמש'}>
            {user?.user_metadata?.full_name || 'מנהל מחובר'}
          </p>
          <p className="text-xs opacity-70 mt-0.5 truncate">{user?.email}</p>
          
          {isHybrid && (
            <button
              onClick={() => navigate('/menu/hybrid')}
              className="mt-4 w-full px-3 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-medium border border-white/30"
            >
              <span>לתצוגת ניהול שוטף</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex-1 min-h-0 p-2 overflow-y-auto space-y-2">
          
          {/* Progress Section */}
          <div>
            <div className="text-sm font-bold text-muted-foreground mb-2 flex items-center justify-between">
              ציר ההתקדמות
            </div>
            <div className="space-y-1">
              
              {/* Stations Progress */}
              <div className="bg-muted/30 p-2 px-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1 text-sm font-medium">
                  <span>{completedStationsCount} מתוך {totalStations} תחנות</span>
                  <span className="text-primary">{Math.round((completedStationsCount / totalStations) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${(completedStationsCount / totalStations) * 100}%` }}
                  />
                </div>
              </div>

              {/* Tools Progress */}
              <div className="bg-muted/30 p-2 px-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1 text-sm font-medium">
                  <span>{completedToolsCount} מתוך {totalTools} כלים</span>
                  <span className="text-amber-500">{Math.round((completedToolsCount / totalTools) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-2 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${(completedToolsCount / totalTools) * 100}%` }}
                  />
                </div>
              </div>

              {/* Outputs Progress */}
              <div className="bg-muted/30 p-2 px-3 rounded-lg border border-border/50">
                <div className="flex justify-between items-center mb-1 text-sm font-medium">
                  <span>{completedOutputsCount} מתוך {totalOutputs} תוצרים</span>
                  <span className="text-emerald-500">{Math.round((completedOutputsCount / totalOutputs) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${(completedOutputsCount / totalOutputs) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-border/50" />

          {/* Notepad Section */}
          <div className="flex flex-col gap-2 px-1">
            <button
              onClick={() => setNotepadOpen(!notepadOpen)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-indigo-600 transition-colors text-right w-full"
            >
              <BookOpen className="w-4 h-4" />
              פנקס רשימות
            </button>
            
            {notepadOpen && (
              <div className="bg-white rounded-lg border border-indigo-100 relative flex flex-col mt-1 shadow-sm overflow-hidden">
                {activeNoteId && activeNote ? (
                  <div className="p-3 flex flex-col h-64">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-indigo-50">
                      <button 
                        onClick={() => setActiveNoteId(null)}
                        className="text-muted-foreground hover:text-indigo-600 p-1"
                        title="חזרה לרשימות"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <input
                        value={activeNote.title}
                        onChange={(e) => updateActiveNote({ title: e.target.value })}
                        className="flex-1 bg-transparent border-0 font-bold text-indigo-900 focus:ring-0 p-0 text-sm placeholder:text-muted-foreground/50"
                        placeholder="כותרת הרשימה..."
                      />
                    </div>
                    <textarea
                      value={activeNote.text}
                      onChange={(e) => updateActiveNote({ text: e.target.value })}
                      placeholder="הקלד כאן... הכל נשמר אוטומטית לענן."
                      className="flex-1 resize-none bg-transparent border-0 focus:ring-0 p-1 text-sm text-foreground leading-relaxed placeholder:text-muted-foreground/60"
                    />
                    <div className="flex items-center justify-end mt-2 pt-2 border-t border-indigo-50 text-xs text-muted-foreground">
                      {isSavingNote ? (
                        <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> שומר...</span>
                      ) : (
                        <span>נשמר בענן</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto">
                    <button 
                      onClick={() => {
                        handleAddNote();
                      }}
                      className="w-full text-right p-3 hover:bg-indigo-50/50 transition-colors flex items-center gap-2 text-sm font-medium text-indigo-600 border-b border-indigo-50"
                    >
                      <Plus className="w-4 h-4" />
                      רשימה חדשה
                    </button>
                    {notes.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        אין פתקים.
                      </div>
                    ) : (
                      <ul className="divide-y divide-indigo-50">
                        {notes.map(note => (
                          <li key={note.id}>
                            <button
                              onClick={() => setActiveNoteId(note.id)}
                              className="w-full text-right p-3 hover:bg-indigo-50/50 transition-colors flex items-center justify-between group"
                            >
                              <div className="flex-1 truncate text-sm font-medium text-indigo-900 pr-2">
                                {note.title || 'ללא כותרת'}
                              </div>
                              <div 
                                onClick={(e) => handleDeleteNote(note.id, e)}
                                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                title="מחיקה"
                              >
                                <Trash2 className="w-4 h-4" />
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Links Section */}
          <div className="flex flex-col gap-2 px-1">
            <button
              onClick={() => setLinksOpen(!linksOpen)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors text-right w-full"
            >
              <LinkIcon className="w-4 h-4" />
              קישורים אישיים
            </button>
            
            {linksOpen && (
              <div className="bg-white rounded-lg border border-slate-100 p-3 mt-1 shadow-sm flex flex-col gap-3">
                
                {isAddingLink ? (
                  <div className="bg-slate-50 p-3 rounded-lg border space-y-2">
                    <input
                      type="text"
                      placeholder="כותרת (למשל: יומן בית הספר)"
                      value={newLinkTitle}
                      onChange={e => setNewLinkTitle(e.target.value)}
                      className="w-full text-sm p-2 rounded border focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <input
                      type="text"
                      placeholder="כתובת אינטרנט (URL)"
                      value={newLinkUrl}
                      onChange={e => setNewLinkUrl(e.target.value)}
                      className="w-full text-sm p-2 rounded border focus:border-primary focus:ring-1 focus:ring-primary text-left"
                      dir="ltr"
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleAddLink}
                        disabled={!newLinkTitle.trim() || !newLinkUrl.trim()}
                        className="flex-1 bg-primary text-white text-xs py-1.5 rounded hover:bg-primary/90 transition-colors disabled:opacity-50"
                      >
                        שמור קישור
                      </button>
                      <button
                        onClick={() => setIsAddingLink(false)}
                        className="flex-1 bg-white text-slate-600 border text-xs py-1.5 rounded hover:bg-slate-50 transition-colors"
                      >
                        ביטול
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingLink(true)}
                    className="w-full text-right p-2 hover:bg-slate-50 transition-colors flex items-center gap-2 text-sm font-medium text-primary rounded-lg border border-dashed border-slate-200"
                  >
                    <Plus className="w-4 h-4" />
                    קישור חדש
                  </button>
                )}

                {links.length > 0 && (
                  <ul className="space-y-2 mt-1">
                    {links.map((link) => (
                      <li key={link.id} className="group flex items-center justify-between gap-2 text-sm bg-slate-50 p-2 rounded-lg border border-slate-100 hover:border-slate-300 transition-colors">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-slate-700 hover:text-primary transition-colors flex items-center gap-2 flex-1 truncate"
                          title={link.url}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                          <span className="truncate">{link.title}</span>
                        </a>
                        <button
                          onClick={() => handleDeleteLink(link.id)}
                          className="text-slate-400 hover:text-red-500 p-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                          title="מחק קישור"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Questions Bank Button */}
          {onOpenQuestionsBank && (
            <div className="flex flex-col gap-2 px-1 mb-2">
              <button 
                onClick={onOpenQuestionsBank}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-amber-600 transition-colors text-right w-full"
              >
                <span className="text-base leading-none">💡</span>
                מאגר שאלות לשיחות למידה
              </button>
            </div>
          )}

          {/* Action Plan Button - only show if there's enough progress */}
          {completedOutputsCount >= 25 && (
            <div className="flex flex-col gap-2 px-1 mt-2 mb-2 pt-2 border-t border-border/30">
              <button 
                onClick={() => setShowActionPlanModal(true)}
                className="flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors text-right w-full bg-primary/10 p-2 rounded-lg"
              >
                <span className="text-base leading-none">🧠</span>
                מחולל תוכנית 100 הימים
              </button>
            </div>
          )}

        </div>
        
        {/* Sidebar Footer */}
        <div className="mt-auto p-4 border-t border-border/50 bg-muted/10 flex flex-col gap-3">
          <button
            onClick={async () => {
              if (confirm('האם אתה בטוח שברצונך לאפס את כל הנתונים וההתקדמות? פעולה זו אינה הפיכה.')) {
                await supabase.from('station_outputs').delete().eq('user_id', user?.id);
                window.location.reload();
              }
            }}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            איפוס נתונים
          </button>

          <button 
            onClick={async () => {
              await supabase.auth.signOut();
            }}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            יציאה מהמערכת
          </button>
        </div>
      </aside>
      
      {showActionPlanModal && (
        <ActionPlanModal onClose={() => setShowActionPlanModal(false)} />
      )}
    </>
  );
}
