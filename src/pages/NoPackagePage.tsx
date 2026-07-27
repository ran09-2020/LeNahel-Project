import { useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';

export default function NoPackagePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const phoneNumber = '972543136363';
  
  const getWhatsAppLink = () => {
    const name = user?.user_metadata?.full_name || 'ללא שם';
    const email = user?.email || 'ללא אימייל';
    
    const message = `היי רענן, נרשמתי הרגע לאתר מנהל.פלוס ואשמח שתפתח לי הרשאות.\nשם: ${name}\nאימייל: ${email}`;
    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fa-solid fa-lock text-3xl text-gray-400" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          אין לך חבילה פעילה
        </h1>
        
        <p className="text-gray-600 mb-8 leading-relaxed">
          החשבון שלך נוצר בהצלחה, אך טרם שויכה אליו חבילה (כניסה לתפקיד או ניהול שוטף).
          <br /><br />
          אנא צור קשר עם ההנהלה כדי לרכוש חבילה ולהתחיל להשתמש במערכת.
        </p>

        <div className="flex flex-col gap-3">
          <a 
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <i className="fa-brands fa-whatsapp text-xl" />
            שלח הודעת וואטסאפ
          </a>

          <button 
            onClick={() => window.location.href = 'mailto:raanan.arbel@gmail.com'}
            className="w-full bg-[#1e3a5f] hover:bg-[#152a45] text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <i className="fa-regular fa-envelope" />
            שלח אימייל
          </button>
          
          <button 
            onClick={() => navigate('/auth')}
            className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-medium py-3 px-4 rounded-xl transition-colors border border-gray-200 mt-2"
          >
            חזרה להתחברות
          </button>
        </div>
      </div>
    </div>
  );
}
