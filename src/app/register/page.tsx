import React from 'react';
import { Skeleton } from '@/components/ui';
import { DoubleSliderAuthCard } from '@/features/auth';

export default function RegisterPage() {
  return (
    <React.Suspense fallback={<Skeleton height="36rem" width="100%" />}>
      <DoubleSliderAuthCard initialMode="register" />
    </React.Suspense>
  );
}
