import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AuthContext } from '@/contexts/auth-context';
import type { User, Session } from '@supabase/supabase-js';

import { isDevPreview } from '@/lib/devPreview';

// Mock user for development preview - using valid UUID format
const DEV_MOCK_USER: User = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'dev@preview.local',
  created_at: new Date().toISOString(),
  app_metadata: {},
  user_metadata: { full_name: 'משתמש פיתוח', user_gender: 'male', mentor_gender: 'male' },
  aud: 'authenticated',
  role: 'authenticated',
} as User;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userPackage, setUserPackage] = useState<string | null>(null);

  useEffect(() => {
    // In dev preview, use mock user
    if (isDevPreview()) {
      setUser(DEV_MOCK_USER);
      setLoading(false);
      return;
    }

    if (!supabase) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      setUser(user);
      if (user) {
        const { data } = await supabase.from('user_packages').select('package_type').eq('email', user.email).single();
        setUserPackage(data?.package_type || 'none');
      } else {
        setUserPackage(null);
      }
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          const { data } = await supabase.from('user_packages').select('package_type').eq('email', session.user.email).single();
          setUserPackage(data?.package_type || 'none');
        } else {
          setUserPackage(null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, userGender: 'male' | 'female' = 'male', mentorGender: 'male' | 'female' = 'male') => {
    if (!supabase) return { error: 'Database not available' };
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, user_gender: userGender, mentor_gender: mentorGender }
      }
    });
    
    return { error: error?.message ?? null };
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: 'Database not available' };
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    // Clear local data to prevent next user from inheriting it
    localStorage.clear();
    sessionStorage.clear();
  };

  const resetPasswordRequest = async (email: string) => {
    if (!supabase) return { error: 'Database not available' };
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });
    
    return { error: error?.message ?? null };
  };

  const updatePassword = async (newPassword: string) => {
    if (!supabase) return { error: 'Database not available' };
    
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    
    return { error: error?.message ?? null };
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut, resetPasswordRequest, updatePassword, userPackage }}>
      {children}
    </AuthContext.Provider>
  );
}



