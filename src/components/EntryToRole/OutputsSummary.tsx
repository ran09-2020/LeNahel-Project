import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  Circle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Save,
  X,
  Trash2,
  Star,
  Search,
  Lightbulb,
  Target,
} from 'lucide-react';
import { ExportButton } from './ExportButton';
import { analyzeAllOutputs } from '@/lib/gemini';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useGenderedText } from '@/hooks/useGenderedText';
import { type OutputStatus } from '@/hooks/useStationOutputsConfig';
import { useStationOutputsConfig } from '@/hooks/useStationOutputsConfig';

interface UserOutput {
  output_id: string;
  status: OutputStatus;
  content: Record<string, unknown>;
}

interface SavedInsight {
  id: string;
  date: string;
  content: string;
}

interface OutputsSummaryProps {
  onOpenOutput?: (outputId: string) => void;
}

export function OutputsSummary({ onOpenOutput }: OutputsSummaryProps) {
  const { user } = useAuth();
  const { g, userGender } = useGenderedText();
  const { STATIONS, OUTPUTS, getOutputsByStation, getStationById } = useStationOutputsConfig();
  const [userOutputs, setUserOutputs] = useState<Map<string, UserOutput>>(new Map());
  const [expandedOutputs, setExpandedOutputs] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [savedInsights, setSavedInsights] = useState<SavedInsight[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedInsights, setExpandedInsights] = useState<Set<string>>(new Set());

  const loadUserOutputs = useCallback(async () => {
    if (!supabase || !user?.id) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.
      from('station_outputs').
      select('output_id, status, content').
      eq('user_id', user.id);

      if (error) throw error;

      const outputsMap = new Map<string, UserOutput>();
      (data ?? []).forEach((row) => {
        if (row.output_id === 'summary_insights') {
          try {
            const contentObj = row.content as { insights?: SavedInsight[] };
            if (contentObj && Array.isArray(contentObj.insights)) {
              setSavedInsights(contentObj.insights);
            }
          } catch (e) {
            console.error('Failed to parse insights from cloud', e);
          }
        } else if (row.output_id === 'user_notepad' || row.output_id === 'user_links') {
          // Skip notepad and links - they are not tool outputs
        } else {
          outputsMap.set(row.output_id, {
            output_id: row.output_id,
            status: row.status as OutputStatus,
            content: row.content as Record<string, unknown>
          });
        }
      });
      setUserOutputs(outputsMap);
    } catch (err) {
      console.error('Failed to load outputs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      loadUserOutputs();
    }
  }, [user?.id, loadUserOutputs]);

  function toggleOutput(outputId: string) {
    setExpandedOutputs((prev) => {
      const next = new Set(prev);
      if (next.has(outputId)) {
        next.delete(outputId);
      } else {
        next.add(outputId);
      }
      return next;
    });
  }

  const handleAnalyzeOutputs = async () => {
    if (!userOutputs.size) return;
    
    setIsAnalyzing(true);
    setAiInsight(null);
    
    try {
      // Only include actual tool outputs (like 1.1, 2.1 etc.), not system data
      const knownOutputIds = new Set(OUTPUTS.map(o => o.id));
      let allText = '';
      userOutputs.forEach((output, id) => {
        if (knownOutputIds.has(id) && output.content && Object.keys(output.content).length > 0) {
          const title = OUTPUTS.find(o => o.id === id)?.title || id;
          allText += `\n--- תוצר: ${title} ---\n`;
          allText += JSON.stringify(output.content, null, 2);
        }
      });
      
      const savedSettings = JSON.parse(localStorage.getItem('gemini_settings') || '{}');
      const modelToUse = savedSettings.selectedModel || 'gemini-2.5-flash';
      
      const insight = await analyzeAllOutputs(modelToUse, allText, userGender);
      setAiInsight(insight);
    } catch (error) {
      console.error('Analysis failed:', error);
      setAiInsight('אירעה שגיאה בניתוח הנתונים. נסה שוב מאוחר יותר.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveInsight = async () => {
    if (!aiInsight || !user?.id) return;
    
    const newInsight: SavedInsight = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' }),
      content: aiInsight
    };
    
    const updated = [newInsight, ...savedInsights];
    setSavedInsights(updated);
    setAiInsight(null);
    
    try {
      const { error } = await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'summary_insights',
          station_id: 1,
          tool_id: 1,
          content: { insights: updated } as any,
          status: 'complete',
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,output_id' });
        
      if (error) throw error;
    } catch (e) {
      console.error('Failed to save to cloud', e);
    }
  };
  
  const handleDeleteInsight = async (id: string) => {
    if (!user?.id) return;
    const updated = savedInsights.filter(i => i.id !== id);
    setSavedInsights(updated);
    
    try {
      const { error } = await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'summary_insights',
          station_id: 1,
          tool_id: 1,
          content: { insights: updated } as any,
          status: 'complete',
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,output_id' });
        
      if (error) throw error;
    } catch (e) {
      console.error('Failed to update cloud', e);
    }
  };

  function renderContent(content: Record<string, unknown>): React.ReactNode {
    if (!content || Object.keys(content).length === 0) {
      return <span data-ev-id="ev_ca67b2f9c4" className="text-muted-foreground italic">ללא תוכן</span>;
    }

    // Handle list items
    if (Array.isArray(content.items)) {
      const checkedItems = new Set(content.checkedItems as number[] ?? []);
      return (
        <ul data-ev-id="ev_92e7bfe674" className="list-disc list-inside flex flex-col gap-1">
          {(content.items as string[]).map((item, i) =>
          <li data-ev-id="ev_c3393f3e88" key={i} className={checkedItems.has(i) ? 'text-green-600' : ''}>
              {checkedItems.has(i) && '✓ '}
              {item}
            </li>
          )}
        </ul>);

    }

    // Handle table rows
    if (Array.isArray(content.rows) && content.rows.length > 0) {
      const rows = content.rows as Record<string, string | boolean>[];
      const keys = Object.keys(rows[0]);
      return (
        <div data-ev-id="ev_d11a18a7dd" className="overflow-x-auto">
          <table data-ev-id="ev_39dbf1e5fc" className="min-w-full text-sm border">
            <tbody data-ev-id="ev_4002d0ab58">
              {rows.map((row, i) =>
              <tr data-ev-id="ev_1aa2f183f7" key={i} className="border-b">
                  {keys.map((key) =>
                <td data-ev-id="ev_a4c86205d7" key={key} className="p-2 border-l">
                      {typeof row[key] === 'boolean' ? row[key] ? '✓' : '' : row[key]}
                    </td>
                )}
                </tr>
              )}
            </tbody>
          </table>
        </div>);

    }

    // Handle text
    if (typeof content.text === 'string' && content.text) {
      return <p data-ev-id="ev_a7ddb4055d" className="whitespace-pre-wrap">{content.text}</p>;
    }

    return <span data-ev-id="ev_9cd6280623" className="text-muted-foreground italic">ללא תוכן</span>;
  }

  const completedCount = Array.from(userOutputs.values()).filter(
    (o) => o.status === 'complete'
  ).length;

  const hasContentCount = Array.from(userOutputs.values()).filter(
    (o) => o.content && Object.keys(o.content).length > 0
  ).length;

  const formatHtml = (text: string) => {
    if (!text) return { __html: '' };
    return { __html: text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\\n/g, '<br/>') };
  };

  function renderInsightContent(content: string) {
    try {
      let jsonString = content;
      // Extract the JSON object if it's wrapped in other text
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        jsonString = match[0];
      }
      const parsed = JSON.parse(jsonString);
      if (parsed.existing || parsed.strengths || parsed.toComplete || parsed.recommendations) {
        return (
          <div className="flex flex-col gap-6 text-right">
            {parsed.existing && parsed.existing.length > 0 && (
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                <h3 className="font-bold text-blue-800 flex items-center gap-2 mb-3 text-lg">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  מה כבר קיים
                </h3>
                <ul className="list-disc list-inside text-blue-900 space-y-2">
                  {parsed.existing.map((s: string, i: number) => <li key={i} className="leading-relaxed" dangerouslySetInnerHTML={formatHtml(s)} />)}
                </ul>
              </div>
            )}

            {parsed.strengths && parsed.strengths.length > 0 && (
              <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                <h3 className="font-bold text-emerald-800 flex items-center gap-2 mb-3 text-lg">
                  <Star className="w-5 h-5 text-emerald-600" />
                  נקודות חוזקה
                </h3>
                <ul className="list-disc list-inside text-emerald-900 space-y-2">
                  {parsed.strengths.map((s: string, i: number) => <li key={i} className="leading-relaxed" dangerouslySetInnerHTML={formatHtml(s)} />)}
                </ul>
              </div>
            )}
            
            {parsed.toComplete && parsed.toComplete.length > 0 && (
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-100">
                <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-3 text-lg">
                  <Target className="w-5 h-5 text-amber-600" />
                  נקודות שכדאי להשלים
                </h3>
                <ul className="list-disc list-inside text-amber-900 space-y-2">
                  {parsed.toComplete.map((s: string, i: number) => <li key={i} className="leading-relaxed" dangerouslySetInnerHTML={formatHtml(s)} />)}
                </ul>
              </div>
            )}
            
            {parsed.recommendations && (
              <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-200 shadow-sm">
                <h3 className="font-bold text-indigo-800 flex items-center gap-2 mb-3 text-lg">
                  <Lightbulb className="w-5 h-5 text-indigo-600" />
                  המלצות להמשך ושאלת הדהוד
                </h3>
                <p className="text-indigo-900 font-medium text-lg leading-relaxed" dangerouslySetInnerHTML={formatHtml(parsed.recommendations)} />
              </div>
            )}
          </div>
        );
      }
    } catch (e) {
      // Fallback to old format
    }

    return (
      <div className="prose prose-indigo max-w-none text-right">
        <div dangerouslySetInnerHTML={formatHtml(content)} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div data-ev-id="ev_e20fac03ab" className="flex items-center justify-center h-64">
        <div data-ev-id="ev_3438116358" className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>);

  }

  return (
    <div data-ev-id="ev_27a3aec013" className="max-w-4xl mx-auto p-4 flex flex-col gap-6">
      {/* Header */}
      <div data-ev-id="ev_2028544c63" className="bg-gradient-to-l from-primary/10 to-primary/5 rounded-2xl p-6">
        <div data-ev-id="ev_9552c34f9d" className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
          <div data-ev-id="ev_c4e5184cb7">
            <h1 data-ev-id="ev_26b7e9bacd" className="text-2xl font-bold text-foreground">סיכום כל התוצרים</h1>
            <p data-ev-id="ev_6ebd03ddcd" className="text-muted-foreground">
              {completedCount} / {OUTPUTS.length} {g('הושלמו', 'הושלמו')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleAnalyzeOutputs}
              disabled={isAnalyzing || hasContentCount === 0}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAnalyzing ? 'מנתח נתונים...' : 'נתח את כל התוצרים שלי'}</span>
            </button>
            {savedInsights.length > 0 && (
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center gap-2 px-4 py-2 border border-primary/20 text-primary rounded-lg hover:bg-primary/5 transition-colors whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                <span>היסטוריית תובנות</span>
              </button>
            )}
            <ExportButton />
          </div>
        </div>
      </div>

      {aiInsight && (
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 relative">
          <button 
            onClick={() => setAiInsight(null)}
            className="absolute top-4 left-4 p-2 text-primary/60 hover:text-primary rounded-full hover:bg-primary/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-primary font-bold mb-4">
            <Sparkles className="w-5 h-5" />
            <h2>תובנות רוחב מהמנטור</h2>
          </div>
          <div className="mb-6">
            {renderInsightContent(aiInsight)}
          </div>
          <button
            onClick={handleSaveInsight}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>שמור דוח תובנות זה</span>
          </button>
        </div>
      )}

      {showHistory && savedInsights.length > 0 && (
        <div className="bg-white rounded-2xl border border-border p-6 relative">
          <button 
            onClick={() => setShowHistory(false)}
            className="absolute top-4 left-4 p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-foreground">
            <Save className="w-5 h-5 text-primary" />
            היסטוריית תובנות ששמרת
          </h2>
          <div className="flex flex-col gap-4">
            {savedInsights.map(insight => {
              const isExpanded = expandedInsights.has(insight.id);
              return (
                <div key={insight.id} className="bg-gray-50 rounded-xl border relative overflow-hidden group">
                  <div className="w-full flex items-center justify-between hover:bg-white transition-colors">
                    <button
                      onClick={() => {
                        setExpandedInsights(prev => {
                          const next = new Set(prev);
                          if (next.has(insight.id)) next.delete(insight.id);
                          else next.add(insight.id);
                          return next;
                        });
                      }}
                      className="flex-1 p-4 flex items-center justify-between text-right"
                    >
                      <div className="font-medium text-primary">
                        דוח תובנות מ- {insight.date}
                      </div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                    </button>
                    
                    <button
                      onClick={() => handleDeleteInsight(insight.id)}
                      className="p-4 text-gray-400 hover:text-red-500 transition-colors"
                      title="מחק תובנה"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {isExpanded && (
                    <div className="p-4 border-t bg-white relative">
                      <div className="w-full">
                        {renderInsightContent(insight.content)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stations and Outputs */}
      <div data-ev-id="ev_e48782b38c" className="flex flex-col gap-6">
        {STATIONS.map((station) => {
          const stationOutputs = getOutputsByStation(station.id);
          const completedInStation = stationOutputs.filter(
            (o) => userOutputs.get(o.id)?.status === 'complete'
          ).length;

          return (
            <div data-ev-id="ev_ad341a12c3" key={station.id} className="bg-card rounded-xl border border-border overflow-hidden">
              {/* Station Header */}
              <div data-ev-id="ev_f0ed1dad52" className="bg-primary/5 border-b border-primary/10 p-4">
                <div data-ev-id="ev_f864d72568" className="flex items-center gap-3">
                  <div data-ev-id="ev_072a28dedf" className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                    {station.id}
                  </div>
                  <div data-ev-id="ev_6fea49304a" className="flex-1">
                    <h2 data-ev-id="ev_71bdf85b72" className="font-semibold text-foreground">{station.title}</h2>
                    <p data-ev-id="ev_5bc48f2a8f" className="text-sm text-muted-foreground">
                      {completedInStation} / {stationOutputs.length} תוצרים
                    </p>
                  </div>
                </div>
              </div>

              {/* Outputs List */}
              <div data-ev-id="ev_a789f48b58" className="p-4 bg-muted/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {stationOutputs.map((output) => {
                    const userOutput = userOutputs.get(output.id);
                    const status = userOutput?.status ?? 'not_started';
                    const isExpanded = expandedOutputs.has(output.id);
                    const hasContent =
                    userOutput?.content && Object.keys(userOutput.content).length > 0;

                    return (
                      <div data-ev-id="ev_1bb0d22fc8" key={output.id} className="flex flex-col">
                        {/* Output Header */}
                        <button data-ev-id="ev_79f60dce88"
                        onClick={() => hasContent && toggleOutput(output.id)}
                        className={`rounded-xl border text-right transition-all block p-0 w-full hover:-translate-y-0.5 hover:shadow-md ${
                        status === 'complete' ?
                        'bg-green-50 border-green-200 hover:bg-green-100 shadow-sm' :
                        status === 'in_progress' ?
                        'bg-primary/5 border-primary/20 hover:bg-primary/10 shadow-sm' :
                        'bg-white border-border hover:bg-muted/50'}`
                        }>
                          <div className="p-3 flex items-start gap-3 h-full">
                            {status === 'complete' ?
                            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" /> :
                            status === 'in_progress' ?
                            <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" /> :
                            <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                            }

                            <div data-ev-id="ev_bb8bb36651" className="flex-1 min-w-0">
                              <div data-ev-id="ev_d32584517c" className="font-medium text-sm">{output.title}</div>
                              <div data-ev-id="ev_557fa83963" className="text-xs text-muted-foreground">
                                {output.description}
                              </div>
                            </div>

                            {hasContent &&
                            <div data-ev-id="ev_4129ad448d" className="text-muted-foreground mt-0.5 shrink-0">
                                {isExpanded ?
                              <ChevronUp className="w-5 h-5" /> :
                              <ChevronDown className="w-5 h-5" />
                              }
                              </div>
                            }
                          </div>
                        </button>

                        {/* Expanded Content */}
                        {isExpanded && userOutput?.content &&
                        <div data-ev-id="ev_ea047acb2d" className="mt-2 bg-white rounded-xl border p-3 text-sm shadow-inner overflow-auto">
                            {renderContent(userOutput.content)}
                          </div>
                        }
                      </div>);
                  })}
                </div>
              </div>
            </div>);

        })}
      </div>
    </div>);

}