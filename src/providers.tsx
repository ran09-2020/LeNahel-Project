import { type ReactNode } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { VoiceSettingsProvider } from '@/contexts/VoiceSettingsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';

/**
 * ⚠️ App-wide providers. Add new providers here — they'll be available in all routes.
 *
 * Usage:
 *   <SomeProvider>
 *     {children}
 *   </SomeProvider>
 *
 * Note: BrowserRouter is already in main.tsx — do NOT add it here.
 */

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <VoiceSettingsProvider>
          {children}
        </VoiceSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
