import React from 'react';
import { DoubleSliderAuthCard } from '@/features/auth';
import AuthLoading from './loading';

export default function LoginPage() {
  return (
    <React.Suspense fallback={<AuthLoading />}>
      <DoubleSliderAuthCard initialMode="login" />
    </React.Suspense>
  );
}
