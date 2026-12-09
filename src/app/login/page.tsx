import React from 'react';
import { Skeleton } from '@/components/ui';
import { DoubleSliderAuthCard } from '@/features/auth';

export default function LoginPage() {
  return (
    <React.Suspense fallback={<Skeleton height="36rem" width="100%" />}>
      <DoubleSliderAuthCard initialMode="login" />
    </React.Suspense>
  );
}
