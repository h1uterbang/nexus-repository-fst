import type { Metadata } from 'next';
import React from 'react';
import { DoubleSliderAuthCard } from '@/features/auth';
import AuthLoading from './loading';

export const metadata: Metadata = {
  title: 'Masuk',
};

export default function LoginPage() {
  return (
    <React.Suspense fallback={<AuthLoading />}>
      <DoubleSliderAuthCard initialMode="login" />
    </React.Suspense>
  );
}
