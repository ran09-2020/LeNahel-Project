/**
 * Screen shown when a demo mode has expired or is invalid
 */

interface ModeExpiredScreenProps {
  reason: string;
}

export function ModeExpiredScreen({ reason }: ModeExpiredScreenProps) {
  return (
    <div data-ev-id="ev_715b1cca2d" className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div data-ev-id="ev_1aae213259" className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
        <div data-ev-id="ev_a4cdd81e9d" className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i data-ev-id="ev_3bd8c7ff5d" className="fa-solid fa-clock text-2xl text-orange-500" />
        </div>
        
        <h1 data-ev-id="ev_7a666a36c6" className="text-xl font-bold text-gray-800 mb-2">
          הגישה לדמו הסתיימה
        </h1>
        
        <p data-ev-id="ev_2c15a89b02" className="text-gray-600 mb-6">
          {reason === 'פג תוקף' ?
          'תוקף הגישה למצב זה פג. פנה למנהל המערכת לקבלת גישה מחודשת.' :
          'המצב המבוקש אינו קיים או לא פעיל. פנה למנהל המערכת.'
          }
        </p>
        
        <div data-ev-id="ev_ed830879a1" className="text-sm text-gray-400">
          סיבה: {reason}
        </div>
      </div>
    </div>);

}