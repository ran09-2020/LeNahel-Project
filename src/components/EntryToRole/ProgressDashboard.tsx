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
import {
  STATIONS,
  getOutputsByStation,
  getToolsByStation,
  getOutputsByTool,
  getStationProgress,
  getOverallProgress,
  type OutputStatus,
  type StationDefinition } from
'@/lib/stationOutputsConfig';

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
  const [userOutputs, setUserOutputs] = useState<Map<string, UserOutput>>(new Map());
  const [expandedStations, setExpandedStations] = useState<Set<number>>(new Set([1]));
  const [isLoading, setIsLoading] = useState(true);
  const [expandedStation, setExpandedStation] = useState<StationDefinition | null>(null);
  const [showAboutInfo, setShowAboutInfo] = useState(false);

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
        <div data-ev-id="ev_8081529bc3" className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500" />
      </div>);

  }

  return (
    <div data-ev-id="ev_436e6031c2" className="w-full max-w-4xl mx-auto p-4 flex flex-col gap-6">
      {/* Overall Progress Header */}
      <div data-ev-id="ev_2871acc30c" className="bg-gradient-to-l from-amber-500/10 to-amber-500/5 rounded-2xl p-6">
        <div data-ev-id="ev_a801af8aba" className="flex items-center justify-between mb-4">
          <div data-ev-id="ev_a5c1ac3ebc" className="flex-1 min-w-0">
            <h1 data-ev-id="ev_af7b8b287c" className="text-2xl font-bold text-foreground">כניסה לתפקיד</h1>
            <p data-ev-id="ev_718ddba116" className="text-muted-foreground">ערכת עבודה</p>
            <p data-ev-id="ev_author_line" className="text-sm text-muted-foreground">מאת: ד"ר זיו גלעד</p>
            <div className="flex items-center gap-4 mt-2">
              <button
                data-ev-id="ev_about_info_btn"
                onClick={() => setShowAboutInfo(true)}
                className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">

                <BookOpen className="w-4 h-4" />
                <span data-ev-id="ev_41b95f21f4">עוד מידע</span>
              </button>
              <button
                onClick={async () => {
                  if (confirm('האם אתה בטוח שברצונך לאפס את כל הנתונים וההתקדמות? פעולה זו אינה הפיכה.')) {
                    setIsLoading(true);
                    await supabase.from('station_outputs').delete().eq('user_id', user?.id);
                    await loadUserOutputs();
                  }
                }}
                className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1">
                <X className="w-4 h-4" />
                <span>איפוס נתונים (פיתוח)</span>
              </button>
            </div>
          </div>
          <div data-ev-id="ev_5d5207482b" className="text-left shrink-0">
            <div data-ev-id="ev_af12cdbbb0" className="text-3xl font-bold text-amber-600">{overall.percentage}%</div>
            <div data-ev-id="ev_5b627ddc0a" className="text-sm text-muted-foreground">
              {overall.completed} / {overall.total} תוצרים
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div data-ev-id="ev_21d8463b62" className="h-3 bg-amber-100 rounded-full overflow-hidden">
          <div data-ev-id="ev_38c5c0e6e9"
          className="h-full bg-amber-500 rounded-full transition-all duration-500"
          style={{ width: `${overall.percentage}%` }} />

        </div>
      </div>

      {/* Stations List */}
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
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${
                progress.percentage === 100 ?
                'bg-green-100 text-green-700' :
                progress.percentage > 0 ?
                'bg-amber-100 text-amber-600' :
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
                  <div data-ev-id="ev_6387d84c04" className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p data-ev-id="ev_7ac2771994" className="text-sm text-amber-900">{station.shortExplanation}</p>
                    <button data-ev-id="ev_3d30f707f6"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedStation(station);
                  }}
                  className="mt-2 text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">

                      <BookOpen className="w-4 h-4" />
                      <span data-ev-id="ev_9a6af47289">{g('הרחבת הלמידה', 'הרחבת הלמידה')}</span>
                    </button>
                  </div>

                  {/* Tools and Outputs */}
                  {tools.map((tool) => {
                  const outputs = getOutputsByTool(tool.id);
                  return (
                    <div data-ev-id="ev_9fb5d3df22" key={tool.id} className="flex flex-col gap-2">
                        <div data-ev-id="ev_9541cf2cbc" className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <FileText className="w-4 h-4 text-amber-500" />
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
                            className={`rounded-lg border text-right transition-all hover:shadow-sm block p-0 w-full ${
                            status === 'complete' ?
                            'bg-green-50 border-green-200 hover:bg-green-100' :
                            status === 'in_progress' ?
                            'bg-amber-50 border-amber-200 hover:bg-amber-100' :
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

      {/* About Info Modal */}
      {showAboutInfo &&
      <div data-ev-id="ev_about_modal" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div data-ev-id="ev_about_content" className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div data-ev-id="ev_about_header" className="bg-amber-500 text-white p-4 flex items-center justify-between">
              <h2 data-ev-id="ev_about_title" className="text-xl font-bold">אודות הערכה</h2>
              <button data-ev-id="ev_about_close"
            onClick={() => setShowAboutInfo(false)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div data-ev-id="ev_about_body" className="p-6 overflow-auto flex-1 text-right leading-relaxed" dir="rtl">
              <p data-ev-id="ev_6f6fa5671d" className="text-gray-700 mb-4">שלום לך,</p>
              <p data-ev-id="ev_5158094e03" className="text-gray-700 mb-4">
                ערכת עבודה זו נועדה ללוות מנהלות ומנהלים חדשים במהלך תקופת הכניסה לתפקיד - אחת התקופות המאתגרות והמשמעותיות ביותר בקריירה הניהולית.
              </p>
              <p data-ev-id="ev_90f8bec072" className="text-gray-700 mb-4">
                הערכה בנויה כמסע עבודה מדורג הכולל שבע תחנות מפתח וכלי עבודה תואמים, בהם יש צורך במהלך החודשים הראשונים בתפקיד.
              </p>
              <p data-ev-id="ev_a021a70463" className="font-bold text-gray-900 mb-4">
                מנהל חדש אינו נכנס לבית ספר ריק.
              </p>
              <p data-ev-id="ev_d612eb731f" className="text-gray-700 mb-4">
                הוא נכנס לארגון חי ופועל, שבו מתקבלות מדי יום מאות החלטות, מתקיימים אלפי מפגשים בין תלמידים, מורים והורים, ופועלים תהליכים שנבנו במשך שנים. כבר מן היום הראשון הוא נדרש להבטיח את המשך פעילותו התקינה של בית הספר, ובמקביל להכיר לעומק את האנשים, התרבות הארגונית והמציאות שאליה נכנס.
              </p>
              <p data-ev-id="ev_84b7f80027" className="text-gray-700 mb-4">
                האתגר המרכזי של מנהל חדש אינו רק לנהל את השוטף, אלא לדעת מתי נכון לפעול מיד ומתי נכון לעצור, ללמוד ולהחליט רק לאחר שנבנתה תמונת מצב רחבה ומבוססת.
              </p>
              <p data-ev-id="ev_730a3715c1" className="font-bold text-gray-900 mb-4">
                כניסה נכונה לתפקיד מתחילה בלמידה.
              </p>
              <p data-ev-id="ev_f7cd1c5576" className="text-gray-700 mb-4">
                לא למידה תאורטית, אלא למידה שיטתית של בית הספר – באמצעות שיחות עם אנשים, תצפיות על המתרחש, עיון במסמכים ובנתונים, והצלבת כל מקורות המידע לכדי תמונת מצב אחת.
              </p>
              <p data-ev-id="ev_bfc8841bf7" className="font-bold text-gray-900 mb-4">
                הערכה אינה ספר עיון, אלא ערכת עבודה.
              </p>
              <p data-ev-id="ev_b41a7f384d" className="text-gray-700 mb-4">
                הערכה אינה מציעה כאן דרך אחת נכונה לנהל בית ספר. כל בית ספר שונה, וכל מנהל מביא עמו ניסיון, אישיות וסגנון ניהולי משלו.
              </p>
              <p data-ev-id="ev_2fabfe18a5" className="text-gray-700 mb-4">
                הערכה כן מציעים דרך סדורה להיכנס לתפקיד – דרך שמבוססת על הקשבה לפני פעולה, על למידה לפני שינוי, ועל שותפות לפני הובלה.
              </p>
              <p data-ev-id="ev_a5421beaeb" className="text-gray-700 mb-4 mt-6">
                מאחל לך הצלחה רבה במסע הניהולי החדש.
              </p>
              <p data-ev-id="ev_fec9de2ace" className="text-gray-700 font-semibold">ד"ר זיו גלעד</p>
            </div>
            <div data-ev-id="ev_about_footer" className="p-4 border-t">
              <button data-ev-id="ev_about_close_btn"
            onClick={() => setShowAboutInfo(false)}
            className="w-full py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors">
                {g('הבנתי', 'הבנתי')}
              </button>
            </div>
          </div>
        </div>
      }

      {/* Extended Content Modal */}
      {expandedStation &&
      <div data-ev-id="ev_75c5cd8818" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div data-ev-id="ev_c1a967e07b" className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div data-ev-id="ev_8cc649a250" className="bg-amber-500 text-white p-4 flex items-center justify-between">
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
                  <h2 data-ev-id="ev_4a5c03ee0c" key={i} className="text-lg font-bold text-amber-700 mt-4 mb-2">
                      {line.replace('## ', '')}
                    </h2>);

              }
              if (line.startsWith('### ')) {
                return (
                  <h3 data-ev-id="ev_d4f303c2ed" key={i} className="text-base font-semibold text-amber-600 mt-3 mb-1">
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
            className="w-full py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors">

                {g('הבנתי', 'הבנתי')}
              </button>
            </div>
          </div>
        </div>
      }
    </div>);

}