import { useAuth } from '@/hooks/useAuth';
import type { GenderOption } from '@/lib/constants';

/**
 * Hook for gender-aware text in UI components.
 * Returns the appropriate text based on user's gender preference.
 * 
 * Usage:
 * const g = useGenderedText();
 * g('התחל', 'התחילי')  // Returns 'התחילי' for female, 'התחל' for male
 */
export function useGenderedText() {
  const { user } = useAuth();
  const userGender = (user?.user_metadata?.user_gender as GenderOption) || 'male';
  const isFemale = userGender === 'female';

  /**
   * Returns gender-appropriate text
   * @param male - Text for male users
   * @param female - Text for female users
   */
  const g = (male: string, female: string): string => {
    return isFemale ? female : male;
  };

  return { g, isFemale, userGender };
}
