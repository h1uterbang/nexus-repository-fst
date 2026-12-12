'use client';

import React from 'react';
type User = { id: string; email: string };
type Session = { user: User };
import { isMockUiEnabled } from '@/lib/constants';
import { getMockSession, subscribeMockAuth } from '@/lib/mock/store';
import { call } from '@/lib/api';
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

    function sync(data: { session: Session | null; profile: Profile | null }) {
      if (!active) return;
      setSession(data.session);
      setProfile(data.profile);
      setLoading(false);
    }
    const login = (event: Event) => {
      active = true;
      sync((event as CustomEvent).detail);
      active = false;
    };
    window.addEventListener('login', login);
    call<Parameters<typeof sync>[0]>('session', {})
      .then(sync)
      .catch(() => sync({ session: null, profile: null }));
    return () => {
      active = false;
      window.removeEventListener('login', login);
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
