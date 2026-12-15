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

export const DEFAULT_AUTH_CONTEXT: AuthContextValue = {
  session: null,
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  refreshProfile: async () => {},
  signOut: async () => {},
};

export const AuthContext = React.createContext<AuthContextValue>(DEFAULT_AUTH_CONTEXT);

type AuthStatePayload = { session: Session | null; profile: Profile | null };

const SESSION_STALE_MS = 5 * 60 * 1000;
let cachedAuthState: (AuthStatePayload & { resolvedAt: number }) | null = null;
let inflightSessionPromise: Promise<AuthStatePayload> | null = null;

function isAuthCacheFresh(): boolean {
  return Boolean(cachedAuthState && Date.now() - cachedAuthState.resolvedAt < SESSION_STALE_MS);
}

async function fetchSessionDeduped(force = false): Promise<AuthStatePayload> {
  if (!force && isAuthCacheFresh() && cachedAuthState) {
    return { session: cachedAuthState.session, profile: cachedAuthState.profile };
  }
  if (!inflightSessionPromise) {
    inflightSessionPromise = call<AuthStatePayload>('session', {})
      .then((data) => {
        cachedAuthState = { ...data, resolvedAt: Date.now() };
        return data;
      })
      .catch(() => {
        const empty: AuthStatePayload = { session: null, profile: null };
        cachedAuthState = { ...empty, resolvedAt: Date.now() };
        return empty;
      })
      .finally(() => {
        inflightSessionPromise = null;
      });
  }
  return inflightSessionPromise;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(() =>
    !isMockUiEnabled && cachedAuthState ? cachedAuthState.session : null
  );
  const [profile, setProfile] = React.useState<Profile | null>(() =>
    !isMockUiEnabled && cachedAuthState ? cachedAuthState.profile : null
  );
  const [loading, setLoading] = React.useState(() =>
    isMockUiEnabled ? true : !isAuthCacheFresh()
  );

  const loadProfile = React.useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    try {
      const nextProfile = await authService.getProfile(userId);
      setProfile(nextProfile);
      if (cachedAuthState) {
        cachedAuthState = { ...cachedAuthState, profile: nextProfile, resolvedAt: Date.now() };
      }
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

    function sync(data: AuthStatePayload) {
      if (!active) return;
      setSession(data.session);
      setProfile(data.profile);
      setLoading(false);
    }

    const onLogin = (event: Event) => {
      const detail = (event as CustomEvent<AuthStatePayload>).detail;
      if (detail) {
        cachedAuthState = { ...detail, resolvedAt: Date.now() };
        sync(detail);
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'hidden' || isAuthCacheFresh()) return;
      void fetchSessionDeduped(true).then(sync);
    };

    window.addEventListener('login', onLogin);
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    if (isAuthCacheFresh() && cachedAuthState) {
      sync({ session: cachedAuthState.session, profile: cachedAuthState.profile });
    } else {
      void fetchSessionDeduped().then(sync);
    }

    return () => {
      active = false;
      window.removeEventListener('login', onLogin);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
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
    cachedAuthState = { session: null, profile: null, resolvedAt: Date.now() };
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
