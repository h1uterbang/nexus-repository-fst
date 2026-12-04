import React from 'react';
import { Skeleton } from '@/components/ui';
import { LoginForm } from '@/features/auth';

export default function LoginPage() {
  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
      <React.Suspense fallback={<Skeleton height="20rem" width="28rem" />}>
        <LoginForm />
      </React.Suspense>
    </div>
  );
}
