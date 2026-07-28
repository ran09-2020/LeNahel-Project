import { useState, useRef, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, Check, BookOpen } from 'lucide-react';
import { useGenderedText } from '@/hooks/useGenderedText';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
}

export function WelcomeModal({ isOpen, onClose }: WelcomeModalProps) {
  const { g } = useGenderedText();
  const [showHowTo, setShowHowTo] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const howToRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showHowTo && howToRef.current) {
      setTimeout(() => {
        howToRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  }, [showHowTo]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <div 
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border/50 bg-muted/30">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-500" />
            פתיח והנחיות עבודה
          </h2>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-4 text-foreground/90 leading-relaxed text-sm md:text-base">
            <h3 className="text-lg font-bold text-foreground">{g('ברוך הבא למסלול הליווי למנהלים חדשים', 'ברוכה הבאה למסלול הליווי למנהלות חדשות')}</h3>
            <p>
              ערכת עבודה זו נועדה ללוות {g('אותך', 'אותך')} במהלך תקופת הכניסה לתפקיד - אחת התקופות המאתגרות והמשמעותיות ביותר בקריירה הניהולית.
            </p>
            <p>
              <strong>{g('מנהל חדש אינו נכנס לבית ספר ריק;', 'מנהלת חדשה אינה נכנסת לבית ספר ריק;')}</strong> {g('הוא נכנס לארגון חי ופועל. כבר מן היום הראשון עליו להבטיח את המשך פעילותו התקינה של בית הספר, ובמקביל להכיר לעומק את האנשים, התרבות הארגונית והמציאות שאליה נכנס.', 'היא נכנסת לארגון חי ופועל. כבר מן היום הראשון עליה להבטיח את המשך פעילותו התקינה של בית הספר, ובמקביל להכיר לעומק את האנשים, התרבות הארגונית והמציאות שאליה נכנסת.')} האתגר המרכזי אינו רק לנהל את השוטף, אלא <strong>לדעת מתי נכון לפעול מיד ומתי נכון לעצור, ללמוד ולהחליט רק לאחר שנבנתה תמונת מצב רחבה ומבוססת.</strong>
            </p>
            <p>
              <strong>כניסה נכונה לתפקיד מתחילה בלמידה שיטתית</strong> – באמצעות שיחות, תצפיות, עיון בנתונים, והצלבת מקורות המידע. הערכה אינה מציעה דרך אחת נכונה לנהל בית ספר, אך היא מציעה דרך סדורה להיכנס לתפקיד: <strong>דרך שמבוססת על הקשבה לפני פעולה, על למידה לפני שינוי, ועל שותפות לפני הובלה.</strong>
            </p>
            <p className="font-medium pt-2">
              מאחלים {g('לך', 'לך')} הצלחה רבה במסע הניהולי החדש,
              <br />
              ד"ר זיו גלעד ורענן ארבל
            </p>
          </div>

          {/* Accordion */}
          <div className="border border-amber-500/20 rounded-xl overflow-hidden bg-amber-500/5 mt-6">
            <button 
              onClick={() => setShowHowTo(!showHowTo)}
              className="w-full flex items-center justify-between p-4 font-bold text-foreground hover:bg-muted/30 transition-colors"
            >
              כיצד לעבוד עם הערכה?
              {showHowTo ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
            </button>
            
            {showHowTo && (
              <div ref={howToRef} className="p-5 border-t border-border/50 space-y-6 text-sm md:text-base">
                
                <div>
                  <ul className="list-disc list-inside space-y-1.5 text-foreground/80">
                    <li>הערכה בנויה כמרחב עבודה דיגיטלי הכולל שבע תחנות מפתח וכלי עבודה תואמים.</li>
                    <li><strong>תחנות וכלים:</strong> {g('בכל תחנה תמצא כלים מעשיים שיעזרו לך למפות את המצב הקיים ולתכנן קדימה.', 'בכל תחנה תמצאי כלים מעשיים שיעזרו לך למפות את המצב הקיים ולתכנן קדימה.')}</li>
                    <li><strong>יצירת תוצרים:</strong> {g('כל משימה שתשלים תישמר אוטומטית בענן כ"תוצר" אישי שלך, ותקדם את מד ההתקדמות בסרגל הצד.', 'כל משימה שתשלימי תישמר אוטומטית בענן כ"תוצר" אישי שלך, ותקדם את מד ההתקדמות בסרגל הצד.')}</li>
                    <li><strong>סיכום ותובנות בינה מלאכותית:</strong> {g('בלשונית "סיכום תוצרים", המערכת תנתח את כל מה שכתבת ותפיק עבורך דוח ניהולי אישי (נקודות חוזק, שטחים עיוורים ושאלות להמשך חשיבה).', 'בלשונית "סיכום תוצרים", המערכת תנתח את כל מה שכתבת ותפיק עבורך דוח ניהולי אישי (נקודות חוזק, שטחים עיוורים ושאלות להמשך חשיבה).')}</li>
                    <li><strong>מרכז הבקרה האישי:</strong> {g('בסרגל הצד תוכל תמיד לעקוב אחר ההתקדמות, לנהל פנקסי רשימות אישיים, לשמור קישורים לאתרים חשובים, ולמצוא מידע שימושי נוסף.', 'בסרגל הצד תוכלי תמיד לעקוב אחר ההתקדמות, לנהל פנקסי רשימות אישיים, לשמור קישורים לאתרים חשובים, ולמצוא מידע שימושי נוסף.')}</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-foreground mb-2">המלצות לעבודה נכונה:</h4>
                  <ul className="space-y-1.5 text-foreground/80">
                    <li className="flex gap-2 items-start"><Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" /><span><strong>{g('התקדם', 'התקדמי')}</strong> לפי סדר התחנות.</span></li>
                    <li className="flex gap-2 items-start"><Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" /><span><strong>{g('מלא', 'מלאי')}</strong> את הכלים תוך כדי העבודה ולא בדיעבד.</span></li>
                    <li className="flex gap-2 items-start"><Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" /><span><strong>{g('כתוב', 'כתבי')}</strong> בקצרה — אין צורך למלא כל שורה.</span></li>
                    <li className="flex gap-2 items-start"><Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" /><span><strong>{g('חזור', 'חזרי')}</strong> לכלים {g('ועדכן', 'ועדכני')} אותם כאשר מצטבר מידע חדש.</span></li>
                    <li className="flex gap-2 items-start"><Check className="w-4 h-4 text-emerald-500 mt-1 shrink-0" /><span><strong>אל {g('תמהר', 'תמהרי')}</strong> להסיק מסקנות. {g('המתן', 'המתיני')} עד שמידע דומה יופיע ממספר מקורות.</span></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-foreground mb-2">מה יישאר {g('בידך', 'בידך')} בסיום העבודה?</h4>
                  <ul className="list-square list-inside space-y-1.5 text-foreground/80 pr-1">
                    <li>מיפוי מסודר של נקודת המוצא {g('שלך', 'שלך')}.</li>
                    <li>תיעוד שיחות הלמידה {g('שקיימת', 'שקיימת')} וסיכומי תצפיות.</li>
                    <li>עיקרי המידע שעלו ממסמכים ומנתונים.</li>
                    <li>תמונת מצב מבוססת של בית הספר.</li>
                    <li>מוקדי הפעולה שנבחרו ומפת השותפים המרכזיים.</li>
                    <li>תוכנית עבודה ראשונית המבוססת על תהליך הלמידה.</li>
                  </ul>
                </div>

                <div className="bg-amber-500/10 p-3 rounded-lg border border-amber-500/20 text-amber-900 font-medium text-center">
                  {g('זכור', 'זכרי')}: מטרת הערכה אינה למלא טפסים. מטרתה לסייע {g('לך', 'לך')} לקבל החלטות טובות יותר, המבוססות על היכרות אמיתית עם בית הספר.
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border/50 bg-muted/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors">
            <input 
              type="checkbox" 
              className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
            />
            אל תראה לי את זה שוב
          </label>
          <button 
            onClick={() => onClose(dontShowAgain)}
            className="w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors shadow-sm"
          >
            הבנתי, תודה
          </button>
        </div>
      </div>
    </div>
  );
}
