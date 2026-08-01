import { useState, useEffect, useCallback } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  BookOpen,
  X } from
'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useGenderedText } from '@/hooks/useGenderedText';
import { type OutputStatus, type StationDefinition } from '@/hooks/useStationOutputsConfig';
import { useStationOutputsConfig } from '@/hooks/useStationOutputsConfig';

interface UserOutput {
  output_id: string;
  status: OutputStatus;
  content: Record<string, unknown>;
}

interface ProgressDashboardProps {
  onOpenOutput: (outputId: string) => void;
}

export function ProgressDashboard({ onOpenOutput }: ProgressDashboardProps) {
  const { user } = useAuth();
  const { g } = useGenderedText();
  const { STATIONS, getOutputsByStation, getToolsByStation, getOutputsByTool, getStationProgress, getOverallProgress } = useStationOutputsConfig();
  const [userOutputs, setUserOutputs] = useState<Map<string, UserOutput>>(new Map());
  const [expandedStations, setExpandedStations] = useState<Set<number>>(new Set([1]));
  const [isLoading, setIsLoading] = useState(true);
  const [expandedStation, setExpandedStation] = useState<StationDefinition | null>(null);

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
        outputsMap.set(row.output_id, {
          output_id: row.output_id,
          status: row.status as OutputStatus,
          content: row.content as Record<string, unknown>
        });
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

  function toggleStation(stationId: number) {
    setExpandedStations((prev) => {
      const next = new Set(prev);
      if (next.has(stationId)) {
        next.delete(stationId);
      } else {
        next.add(stationId);
      }
      return next;
    });
  }

  function getOutputStatus(outputId: string): OutputStatus {
    return userOutputs.get(outputId)?.status ?? 'not_started';
  }

  const completedIds = new Set(
    Array.from(userOutputs.entries()).
    filter(([, v]) => v.status === 'complete').
    map(([k]) => k)
  );
  const overall = getOverallProgress(completedIds);

  if (isLoading) {
    return (
      <div data-ev-id="ev_58c13a408f" className="flex items-center justify-center h-64">
        <div data-ev-id="ev_8081529bc3" className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>);

  }

  return (
    <div data-ev-id="ev_436e6031c2" className="w-full max-w-4xl mx-auto p-4 flex flex-col gap-6">      {/* Stations List */}
      <div data-ev-id="ev_eb327187e3" className="flex flex-col gap-4">
        {STATIONS.map((station) => {
          const progress = getStationProgress(station.id, completedIds);
          const isExpanded = expandedStations.has(station.id);
          const tools = getToolsByStation(station.id);

          return (
            <div data-ev-id="ev_13f770cac6"
            key={station.id}
            className="bg-card rounded-xl border overflow-hidden transition-all">

              {/* Station Header */}
              <button data-ev-id="ev_2a7c49f6db"
              onClick={() => toggleStation(station.id)}
              className="w-full hover:bg-muted/50 transition-colors text-right block p-0">
                <div className="w-full p-4 flex items-center gap-4">
                  {/* Station number */}
                <div data-ev-id="ev_47838d9dda"
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-sm ${
                progress.percentage === 100 ?
                'bg-green-100 text-green-700' :
                progress.percentage > 0 ?
                'bg-primary/10 text-primary' :
                'bg-muted text-muted-foreground'}`
                }>

                  {station.id}
                </div>

                {/* Station info */}
                <div data-ev-id="ev_37ed785c84" className="flex-1 text-right min-w-0">
                  <div data-ev-id="ev_9578f5c44b" className="font-semibold text-foreground">{station.title}</div>
                  <div data-ev-id="ev_1fdf47b0fa" className="text-sm text-muted-foreground">{station.description}</div>
                </div>

                {/* Progress indicator */}
                <div data-ev-id="ev_7e905aae04" className="flex items-center gap-2">
                  <span data-ev-id="ev_eca2ee528e" className="text-sm text-muted-foreground">
                    {progress.completed}/{progress.total}
                  </span>
                  {isExpanded ?
                  <ChevronUp className="w-5 h-5 text-muted-foreground" /> :

                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  }
                </div>
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded &&
              <div data-ev-id="ev_ee895a89d7" className="border-t bg-muted/30 p-4 flex flex-col gap-4">
                  {/* Station Explanation */}
                  <div data-ev-id="ev_6387d84c04" className="bg-primary/5 border border-primary/20 rounded-xl p-4 shadow-sm">
                    <p data-ev-id="ev_7ac2771994" className="text-sm text-primary leading-relaxed">
                      {station.shortExplanation}
                      <button data-ev-id="ev_3d30f707f6"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedStation(station);
                        }}
                        className="inline-flex items-center gap-1 mr-1.5 text-primary hover:text-primary/80 font-bold underline decoration-primary/30 underline-offset-4 align-middle transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span data-ev-id="ev_9a6af47289">המשך</span>
                      </button>
                    </p>
                  </div>

                  {/* Tools and Outputs */}
                  {tools.map((tool) => {
                  const outputs = getOutputsByTool(tool.id);
                  return (
                    <div data-ev-id="ev_9fb5d3df22" key={tool.id} className="flex flex-col gap-2">
                        <div data-ev-id="ev_9541cf2cbc" className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <FileText className="w-4 h-4 text-primary" />
                          <span data-ev-id="ev_e8a53a642b">
                            כלי {tool.id}: {tool.title}
                          </span>
                        </div>

                        <div data-ev-id="ev_0c20ccaeb1" className="grid grid-cols-1 sm:grid-cols-2 gap-2 mr-6">
                          {outputs.map((output) => {
                          const status = getOutputStatus(output.id);
                          return (
                            <button data-ev-id="ev_d3b6819cda"
                            key={output.id}
                            onClick={() => onOpenOutput(output.id)}
                            className={`rounded-xl border text-right transition-all block p-0 w-full hover:-translate-y-0.5 hover:shadow-md ${
                            status === 'complete' ?
                            'bg-green-50 border-green-200 hover:bg-green-100 shadow-sm' :
                            status === 'in_progress' ?
                            'bg-primary/5 border-primary/20 hover:bg-primary/10 shadow-sm' :
                            'bg-white border-border hover:bg-muted/50'}`
                            }>
                              <div className="p-3 flex items-start gap-3">

                                {status === 'complete' ?
                              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" /> :
                              status === 'in_progress' ?
                              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" /> :

                              <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                              }
                                <div data-ev-id="ev_d712486ea4" className="flex-1 min-w-0">
                                  <div data-ev-id="ev_8c2fa0c5db" className="font-medium text-sm">{output.title}</div>
                                  <div data-ev-id="ev_462904a16c" className="text-xs text-muted-foreground line-clamp-1">
                                    {output.description}
                                  </div>
                                </div>
                              </div>
                            </button>);

                        })}
                        </div>
                      </div>);

                })}
                </div>
              }
            </div>);

        })}
      </div>


      {/* Extended Content Modal */}
      {expandedStation &&
      <div data-ev-id="ev_75c5cd8818" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div data-ev-id="ev_c1a967e07b" className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div data-ev-id="ev_8cc649a250" className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
              <div data-ev-id="ev_3e5da72b9d">
                <div data-ev-id="ev_7bc58b23f5" className="text-sm opacity-80">תחנה {expandedStation.id}</div>
                <h2 data-ev-id="ev_0d1dc7844d" className="text-xl font-bold">{expandedStation.title}</h2>
              </div>
              <button data-ev-id="ev_e8af8ca0c1"
            onClick={() => setExpandedStation(null)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors">

                <X className="w-5 h-5" />
              </button>
            </div>
            <div data-ev-id="ev_3cb113439a" className="p-6 overflow-auto flex-1 prose prose-sm max-w-none text-right" dir="rtl">
              {expandedStation.extendedContent.split('\n').map((line, i) => {
              if (line.startsWith('## ')) {
                return (
                  <h2 data-ev-id="ev_4a5c03ee0c" key={i} className="text-lg font-bold text-primary mt-4 mb-2">
                      {line.replace('## ', '')}
                    </h2>);

              }
              if (line.startsWith('### ')) {
                return (
                  <h3 data-ev-id="ev_d4f303c2ed" key={i} className="text-base font-semibold text-primary/80 mt-3 mb-1">
                      {line.replace('### ', '')}
                    </h3>);

              }
              if (line.startsWith('- ')) {
                const content = line.replace('- ', '');
                // Handle inline bold within list items
                const parts = content.split(/\*\*(.+?)\*\*/);
                return (
                  <li data-ev-id="ev_8bdfb458aa" key={i} className="text-gray-700 mr-4">
                      {parts.map((part, j) => j % 2 === 1 ? <strong data-ev-id="ev_bc431cf5da" key={j}>{part}</strong> : part)}
                    </li>);

              }
              if (line.startsWith('**') && line.endsWith('**')) {
                return (
                  <p data-ev-id="ev_9345d48a9a" key={i} className="font-bold text-gray-900 my-2">
                      {line.replace(/\*\*/g, '')}
                    </p>);

              }
              // Handle inline bold in regular paragraphs
              if (line.includes('**')) {
                const parts = line.split(/\*\*(.+?)\*\*/);
                return (
                  <p data-ev-id="ev_inline_bold" key={i} className="text-gray-700">
                      {parts.map((part, j) => j % 2 === 1 ? <strong data-ev-id="ev_abd378b636" key={j} className="font-bold text-gray-900">{part}</strong> : part)}
                    </p>);
              }
              if (line.trim() === '') {
                return <br data-ev-id="ev_cea59126fa" key={i} />;
              }
              return (
                <p data-ev-id="ev_b034a3046b" key={i} className="text-gray-700">
                    {line}
                  </p>);

            })}
            </div>
            <div data-ev-id="ev_5c5c5bdfdc" className="p-4 border-t">
              <button data-ev-id="ev_457891bbb0"
            onClick={() => setExpandedStation(null)}
            className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">

                {g('הבנתי', 'הבנתי')}
              </button>
            </div>
          </div>
        </div>
      }
    </div>);

}