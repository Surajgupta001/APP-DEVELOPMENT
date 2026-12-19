/**
 * AuthContext & Route Protection Provider ('src/context/AuthContext.tsx')
 *
 * Manages Supabase session hydration, real-time auth state changes,
 * session persistence preferences, and
 * automatic Expo Router route protection.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
  getRememberSessionPreference,
  signOutUser,
} from '@/services/auth';

const PUBLIC_AUTH_ROUTES = new Set(['index', 'auth']);

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    let isMounted = true;

    const initializeSession = async () => {
      try {
        const shouldRemember = await getRememberSessionPreference();
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!isMounted) return;

        if (data.session && !shouldRemember) {
          const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
          if (signOutError) {
            throw signOutError;
          }
          if (isMounted) {
            setSession(null);
          }
        } else {
          setSession(data.session ?? null);
        }
      } catch (error) {
        console.error('Unable to restore the Supabase session.', error);
        if (isMounted) {
          setSession(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;

      setSession(nextSession ?? null);
    });

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    };

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      appStateSubscription.remove();
    };
  }, []);

  // Protected route & auth redirect guard
  useEffect(() => {
    if (isLoading) return;

    const firstSegment: string = segments[0] ?? 'index';
    const isAuthRoute = PUBLIC_AUTH_ROUTES.has(firstSegment);
    const isApiRoute = firstSegment === 'api';

    if (isApiRoute) return;

    if (session) {
      if (isAuthRoute) {
        router.replace('/(tabs)/chat');
      }
      return;
    }

    if (!session && !isAuthRoute) {
      router.replace('/');
    }
  }, [isLoading, session, segments, router]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setSession(null);
    router.replace('/');
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      signOut,
    }),
    [session, isLoading, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
