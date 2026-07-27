import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  Circle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ExportButton } from './ExportButton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useGenderedText } from '@/hooks/useGenderedText';
import {
  STATIONS,
  OUTPUTS,
  getOutputsByStation,
  getStationById,
  type OutputStatus } from
'@/lib/stationOutputsConfig';

interface UserOutput {
  output_id: string;
  status: OutputStatus;
  content: Record<string, unknown>;
}

export function OutputsSummary() {
  const { user } = useAuth();
  const { g } = useGenderedText();
  const [userOutputs, setUserOutputs] = useState<Map<string, UserOutput>>(new Map());
  const [expandedOutputs, setExpandedOutputs] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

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

  if (isLoading) {
    return (
      <div data-ev-id="ev_e20fac03ab" className="flex items-center justify-center h-64">
        <div data-ev-id="ev_3438116358" className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>);

  }

  return (
    <div data-ev-id="ev_27a3aec013" className="max-w-4xl mx-auto p-4 flex flex-col gap-6">
      {/* Header */}
      <div data-ev-id="ev_2028544c63" className="bg-gradient-to-l from-amber-500/10 to-amber-500/5 rounded-2xl p-6">
        <div data-ev-id="ev_9552c34f9d" className="flex items-center justify-between mb-4">
          <div data-ev-id="ev_c4e5184cb7">
            <h1 data-ev-id="ev_26b7e9bacd" className="text-2xl font-bold text-foreground">סיכום כל התוצרים</h1>
            <p data-ev-id="ev_6ebd03ddcd" className="text-muted-foreground">
              {completedCount} / {OUTPUTS.length} {g('הושלמו', 'הושלמו')}
            </p>
          </div>
          <ExportButton />
        </div>
      </div>

      {/* Stations and Outputs */}
      <div data-ev-id="ev_e48782b38c" className="flex flex-col gap-6">
        {STATIONS.map((station) => {
          const stationOutputs = getOutputsByStation(station.id);
          const completedInStation = stationOutputs.filter(
            (o) => userOutputs.get(o.id)?.status === 'complete'
          ).length;

          return (
            <div data-ev-id="ev_ad341a12c3" key={station.id} className="bg-card rounded-xl border overflow-hidden">
              {/* Station Header */}
              <div data-ev-id="ev_f0ed1dad52" className="bg-amber-50 border-b border-amber-200 p-4">
                <div data-ev-id="ev_f864d72568" className="flex items-center gap-3">
                  <div data-ev-id="ev_072a28dedf" className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-sm">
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
              <div data-ev-id="ev_a789f48b58" className="divide-y">
                {stationOutputs.map((output) => {
                  const userOutput = userOutputs.get(output.id);
                  const status = userOutput?.status ?? 'not_started';
                  const isExpanded = expandedOutputs.has(output.id);
                  const hasContent =
                  userOutput?.content && Object.keys(userOutput.content).length > 0;

                  return (
                    <div data-ev-id="ev_1bb0d22fc8" key={output.id}>
                      {/* Output Header */}
                      <button data-ev-id="ev_79f60dce88"
                      onClick={() => hasContent && toggleOutput(output.id)}
                      className={`w-full p-4 flex items-center gap-3 text-right transition-colors ${
                      hasContent ? 'hover:bg-muted/50 cursor-pointer' : 'cursor-default'}`
                      }>

                        {status === 'complete' ?
                        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" /> :
                        status === 'in_progress' ?
                        <Clock className="w-5 h-5 text-amber-600 shrink-0" /> :

                        <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                        }

                        <div data-ev-id="ev_bb8bb36651" className="flex-1">
                          <div data-ev-id="ev_d32584517c" className="font-medium text-sm">{output.title}</div>
                          <div data-ev-id="ev_557fa83963" className="text-xs text-muted-foreground">
                            {output.description}
                          </div>
                        </div>

                        {hasContent &&
                        <div data-ev-id="ev_4129ad448d" className="text-muted-foreground">
                            {isExpanded ?
                          <ChevronUp className="w-5 h-5" /> :

                          <ChevronDown className="w-5 h-5" />
                          }
                          </div>
                        }
                      </button>

                      {/* Expanded Content */}
                      {isExpanded && userOutput?.content &&
                      <div data-ev-id="ev_ea047acb2d" className="px-4 pb-4 mr-8 bg-gray-50 border-t">
                          <div data-ev-id="ev_652d91ac6b" className="p-3 text-sm text-gray-700">
                            {renderContent(userOutput.content)}
                          </div>
                        </div>
                      }
                    </div>);

                })}
              </div>
            </div>);

        })}
      </div>
    </div>);

}