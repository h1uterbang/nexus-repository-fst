import { call } from '@/lib/api';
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
  if (
    message.includes('already registered') ||
    message.includes('user already')
  ) {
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
    const result = await call<{
      session: { user: { id: string; email: string } };
    }>('signUp', { email, password, fullName });
    window.dispatchEvent(new CustomEvent('login', { detail: result }));
    return result;
  },

  async signIn({ email, password, mockRole = 'user' }: SignInInput) {
    const result = await call<{
      session: { user: { id: string; email: string } };
    }>('signIn', { email, password });
    window.dispatchEvent(new CustomEvent('login', { detail: result }));
    return result;
  },

  async signOut() {
    return call('signOut', {});
  },

  async signInWithGoogle(nextPath = '/') {
    return { session: null };
  },

  async getProfile(userId: string): Promise<Profile | null> {
    return call('getProfile', {});
  },
};
