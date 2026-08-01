import { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Save,
  CheckCircle2,
  Clock,
  X,
  Loader2 } from
'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { useAuth } from '@/hooks/useAuth';
import { type OutputStatus, type OutputDefinition } from '@/hooks/useStationOutputsConfig';
import { useStationOutputsConfig } from '@/hooks/useStationOutputsConfig';
import { ListEditor } from './OutputEditors/ListEditor';
import { TableEditor } from './OutputEditors/TableEditor';
import { TextEditor } from './OutputEditors/TextEditor';
import { MentorButton } from './MentorButton';
import { DataAnalyzerModal } from './DataAnalyzerModal';
import { Bot } from 'lucide-react';

interface OutputWorkspaceProps {
  outputId: string;
  onClose: () => void;
  onNavigate: (outputId: string) => void;
  onOpenQuestionsBank?: () => void;
}

interface OutputContent {
  items?: string[];
  rows?: Record<string, string | boolean>[];
  text?: string;
  checkedItems?: number[];
}

export function OutputWorkspace({ outputId, onClose, onNavigate, onOpenQuestionsBank }: OutputWorkspaceProps) {
  const { user } = useAuth();
  const { getOutputById, getStationById, getToolById, OUTPUTS, QUESTIONS_BANK } = useStationOutputsConfig();
  const [content, setContent] = useState<OutputContent>({});
  const [status, setStatus] = useState<OutputStatus>('not_started');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showDataAnalyzer, setShowDataAnalyzer] = useState(false);

  const output = getOutputById(outputId);
  const station = output ? getStationById(output.stationId) : null;
  const tool = output ? getToolById(output.toolId) : null;

  const loadOutput = useCallback(async () => {
    if (!supabase || !user?.id || !outputId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.
      from('station_outputs').
      select('content, status').
      eq('user_id', user.id).
      eq('output_id', outputId).
      maybeSingle();

      if (error) throw error;

      if (data) {
        setContent(data.content as OutputContent);
        setStatus(data.status as OutputStatus);
      } else {
        // Initialize empty content
        setContent({});
        setStatus('not_started');
      }
    } catch (err) {
      console.error('Failed to load output:', err);
    } finally {
      setIsLoading(false);
      setHasChanges(false);
    }
  }, [user?.id, outputId]);

  useEffect(() => {
    loadOutput();
  }, [loadOutput]);

  async function saveOutput(newStatus?: OutputStatus) {
    if (!supabase || !user?.id || !output) return;

    setIsSaving(true);
    const statusToSave = newStatus ?? (status === 'not_started' ? 'in_progress' : status);

    try {
      const { error } = await supabase.
      from('station_outputs').
      upsert(
        {
          user_id: user.id,
          output_id: outputId,
          station_id: output.stationId,
          tool_id: output.toolId,
          content: content as unknown as Json,
          status: statusToSave,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id,output_id' }
      );

      if (error) throw error;

      setStatus(statusToSave);
      setHasChanges(false);
    } catch (err) {
      console.error('Failed to save output:', err);
    } finally {
      setIsSaving(false);
    }
  }

  function updateContent(updates: Partial<OutputContent>) {
    setContent((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  }

  function getAdjacentOutputId(direction: 'prev' | 'next'): string | null {
    const currentIndex = OUTPUTS.findIndex((o) => o.id === outputId);
    if (currentIndex === -1) return null;

    const targetIndex = direction === 'prev' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= OUTPUTS.length) return null;

    return OUTPUTS[targetIndex].id;
  }

  async function handleNavigate(direction: 'prev' | 'next') {
    if (hasChanges) {
      await saveOutput();
    }
    const targetId = getAdjacentOutputId(direction);
    if (targetId) {
      onNavigate(targetId);
    }
  }

  async function handleClose() {
    if (hasChanges) {
      await saveOutput();
    }
    onClose();
  }

  async function markComplete() {
    await saveOutput('complete');
  }

  if (!output || !station || !tool) {
    return (
      <div data-ev-id="ev_2da45f47e1" className="flex items-center justify-center h-64">
        <p data-ev-id="ev_dba6e47070" className="text-muted-foreground">תוצר לא נמצא</p>
      </div>);

  }

  if (isLoading) {
    return (
      <div data-ev-id="ev_a39585dc84" className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>);

  }

  const prevId = getAdjacentOutputId('prev');
  const nextId = getAdjacentOutputId('next');

  return (
    <div data-ev-id="ev_deeef33a78" className="w-full max-w-4xl mx-auto flex flex-col h-full">
      {/* Header */}
      <div data-ev-id="ev_fc24d12a3a" className="bg-card border-b px-3 py-2 sm:px-6 sm:py-3">
        {/* Top row: Close button + Status/Actions */}
        <div data-ev-id="ev_header_top" className="flex items-center justify-between mb-1 sm:mb-2">
          <button data-ev-id="ev_eadb08f7fc"
          onClick={handleClose}
          className="p-1 sm:p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>

          <div data-ev-id="ev_8d46fb0304" className="flex items-center gap-2">
            {/* Status badge */}
            {status === 'complete' ?
            <span data-ev-id="ev_e9e86bf13a" className="px-2 py-0.5 sm:py-1 sm:px-3 bg-green-100 text-green-700 rounded-full text-xs sm:text-sm flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4" />
                <span data-ev-id="ev_08e0f9394c" className="hidden sm:inline">הושלם</span>
              </span> :
            status === 'in_progress' ?
            <span data-ev-id="ev_b18b7794ac" className="px-2 py-0.5 sm:py-1 sm:px-3 bg-amber-100 text-amber-700 rounded-full text-xs sm:text-sm flex items-center gap-1">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                <span data-ev-id="ev_9c243cd132" className="hidden sm:inline">בתהליך</span>
              </span> :
            null}

            {/* Save button */}
            <button data-ev-id="ev_fd62af8756"
            onClick={() => saveOutput()}
            disabled={!hasChanges || isSaving}
            className="px-2.5 py-1 sm:px-4 sm:py-2 border border-border rounded-xl hover:bg-muted shadow-sm hover:shadow-md disabled:opacity-50 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm transition-all">
              {isSaving ?
              <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> :
              <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              <span data-ev-id="ev_f5ca53d5e6">שמור</span>
            </button>

            {/* Mark complete button */}
            {status !== 'complete' &&
            <button data-ev-id="ev_48ee25360c"
            onClick={markComplete}
            disabled={isSaving}
            className="px-2.5 py-1 sm:px-4 sm:py-2 bg-green-600 text-white rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm transition-all">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span data-ev-id="ev_73f3b8a573" className="hidden sm:inline">סיימתי</span>
              </button>}
          </div>
        </div>

        {/* Title row */}
        <div data-ev-id="ev_bd0f4f8524" className="text-right">
          <div data-ev-id="ev_090c450db8" className="text-[10px] sm:text-sm text-muted-foreground mb-0.5">
            תחנה {station.id} · כלי {tool.id} · תוצר {output.id}
          </div>
          <h2 data-ev-id="ev_06ccbf49dd" className="text-sm sm:text-lg font-semibold text-foreground leading-tight">{output.title}</h2>
        </div>
      </div>

      {/* Content */}
      <div data-ev-id="ev_7597cf8cad" className="flex-1 overflow-auto p-3 sm:p-6 firefox-compact-workspace">
        <div data-ev-id="ev_14d5ee8355" className="mb-6 flex items-start justify-between gap-4">
          <p data-ev-id="ev_f7776fd6fc" className="text-muted-foreground flex-1 min-w-0 firefox-compact-text">{output.description}</p>
          <div className="flex flex-col gap-2 shrink-0 items-end">
            <MentorButton
              outputId={output.id}
              outputTitle={output.title}
              outputDescription={output.description}
              stationTitle={station.title}
              userContent={JSON.stringify(content)} />
            
            {onOpenQuestionsBank && (
              <button 
                onClick={onOpenQuestionsBank} 
                className="text-xs font-medium text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded transition-colors flex items-center gap-1 border border-amber-200"
              >
                <span>💡 מאגר שאלות</span>
              </button>
            )}
            
            {output.id === '3.6' && (
              <button 
                onClick={() => setShowDataAnalyzer(true)}
                className="text-xs font-medium text-primary hover:text-primary/90 bg-primary/10 hover:bg-primary/20 px-2 py-1 rounded transition-colors flex items-center gap-1 border border-primary/20 mt-1"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>נתח נתונים גולמיים</span>
              </button>
            )}
          </div>
        </div>

        {/* Editor based on type */}
        {output.editorType === 'list' &&
        <ListEditor
          items={content.items ?? []}
          onChange={(items) => updateContent({ items })}
          placeholder={output.listPlaceholder}
          minItems={output.minItems}
          maxItems={output.maxItems} />

        }

        {output.editorType === 'checklist' &&
        <ListEditor
          items={content.items ?? []}
          onChange={(items) => updateContent({ items })}
          placeholder={output.listPlaceholder}
          minItems={output.minItems}
          maxItems={output.maxItems}
          isChecklist
          checkedItems={new Set(content.checkedItems ?? [])}
          onToggleCheck={(index) => {
            const checked = new Set(content.checkedItems ?? []);
            if (checked.has(index)) {
              checked.delete(index);
            } else {
              checked.add(index);
            }
            updateContent({ checkedItems: Array.from(checked) });
          }} />

        }

        {output.editorType === 'table' && output.columns &&
        <TableEditor
          columns={output.columns}
          rows={content.rows ?? []}
          onChange={(rows) => updateContent({ rows })}
          minItems={output.minItems}
          maxItems={output.maxItems} />

        }

        {output.editorType === 'text' &&
        <TextEditor
          value={content.text ?? ''}
          onChange={(text) => updateContent({ text })}
          placeholder={output.textPlaceholder} />

        }
      </div>

      {/* Navigation footer */}
      <div data-ev-id="ev_29f99f3fd4" className="bg-card border-t px-6 py-4 flex items-center justify-between">
        <button data-ev-id="ev_1c1b5f91db"
        onClick={() => handleNavigate('prev')}
        disabled={!prevId}
        className="px-4 py-2 border border-border rounded-xl shadow-sm hover:bg-muted hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all">

          <ArrowRight className="w-4 h-4" />
          <span data-ev-id="ev_5b7a40be9a">תוצר קודם</span>
        </button>

        <div data-ev-id="ev_af627efe53" className="text-sm text-muted-foreground">
          {OUTPUTS.findIndex((o) => o.id === outputId) + 1} / {OUTPUTS.length}
        </div>

        <button data-ev-id="ev_d33c54afc6"
        onClick={() => handleNavigate('next')}
        disabled={!nextId}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all">

          <span data-ev-id="ev_5a276f2bc5">תוצר הבא</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {showDataAnalyzer && (
        <DataAnalyzerModal 
          onClose={() => setShowDataAnalyzer(false)}
          onAnalyzeComplete={(insights) => {
            const currentText = content.text || '';
            const separator = currentText ? '\n\n---\n\n' : '';
            const newText = currentText + separator + insights;
            setContent(prev => ({ ...prev, text: newText }));
            setHasChanges(true);
          }}
        />
      )}
    </div>);

}