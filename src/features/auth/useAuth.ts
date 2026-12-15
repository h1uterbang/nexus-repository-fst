'use client';

import React from 'react';
import { AuthContext, DEFAULT_AUTH_CONTEXT, type AuthContextValue } from './AuthProvider';

export function useAuth(): AuthContextValue {
  return React.useContext(AuthContext) ?? DEFAULT_AUTH_CONTEXT;
}
