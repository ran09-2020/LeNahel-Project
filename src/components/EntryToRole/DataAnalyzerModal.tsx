import { useState } from 'react';
import { X, Bot, Loader2 } from 'lucide-react';
import { analyzeRawData } from '@/lib/gemini';
import { useAuth } from '@/hooks/useAuth';

interface DataAnalyzerModalProps {
  onClose: () => void;
  onAnalyzeComplete: (insights: string) => void;
}

export function DataAnalyzerModal({ onClose, onAnalyzeComplete }: DataAnalyzerModalProps) {
  const [rawData, setRawData] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { userGender } = useAuth();

  const handleAnalyze = async () => {
    if (!rawData.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // Use the gemini model settings from local storage or default to flash for fast analysis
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

      const insights = await analyzeRawData(model, rawData, userGender);
      onAnalyzeComplete(insights);
      onClose();
    } catch (err) {
      console.error('Analysis error:', err);
      setError('שגיאה בניתוח הנתונים. אנא נסה שוב.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div 
        className="bg-white w-full max-w-2xl rounded-2xl shadow-xl flex flex-col h-[80vh]"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">ניתוח נתונים אוטומטי</h2>
              <p className="text-sm text-gray-500">הדבק כאן טקסט, טבלאות מאקסל או סקרים - וה-AI יפיק תובנות.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 flex flex-col min-h-0">
          <textarea
            value={rawData}
            onChange={(e) => setRawData(e.target.value)}
            disabled={isAnalyzing}
            placeholder='הדבק לכאן נתונים גולמיים (ציוני מיצ"ב, דוח מפקח, תוצאות סקר אקלים...)'
            className="w-full flex-1 p-4 border rounded-xl text-gray-700 bg-gray-50 focus:bg-white resize-none focus:outline-none focus:border-primary transition-colors text-right"
          />
          {error && (
            <div className="mt-3 text-red-500 text-sm">{error}</div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex items-center justify-between rounded-b-2xl">
          <button
            onClick={onClose}
            disabled={isAnalyzing}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            ביטול
          </button>
          
          <button
            onClick={handleAnalyze}
            disabled={!rawData.trim() || isAnalyzing}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 font-medium shadow-sm hover:shadow-md"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                מנתח נתונים...
              </>
            ) : (
              <>
                <Bot className="w-4 h-4" />
                הפק תובנות
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
