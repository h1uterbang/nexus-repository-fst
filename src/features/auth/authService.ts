import { isMockUiEnabled } from '@/lib/constants';
import { getMockSession, setMockSession } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type Profile, type UserRole } from '@/types';

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  mockRole?: UserRole;
}

export interface SignInInput {
  email: string;
  password: string;
  mockRole?: UserRole;
}

export function mapAuthError(error: unknown): AppError {
  const message = error instanceof Error ? error.message.toLowerCase() : '';

  if (message.includes('invalid login credentials')) {
    return new AppError('auth.errors.invalidCredentials');
  }
  if (message.includes('already registered') || message.includes('user already')) {
    return new AppError('auth.errors.emailTaken');
  }
  if (message.includes('password') && message.includes('least')) {
    return new AppError('auth.errors.weakPassword');
  }
  if (message.includes('fetch') || message.includes('network')) {
    return new AppError('auth.errors.network');
  }
  return new AppError('auth.errors.unknown');
}

export const authService = {
  async signUp({ fullName, email, password, mockRole = 'user' }: SignUpInput) {
    if (isMockUiEnabled) {
      const now = new Date().toISOString();
      const id =
        mockRole === 'admin'
          ? '00000000-0000-4000-8000-000000000001'
          : '00000000-0000-4000-8000-000000000002';
      const profile: Profile = {
        id,
        full_name: fullName.trim(),
        role: mockRole,
        created_at: now,
        updated_at: now,
      };
      setMockSession({ user: { id, email }, profile });
      return { user: { id, email }, session: { access_token: 'mock-token' } };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });
    if (error) throw mapAuthError(error);
    return data;
  },

  async signIn({ email, password, mockRole = 'user' }: SignInInput) {
    if (isMockUiEnabled) {
      const now = new Date().toISOString();
      const id =
        mockRole === 'admin'
          ? '00000000-0000-4000-8000-000000000001'
          : '00000000-0000-4000-8000-000000000002';
      const defaultName = mockRole === 'admin' ? 'Hafizh (Admin FST)' : 'Ridwan Maulana';
      const profile: Profile = {
        id,
        full_name: defaultName,
        role: mockRole,
        created_at: now,
        updated_at: now,
      };
      setMockSession({ user: { id, email }, profile });
      return { user: { id, email }, session: { access_token: 'mock-token' } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw mapAuthError(error);
    return data;
  },

  async signOut() {
    if (isMockUiEnabled) {
      setMockSession(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw mapAuthError(error);
  },

  async signInWithGoogle(nextPath = '/') {
    if (isMockUiEnabled) {
      const now = new Date().toISOString();
      const id = '00000000-0000-4000-8000-000000000002';
      const email = 'student@gmail.com';
      const profile: Profile = {
        id,
        full_name: 'Mahasiswa FST (Google)',
        role: 'user',
        created_at: now,
        updated_at: now,
      };
      setMockSession({ user: { id, email }, profile });
      return { user: { id, email }, session: { access_token: 'mock-google-token' } };
    }

    const safePath = nextPath.startsWith('/') ? nextPath : '/';
    const redirectTo =
      typeof window !== 'undefined'
        ? new URL(safePath, window.location.origin).toString()
        : undefined;

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      },
    });
    if (error) throw mapAuthError(error);
    return data;
  },

  async getProfile(userId: string): Promise<Profile | null> {
    if (isMockUiEnabled) {
      const mock = getMockSession();
      return mock?.profile ?? null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new AppError('auth.errors.unknown', error.message);
    }
    return data;
  },
};
