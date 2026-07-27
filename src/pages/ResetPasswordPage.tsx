import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValidLink, setIsValidLink] = useState(true);

  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  // Check if we have a valid recovery session
  useEffect(() => {
    const checkSession = async () => {
      const hash = window.location.hash;

      // Check for error in URL (expired link)
      if (hash.includes('error_code=') || hash.includes('error=')) {
        setIsValidLink(false);
        setError('הקישור פג תוקף או לא תקין. בקש קישור חדש.');
        return;
      }

      // Check for valid recovery token in hash (direct link from email)
      if (hash.includes('access_token=') && hash.includes('type=recovery')) {
        setIsValidLink(true);
        return;
      }
      
      // No token in hash - check if we have an existing session (came from callback)
      if (!supabase) {
        setIsValidLink(false);
        setError('קישור לא תקין. בקש קישור חדש מדף ההתחברות.');
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        // We have a valid session (likely from callback redirect)
        setIsValidLink(true);
      } else {
        // No session and no token - invalid access
        setIsValidLink(false);
        setError('קישור לא תקין. בקש קישור חדש מדף ההתחברות.');
      }
    };

    checkSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    if (password.length < 6) {
      setError('הסיסמה צריכה להכיל לפחות 6 תווים');
      return;
    }

    setLoading(true);

    const { error } = await updatePassword(password);

    if (error) {
      setError(translateError(error));
    } else {
      setSuccess('הסיסמה עודכנה בהצלחה! מעביר אותך להתחברות...');
      setTimeout(() => {
        navigate('/auth');
      }, 2000);
    }

    setLoading(false);
  };

  const translateError = (error: string): string => {
    if (error.includes('Password should be at least')) {
      return 'הסיסמה צריכה להכיל לפחות 6 תווים';
    }
    if (error.includes('Auth session missing')) {
      return 'הקישור פג תוקף. בקש קישור חדש.';
    }
    return error;
  };

  return (
    <div data-ev-id="ev_4dc38f0480" className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center p-4">
      <div data-ev-id="ev_20fdf779f3" className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        {/* Logo/Title */}
        <div data-ev-id="ev_9506a09dc3" className="text-center mb-8">
          <div data-ev-id="ev_0289acc320" className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <i data-ev-id="ev_46a1d77ac1" className="fa-solid fa-key text-white text-2xl" />
          </div>
          <h1 data-ev-id="ev_3ee5de79be" className="text-2xl font-bold text-primary">לנהל.פלוס</h1>
          <p data-ev-id="ev_1a4491b5e0" className="text-text-muted text-sm mt-3">הגדרת סיסמה חדשה</p>
        </div>

        {!isValidLink ?
        // Invalid or expired link
        <div data-ev-id="ev_b671a689c1" className="text-center">
            <div data-ev-id="ev_926eaa4385" className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
              {error}
            </div>
            <button data-ev-id="ev_a8492954d7"
          onClick={() => navigate('/auth')}
          className="w-full py-3 bg-gradient-to-l from-primary to-primary/90 text-white font-bold rounded-xl hover:shadow-lg transition-all">

              חזרה להתחברות
            </button>
          </div> :

        // Valid link - show password form
        <form data-ev-id="ev_4a66d3a2ed" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div data-ev-id="ev_c4b3a464b1">
              <label data-ev-id="ev_08be48f3df" className="block text-sm font-medium text-text-main mb-1">סיסמה חדשה</label>
              <input data-ev-id="ev_8e550323cd"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="••••••••"
            required
            minLength={6}
            dir="ltr" />

            </div>

            <div data-ev-id="ev_5ffd97a312">
              <label data-ev-id="ev_937687141c" className="block text-sm font-medium text-text-main mb-1">אימות סיסמה</label>
              <input data-ev-id="ev_f5c71a0333"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="••••••••"
            required
            minLength={6}
            dir="ltr" />

            </div>

            {error &&
          <div data-ev-id="ev_d3cf7bd0ef" className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
          }

            {success &&
          <div data-ev-id="ev_33ca984ffd" className="bg-green-50 text-green-600 px-4 py-3 rounded-xl text-sm">
                {success}
              </div>
          }

            <button data-ev-id="ev_9dbf76ddb7"
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-l from-primary to-primary/90 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed">

              {loading ?
            <i data-ev-id="ev_8b98af6a6c" className="fa-solid fa-spinner fa-spin" /> :

            'עדכן סיסמה'
            }
            </button>
          </form>
        }

        {/* Back to login */}
        <div data-ev-id="ev_785149f60e" className="text-center mt-6">
          <button data-ev-id="ev_0ec751584e"
          onClick={() => navigate('/auth')}
          className="text-primary hover:underline text-sm">

            חזרה להתחברות
          </button>
        </div>
      </div>
    </div>);

}