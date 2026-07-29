import { useState, useEffect } from 'react';
import { X, Bot, Loader2, Save, Download } from 'lucide-react';
import { generate100DayPlan } from '@/lib/gemini';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import html2pdf from 'html2pdf.js';

interface ActionPlanModalProps {
  onClose: () => void;
}

export function ActionPlanModal({ onClose }: ActionPlanModalProps) {
  const [plan, setPlan] = useState('');
  const [isGenerating, setIsGenerating] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, userGender } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    generatePlan();
  }, []);

  const generatePlan = async () => {
    if (!user) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      // Fetch all outputs
      const { data: allOutputs } = await supabase
        .from('station_outputs')
        .select('output_id, content')
        .eq('user_id', user.id);
        
      if (!allOutputs || allOutputs.length === 0) {
        throw new Error('לא נמצאו תוצרים מוקדמים ליצירת תוכנית.');
      }
      
      const filteredOutputs = allOutputs.filter(o => 
        !['user_notepad', 'user_links'].includes(o.output_id)
      );
      
      const outputsData = JSON.stringify(filteredOutputs, null, 2);

      const modelSettingsStr = localStorage.getItem('gemini_model_settings');
      let model = 'gemini-2.5-flash';
      if (modelSettingsStr) {
        try {
          const settings = JSON.parse(modelSettingsStr);
          if (settings.model) model = settings.model;
        } catch (e) {
          console.error('Failed to parse model settings', e);
        }
      }

      const generatedPlan = await generate100DayPlan(model, outputsData, userGender);
      setPlan(generatedPlan);
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'שגיאה ביצירת התוכנית. אנא נסה שוב.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToNotepad = async () => {
    if (!user || !plan) return;
    setIsSaving(true);
    
    try {
      // Get current notepad
      const { data } = await supabase
        .from('station_outputs')
        .select('content')
        .eq('user_id', user.id)
        .eq('output_id', 'user_notepad')
        .single();
        
      const currentNotes = data?.content?.notes || [];
      
      const newNote = {
        id: Date.now().toString(),
        title: 'תוכנית 100 ימים',
        content: plan,
        timestamp: new Date().toISOString()
      };
      
      await supabase
        .from('station_outputs')
        .upsert({
          user_id: user.id,
          output_id: 'user_notepad',
          station_id: 0,
          tool_id: 0,
          content: { notes: [newNote, ...currentNotes] }
        }, { onConflict: 'user_id, output_id' });
        
      alert('נשמר בהצלחה לפנקס הרשימות!');
    } catch (e) {
      console.error('Error saving note', e);
      alert('שגיאה בשמירה לפנקס');
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleDownloadPdf = () => {
    const element = document.getElementById('action-plan-content');
    if (!element) return;
    
    const opt = {
      margin: 10,
      filename: 'תוכנית-100-הימים.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  // Basic markdown to HTML converter for display
  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mt-6 mb-2 text-primary">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mt-8 mb-4 border-b pb-2 text-primary">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-extrabold mt-6 mb-6 text-primary">$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/^\s*-\s+(.*$)/gim, '<li class="ml-4 mb-1 list-disc list-inside">$1</li>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br/>');
      
    // Wrap in initial p tag
    html = `<p class="mb-4">${html}</p>`;
    // Fix orphaned list items by wrapping adjacent lis in ul
    html = html.replace(/(<li.*?>.*?<\/li>(\s*<br\/>\s*)*)+/g, match => `<ul class="mb-4">${match.replace(/<br\/>/g, '')}</ul>`);
    
    return { __html: html };
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm">
      <div 
        className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col h-[90vh] border border-primary/20"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shadow-inner">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-xl sm:text-2xl text-gray-900">מחולל תוכנית 100 הימים</h2>
              <p className="text-sm text-gray-600 mt-1">מבוסס על תוצרי הלמידה שאספת במסלול</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-black/5 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 flex-1 overflow-auto bg-gray-50" id="action-plan-content">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                <Bot className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">מנתח את התוצרים שלך...</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  ה-AI קורא עכשיו את כל החוזקות, האתגרים, והשותפים שזיהית, ומרכיב מהם תוכנית פעולה פרקטית ל-100 הימים הראשונים. זה עשוי לקחת כ-10-20 שניות.
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-red-500 bg-red-50 p-6 rounded-xl border border-red-200">
                <p className="font-bold mb-2">{error}</p>
                <button onClick={generatePlan} className="text-sm underline hover:text-red-700">נסה שוב</button>
              </div>
            </div>
          ) : (
            <div 
              className="prose prose-lg max-w-none text-gray-800 bg-white p-6 sm:p-10 rounded-xl shadow-sm border border-gray-100 min-h-full"
              dangerouslySetInnerHTML={renderMarkdown(plan)}
            />
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t bg-white flex items-center justify-between rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium"
          >
            סגור
          </button>
          
          <div className="flex gap-3">
            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating || !!error}
              className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 font-medium"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">הורד כ-PDF</span>
            </button>
            <button
              onClick={handleSaveToNotepad}
              disabled={isGenerating || !!error || isSaving}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 font-medium shadow-md shadow-primary/20"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              שמור לפנקס הרשימות
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
