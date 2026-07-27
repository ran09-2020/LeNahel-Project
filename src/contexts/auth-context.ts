import { createContext } from 'react';
import type { User, Session } from '@supabase/supabase-js';

export type GenderOption = 'male' | 'female';

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, userGender: GenderOption, mentorGender: GenderOption) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPasswordRequest: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  userPackage: string | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
