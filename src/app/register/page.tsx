import type { Metadata } from 'next';
import React from 'react';
import { DoubleSliderAuthCard } from '@/features/auth';
import AuthLoading from '@/app/login/loading';

export const metadata: Metadata = {
  title: 'Daftar',
};

export default function RegisterPage() {
  return (
    <React.Suspense fallback={<AuthLoading />}>
      <DoubleSliderAuthCard initialMode="register" />
    </React.Suspense>
  );
}
