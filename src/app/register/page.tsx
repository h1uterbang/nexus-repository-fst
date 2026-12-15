import React from 'react';
import { DoubleSliderAuthCard } from '@/features/auth';
import AuthLoading from '@/app/login/loading';

export default function RegisterPage() {
  return (
    <React.Suspense fallback={<AuthLoading />}>
      <DoubleSliderAuthCard initialMode="register" />
    </React.Suspense>
  );
}
