import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Metrik',
};
import { DashboardClient } from '@/features/dashboard/DashboardClient';
import {
  getCachedDashboardStats,
  getCachedStudyPrograms,
} from '@/lib/server/publicData';

export default async function DashboardPage() {
  try {
    const [statsRes, programs] = await Promise.all([
      getCachedDashboardStats(),
      getCachedStudyPrograms(),
    ]);

    return (
      <DashboardClient
        initialStats={statsRes.stats}
        initialPrograms={programs}
      />
    );
  } catch {
    return (
      <DashboardClient
        initialStats={[]}
        initialPrograms={[]}
        initialError
      />
    );
  }
}
