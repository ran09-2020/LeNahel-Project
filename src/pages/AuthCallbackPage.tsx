import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '@/integrations/supabase/client';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      if (!supabase) {
        setError('שגיאת מערכת');
        return;
      }

      const hash = window.location.hash;

      // Check for error in URL
      if (hash.includes('error_code=') || hash.includes('error=')) {
        const errorMatch = hash.match(/error_description=([^&]*)/);
        const errorDesc = errorMatch ? decodeURIComponent(errorMatch[1].replace(/\+/g, ' ')) : 'הקישור פג תוקף';
        setError(errorDesc);
        return;
      }

      // Supabase JS auto-extracts the session from hash
      // Check what type of auth event this is
      const typeMatch = hash.match(/type=([^&]*)/);
      const type = typeMatch ? typeMatch[1] : null;

      // Get the session (Supabase JS should have extracted it from the hash)
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        setError('הקישור פג תוקף או לא תקין. בקש קישור חדש.');
        return;
      }

      // Route based on type
      if (type === 'recovery') {
        // Password reset - redirect to reset password page
        navigate('/auth/reset-password', { replace: true });
      } else {
        // Email confirmation or other - go to home
        navigate('/', { replace: true });
      }
    };

    handleCallback();
  }, [navigate]);

  if (error) {
    return (
      <div data-ev-id="ev_14e3ae9f69" className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center p-4">
        <div data-ev-id="ev_2e782ba7c8" className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
          <div data-ev-id="ev_a26a809e72" className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i data-ev-id="ev_4b8f5cfe42" className="fa-solid fa-exclamation-triangle text-red-500 text-2xl" />
          </div>
          <h1 data-ev-id="ev_4027f46caf" className="text-xl font-bold text-text-main mb-2">שגיאה</h1>
          <p data-ev-id="ev_1b5371456d" className="text-text-muted mb-6">{error}</p>
          <button data-ev-id="ev_5037eb66db"
          onClick={() => navigate('/auth')}
          className="w-full py-3 bg-gradient-to-l from-primary to-primary/90 text-white font-bold rounded-xl hover:shadow-lg transition-all">

            חזרה להתחברות
          </button>
        </div>
      </div>);

  }

  // Loading state while processing
  return (
    <div data-ev-id="ev_e1f50a313d" className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center p-4">
      <div data-ev-id="ev_c1dc3104c2" className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
        <div data-ev-id="ev_75b9610d34" className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <i data-ev-id="ev_455ecf1aea" className="fa-solid fa-spinner fa-spin text-primary text-2xl" />
        </div>
        <h1 data-ev-id="ev_f58190e156" className="text-xl font-bold text-text-main mb-2">מעבד...</h1>
        <p data-ev-id="ev_7c0a942684" className="text-text-muted">אנא המתן</p>
      </div>
    </div>);

}