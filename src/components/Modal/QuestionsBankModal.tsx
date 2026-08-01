import { X, HelpCircle, User, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { QUESTIONS_BANK_DATA } from '@/lib/questionsBank';
import { useGenderedText } from '@/hooks/useGenderedText';

interface QuestionsBankModalProps {
  onClose: () => void;
}

export function QuestionsBankModal({ onClose }: QuestionsBankModalProps) {
  const [openRoleId, setOpenRoleId] = useState<string | null>(null);
  const { g } = useGenderedText();

  return (
    <div data-ev-id="ev_qbm_overlay" className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div data-ev-id="ev_qbm_container" className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">מאגר שאלות מומלץ לשיחות למידה</h2>
              <p className="text-primary-foreground/80 text-sm mt-0.5">{g('בחר', 'בחרי')} את בעל התפקיד ו{g('היעזר', 'היעזרי')} בשאלות הממוקדות</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
            aria-label="סגור"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          
          {/* Intro Box */}
          <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl mb-6 shadow-sm">
            <h3 className="font-bold text-primary mb-2">מאגר השאלות</h3>
            <div className="text-primary/90 text-sm whitespace-pre-wrap leading-relaxed">
              מאגר השאלות נועד להרחיב את ארגז הכלים {g('שלך', 'שלך')}. המאגר כולל שאלות נוספות שיעזרו {g('לך', 'לך')} לנהל שיח למידה עשיר ורב פנים כדי למפות את התרבות הארגונית ואת צרכי בית הספר {g('שלך', 'שלך')}. המטרה הסופית היא לבנות {g('לעצמך', 'לעצמך')} תכנית פעולה מבוססת מידע ומבוססת נתונים.
              <br />
              אין צורך להשתמש בכל השאלות.
              <br />
              {g('בחר', 'בחרי')} את השאלות המתאימות למטרת השיחה, {g('אפשר', 'אפשרי')} למרואיין להרחיב בנושאים החשובים לו, ו{g('היעזר', 'היעזרי')} בשאלות כבסיס לשיחה פתוחה ולא כרשימת שאלות שיש לעבור עליה אחת לאחת.
            </div>
          </div>

          <div className="space-y-4">
            {QUESTIONS_BANK_DATA.map(role => (
              <div 
                key={role.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <button
                  className="w-full px-5 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors focus:outline-none"
                  onClick={() => setOpenRoleId(openRoleId === role.id ? null : role.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg text-primary">
                      <User className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-lg text-gray-800">{role.role}</span>
                  </div>
                  {openRoleId === role.id ? 
                    <ChevronUp className="w-5 h-5 text-gray-400" /> : 
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  }
                </button>
                
                {openRoleId === role.id && (
                  <div className="p-5 pt-2 border-t border-gray-100 bg-gray-50/30">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {role.categories.map((cat, idx) => (
                        <div key={idx} className="space-y-3">
                          <h4 className="font-bold text-primary border-b border-primary/20 pb-1.5 inline-block">
                            {cat.title}
                          </h4>
                          <ul className="space-y-2">
                            {cat.questions.map((q, qIdx) => (
                              <li key={qIdx} className="flex items-start gap-2 text-sm text-gray-700">
                                <span className="text-primary mt-0.5 font-bold">•</span>
                                <span className="leading-relaxed">{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
