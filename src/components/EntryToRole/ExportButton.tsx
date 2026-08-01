import { useState, useEffect, useCallback } from 'react';
import { Download, Loader2, FileText, X, FileSpreadsheet } from 'lucide-react';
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

export function ExportButton() {
  const { user } = useAuth();
  const { g } = useGenderedText();
  const { STATIONS, OUTPUTS, getOutputsByStation } = useStationOutputsConfig();
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'pdf' | 'word' | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [userOutputs, setUserOutputs] = useState<Map<string, UserOutput>>(new Map());

  const loadUserOutputs = useCallback(async () => {
    if (!supabase || !user?.id) return;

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
    }
  }, [user?.id]);

  useEffect(() => {
    if (showPreview) {
      loadUserOutputs();
    }
  }, [showPreview, loadUserOutputs]);

  function renderContent(content: Record<string, unknown>): string {
    if (!content || Object.keys(content).length === 0) {
      return 'לא הוזן תוכן';
    }

    // Handle list items
    if (Array.isArray(content.items)) {
      const checkedItems = new Set(content.checkedItems as number[] ?? []);
      return (content.items as string[]).
      map((item, i) => `${checkedItems.has(i) ? '✓ ' : '• '}${item}`).
      join('\n');
    }

    // Handle table rows
    if (Array.isArray(content.rows) && content.rows.length > 0) {
      const rows = content.rows as Record<string, string | boolean>[];
      return rows.
      map((row) =>
      Object.values(row).
      map((v) => typeof v === 'boolean' ? v ? '✓' : '' : v).
      join(' | ')
      ).
      join('\n');
    }

    // Handle text
    if (typeof content.text === 'string' && content.text) {
      return content.text;
    }

    return 'לא הוזן תוכן';
  }

  async function handleExportPDF() {
    setIsExporting(true);
    setExportType('pdf');

    try {
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default;

      const element = document.getElementById('export-content');
      if (!element) return;

      const opt = {
        margin: 10,
        filename: `כניסה-לתפקיד-${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsExporting(false);
      setExportType(null);
      setShowPreview(false);
    }
  }

  async function handleExportWord() {
    setIsExporting(true);
    setExportType('word');

    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import('docx');
      const { saveAs } = await import('file-saver');

      const children: InstanceType<typeof Paragraph>[] = [];

      // Title
      children.push(
        new Paragraph({
          text: 'כניסה לתפקיד — סיכום תוצרים',
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          bidirectional: true
        })
      );

      children.push(
        new Paragraph({
          text: `${completedCount} / ${OUTPUTS.length} תוצרים הושלמו`,
          alignment: AlignmentType.CENTER,
          bidirectional: true,
          spacing: { after: 400 }
        })
      );

      // Stations
      for (const station of STATIONS) {
        const stationOutputs = getOutputsByStation(station.id);
        const completedInStation = stationOutputs.filter(
          (o) => userOutputs.get(o.id)?.status === 'complete'
        ).length;

        // Station heading
        children.push(
          new Paragraph({
            text: `תחנה ${station.id}: ${station.title} (${completedInStation}/${stationOutputs.length})`,
            heading: HeadingLevel.HEADING_1,
            bidirectional: true,
            spacing: { before: 400 }
          })
        );

        // Outputs
        for (const output of stationOutputs) {
          const userOutput = userOutputs.get(output.id);
          const status = userOutput?.status ?? 'not_started';
          const statusIcon = status === 'complete' ? '✓' : status === 'in_progress' ? '◔' : '○';

          children.push(
            new Paragraph({
              children: [
              new TextRun({ text: `${statusIcon} ${output.title}`, bold: true })],

              bidirectional: true,
              spacing: { before: 200 }
            })
          );

          if (userOutput?.content && Object.keys(userOutput.content).length > 0) {
            const contentText = renderContent(userOutput.content);
            contentText.split('\n').forEach((line) => {
              children.push(
                new Paragraph({
                  text: line,
                  bidirectional: true,
                  indent: { right: 720 }
                })
              );
            });
          }
        }
      }

      // Footer
      children.push(
        new Paragraph({
          text: `נוצר במערכת לנהל.פלוס | ${new Date().toLocaleDateString('he-IL')}`,
          alignment: AlignmentType.CENTER,
          bidirectional: true,
          spacing: { before: 800 }
        })
      );

      const doc = new Document({
        sections: [
        {
          properties: {},
          children
        }]

      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `כניסה-לתפקיד-${new Date().toISOString().split('T')[0]}.docx`);
    } catch (err) {
      console.error('Word export failed:', err);
    } finally {
      setIsExporting(false);
      setExportType(null);
      setShowPreview(false);
    }
  }

  const completedCount = Array.from(userOutputs.values()).filter(
    (o) => o.status === 'complete'
  ).length;

  return (
    <>
      <button data-ev-id="ev_18a44b7942"
      onClick={() => setShowPreview(true)}
      className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2">

        <Download className="w-4 h-4" />
        <span data-ev-id="ev_3a9ab8ca86">ייצוא</span>
      </button>

      {/* Export Preview Modal */}
      {showPreview &&
      <div data-ev-id="ev_2e7278a82c" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div data-ev-id="ev_31212f27c7" className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div data-ev-id="ev_25ca3cad40" className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
              <div data-ev-id="ev_4d2d72e2a4" className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                <h2 data-ev-id="ev_d9384b5b41" className="text-lg font-bold">ייצוא תוצרים</h2>
              </div>
              <button data-ev-id="ev_e1c68afb9d"
            onClick={() => setShowPreview(false)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors">

                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Content */}
            <div data-ev-id="ev_6b0732a0e0" className="flex-1 overflow-auto p-4">
              <div data-ev-id="ev_d80394a14c"
            id="export-content"
            className="bg-white p-8 text-sm"
            dir="rtl"
            style={{ fontFamily: 'Arial, sans-serif' }}>

                {/* Title */}
                <h1 data-ev-id="ev_a985dba44a"
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#d97706',
                marginBottom: '8px',
                textAlign: 'center'
              }}>

                  כניסה לתפקיד — סיכום תוצרים
                </h1>
                <p data-ev-id="ev_38b1d16419"
              style={{
                textAlign: 'center',
                color: '#666',
                marginBottom: '24px'
              }}>

                  {completedCount} / {OUTPUTS.length} תוצרים הושלמו
                </p>

                {/* Stations */}
                {STATIONS.map((station) => {
                const stationOutputs = getOutputsByStation(station.id);
                const completedInStation = stationOutputs.filter(
                  (o) => userOutputs.get(o.id)?.status === 'complete'
                ).length;

                return (
                  <div data-ev-id="ev_0eb33d5470"
                  key={station.id}
                  style={{
                    marginBottom: '24px',
                    pageBreakInside: 'avoid'
                  }}>

                      <h2 data-ev-id="ev_3cb7667a64"
                    style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#d97706',
                      borderBottom: '2px solid #fcd34d',
                      paddingBottom: '8px',
                      marginBottom: '12px'
                    }}>

                        תחנה {station.id}: {station.title} ({completedInStation}/
                        {stationOutputs.length})
                      </h2>

                      {stationOutputs.map((output) => {
                      const userOutput = userOutputs.get(output.id);
                      const status = userOutput?.status ?? 'not_started';

                      return (
                        <div data-ev-id="ev_cac616eb2d"
                        key={output.id}
                        style={{
                          marginBottom: '12px',
                          padding: '12px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          backgroundColor:
                          status === 'complete' ?
                          '#f0fdf4' :
                          status === 'in_progress' ?
                          '#fffbeb' :
                          '#f9fafb'
                        }}>

                            <div data-ev-id="ev_0c2690cc12"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '8px'
                          }}>

                              <span data-ev-id="ev_29dfe7eff0"
                            style={{
                              color:
                              status === 'complete' ?
                              '#16a34a' :
                              status === 'in_progress' ?
                              '#d97706' :
                              '#9ca3af'
                            }}>

                                {status === 'complete' ?
                              '✓' :
                              status === 'in_progress' ?
                              '◔' :
                              '○'}
                              </span>
                              <strong data-ev-id="ev_c86305c7dd">{output.title}</strong>
                            </div>
                            {userOutput?.content &&
                          Object.keys(userOutput.content).length > 0 &&
                          <div data-ev-id="ev_21aeccf9f6"
                          style={{
                            whiteSpace: 'pre-wrap',
                            fontSize: '12px',
                            color: '#374151',
                            marginTop: '4px'
                          }}>

                                  {renderContent(userOutput.content)}
                                </div>
                          }
                          </div>);

                    })}
                    </div>);

              })}

                {/* Footer */}
                <div data-ev-id="ev_881734da53"
              style={{
                marginTop: '32px',
                paddingTop: '16px',
                borderTop: '1px solid #e5e7eb',
                textAlign: 'center',
                color: '#9ca3af',
                fontSize: '11px'
              }}>

                  נוצר במערכת לנהל.פלוס | {new Date().toLocaleDateString('he-IL')}
                </div>
              </div>
            </div>

            {/* Footer with export options */}
            <div data-ev-id="ev_84fcf1f298" className="p-4 border-t bg-gray-50 flex items-center justify-end gap-2">
              <button data-ev-id="ev_4d4ef79ca9"
            onClick={() => setShowPreview(false)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">

                ביטול
              </button>
              <button data-ev-id="ev_dedd3e3759"
            onClick={handleExportWord}
            disabled={isExporting}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors flex items-center gap-2">

                {isExporting && exportType === 'word' ?
              <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span data-ev-id="ev_86516b03fc">מייצא...</span>
                  </> :

              <>
                    <FileSpreadsheet className="w-4 h-4" />
                    <span data-ev-id="ev_9485a397e8">Word</span>
                  </>
              }
              </button>
              <button data-ev-id="ev_bd59b749c0"
            onClick={handleExportPDF}
            disabled={isExporting}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 disabled:opacity-50 transition-colors flex items-center gap-2">

                {isExporting && exportType === 'pdf' ?
              <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span data-ev-id="ev_7cf532366f">מייצא...</span>
                  </> :

              <>
                    <Download className="w-4 h-4" />
                    <span data-ev-id="ev_2c1d5b05ec">PDF</span>
                  </>
              }
              </button>
            </div>
          </div>
        </div>
      }
    </>);

}