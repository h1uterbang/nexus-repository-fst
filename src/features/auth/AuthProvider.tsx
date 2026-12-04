'use client';

import React from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isMockUiEnabled } from '@/lib/constants';
import { getMockSession, subscribeMockAuth } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import type { Profile } from '@/types';
import { authService } from './authService';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadProfile = React.useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    try {
      const nextProfile = await authService.getProfile(userId);
      setProfile(nextProfile);
    } catch {
      setProfile(null);
    }
  }, []);

  React.useEffect(() => {
    let active = true;

    if (isMockUiEnabled) {
      const syncMock = () => {
        if (!active) return;
        const mock = getMockSession();
        if (mock) {
          setSession({ user: mock.user } as unknown as Session);
          setProfile(mock.profile);
        } else {
          setSession(null);
          setProfile(null);
        }
        setLoading(false);
      };

      syncMock();
      const unsubscribe = subscribeMockAuth(syncMock);
      return () => {
        active = false;
        unsubscribe();
      };
    }

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        setSession(data.session);
        await loadProfile(data.session?.user?.id);
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      await loadProfile(nextSession?.user?.id);
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = React.useCallback(async () => {
    if (isMockUiEnabled) {
      const mock = getMockSession();
      setProfile(mock?.profile ?? null);
      return;
    }
    await loadProfile(session?.user?.id);
  }, [loadProfile, session?.user?.id]);

  const signOut = React.useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAdmin: profile?.role === 'admin',
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
