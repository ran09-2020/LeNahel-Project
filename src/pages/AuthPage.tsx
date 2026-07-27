import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router';
import { supabase } from '@/integrations/supabase/client';
import type { GenderOption } from '@/contexts/auth-context';

type AuthMode = 'login' | 'signup' | 'forgot';

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userGender, setUserGender] = useState<GenderOption>('male');
  const [mentorGender, setMentorGender] = useState<GenderOption>('male');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const { signIn, signUp, resetPasswordRequest } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        setError(translateError(error));
      } else {
        // Update gender preferences after successful login
        if (supabase) {
          await supabase.auth.updateUser({
            data: { user_gender: userGender, mentor_gender: mentorGender }
          });
        }
        navigate('/');
      }
    } else if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('נא להזין שם מלא');
        setLoading(false);
        return;
      }
      const { error } = await signUp(email, password, fullName, userGender, mentorGender);
      if (error) {
        setError(translateError(error));
      } else {
        setSuccess('נרשמת בהצלחה! אפשר להתחבר עכשיו.');
        setMode('login');
      }
    } else if (mode === 'forgot') {
      const { error } = await resetPasswordRequest(email);
      if (error) {
        setError(translateError(error));
      } else {
        setSuccess('נשלח אליך מייל עם קישור לאיפוס הסיסמה. בדוק את תיבת הדואר שלך.');
      }
    }

    setLoading(false);
  };

  const translateError = (error: string): string => {
    if (error.includes('Invalid login credentials')) {
      return 'אימייל או סיסמה שגויים';
    }
    if (error.includes('Email not confirmed')) {
      return 'האימייל לא אומת. בדוק את תיבת הדואר שלך';
    }
    if (error.includes('User already registered')) {
      return 'המשתמש כבר רשום במערכת';
    }
    if (error.includes('Password should be at least')) {
      return 'הסיסמה צריכה להכיל לפחות 6 תווים';
    }
    if (error.includes('User not found')) {
      return 'לא נמצא משתמש עם אימייל זה';
    }
    return error;
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
  };

  const getTitle = () => {
    switch (mode) {
      case 'login':return 'התחברות לחשבון';
      case 'signup':return 'יצירת חשבון חדש';
      case 'forgot':return 'איפוס סיסמה';
    }
  };

  const getButtonText = () => {
    switch (mode) {
      case 'login':return 'התחברות';
      case 'signup':return 'הרשמה';
      case 'forgot':return 'שלח קישור לאיפוס';
    }
  };

  return (
    <div data-ev-id="ev_791e5105e6" className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center p-4">
      <div data-ev-id="ev_0cd12ede77" className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        {/* Logo/Title */}
        <div data-ev-id="ev_5cf02bd35b" className="text-center mb-8">
          <div data-ev-id="ev_9ee6ec8340" className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <i data-ev-id="ev_a8f7b19d92" className="fa-solid fa-hat-wizard text-white text-2xl" />
          </div>
          <h1 data-ev-id="ev_3da93caabf" className="text-2xl font-bold text-primary">לנהל.פלוס</h1>
          <p data-ev-id="ev_a508af0074" className="text-text-muted mt-1">המנטור האישי שלך</p>
          <p data-ev-id="ev_32a49be5da" className="text-text-muted text-sm mt-3">{getTitle()}</p>
        </div>

        {/* Form */}
        <form data-ev-id="ev_a9433626e9" onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'signup' &&
          <div data-ev-id="ev_9081a61ea8">
            <label data-ev-id="ev_5ceb4c5390" className="block text-sm font-medium text-text-main mb-1">שם מלא</label>
            <input data-ev-id="ev_162927859a"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="ישראל ישראלי" />
          </div>
          }

          {/* Gender Selection - shown in both login and signup */}
          {mode !== 'forgot' &&
          <>
            <div data-ev-id="ev_gender_user" className="bg-gray-50 p-4 rounded-xl">
              <label data-ev-id="ev_3b70b9cef0" className="block text-sm font-medium text-text-main mb-3">פנה אליי בלשון:</label>
              <div data-ev-id="ev_db206daeef" className="flex gap-6">
                <label data-ev-id="ev_2f690fff73" className="flex items-center gap-2 cursor-pointer">
                  <input data-ev-id="ev_cd2ec989d7"
                  type="radio"
                  name="userGender"
                  value="female"
                  checked={userGender === 'female'}
                  onChange={() => setUserGender('female')}
                  className="w-4 h-4 text-primary focus:ring-primary" />
                  <span data-ev-id="ev_85ac844b6f" className="text-text-main">נקבה</span>
                </label>
                <label data-ev-id="ev_2c3ab43432" className="flex items-center gap-2 cursor-pointer">
                  <input data-ev-id="ev_810fc649b0"
                  type="radio"
                  name="userGender"
                  value="male"
                  checked={userGender === 'male'}
                  onChange={() => setUserGender('male')}
                  className="w-4 h-4 text-primary focus:ring-primary" />
                  <span data-ev-id="ev_8381778800" className="text-text-main">זכר</span>
                </label>
              </div>
            </div>

            <div data-ev-id="ev_gender_mentor" className="bg-gray-50 p-4 rounded-xl">
              <label data-ev-id="ev_b7450382ef" className="block text-sm font-medium text-text-main mb-3">המנטור ידבר בלשון:</label>
              <div data-ev-id="ev_3e956f0569" className="flex gap-6">
                <label data-ev-id="ev_c01f613e7c" className="flex items-center gap-2 cursor-pointer">
                  <input data-ev-id="ev_885b1df5a9"
                  type="radio"
                  name="mentorGender"
                  value="female"
                  checked={mentorGender === 'female'}
                  onChange={() => setMentorGender('female')}
                  className="w-4 h-4 text-primary focus:ring-primary" />
                  <span data-ev-id="ev_5ce63cf3ee" className="text-text-main">נקבה</span>
                </label>
                <label data-ev-id="ev_377cb657b6" className="flex items-center gap-2 cursor-pointer">
                  <input data-ev-id="ev_8304f9f5b5"
                  type="radio"
                  name="mentorGender"
                  value="male"
                  checked={mentorGender === 'male'}
                  onChange={() => setMentorGender('male')}
                  className="w-4 h-4 text-primary focus:ring-primary" />
                  <span data-ev-id="ev_8043352c58" className="text-text-main">זכר</span>
                </label>
              </div>
            </div>
          </>
          }
          
          <div data-ev-id="ev_ecdeb792b7">
            <label data-ev-id="ev_e45e45ba99" className="block text-sm font-medium text-text-main mb-1">אימייל</label>
            <input data-ev-id="ev_36840b3746"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="email@example.com"
            required
            dir="ltr" />

          </div>

          {mode !== 'forgot' &&
          <div data-ev-id="ev_e4d3e49089">
              <div data-ev-id="ev_e9cfd23d07" className="flex justify-between items-center mb-1">
                <label data-ev-id="ev_6cef8caeaf" className="block text-sm font-medium text-text-main">סיסמה</label>
                {mode === 'login' &&
              <button data-ev-id="ev_4326e8e9f9"
              type="button"
              onClick={() => switchMode('forgot')}
              className="text-primary hover:underline text-sm">

                    שכחתי סיסמה?
                  </button>
              }
              </div>
              <input data-ev-id="ev_307adb39a7"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="••••••••"
            required
            minLength={6}
            dir="ltr" />

            </div>
          }

          {error &&
          <div data-ev-id="ev_0ed40cfaab" className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          }

          {success &&
          <div data-ev-id="ev_185ab61fd6" className="bg-green-50 text-green-600 px-4 py-3 rounded-xl text-sm">
              {success}
            </div>
          }

          <button data-ev-id="ev_43968a319f"
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-l from-primary to-primary/90 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed">

            {loading ?
            <i data-ev-id="ev_0fdbf0a591" className="fa-solid fa-spinner fa-spin" /> :

            getButtonText()
            }
          </button>
        </form>

        {/* Toggle Links */}
        <div data-ev-id="ev_f821c6ad8f" className="text-center mt-6 flex flex-col gap-2">
          {mode === 'login' &&
          <button data-ev-id="ev_2c970473bc"
          onClick={() => switchMode('signup')}
          className="text-primary hover:underline text-sm">

              אין לך חשבון? הירשם עכשיו
            </button>
          }
          
          {mode === 'signup' &&
          <button data-ev-id="ev_a9aef10ddd"
          onClick={() => switchMode('login')}
          className="text-primary hover:underline text-sm">

              יש לך חשבון? התחבר
            </button>
          }
          
          {mode === 'forgot' &&
          <button data-ev-id="ev_fec3cfd358"
          onClick={() => switchMode('login')}
          className="text-primary hover:underline text-sm">

              חזרה להתחברות
            </button>
          }
        </div>
      </div>
    </div>);

}