import React from 'react';
import { HomeClient } from '@/components/home/HomeClient';
import {
  getCachedDashboardStats,
  getCachedRecentDocuments,
  getCachedStudyPrograms,
} from '@/lib/server/publicData';

export default async function HomePage() {
  try {
    const [recentRes, programs, statsRes] = await Promise.all([
      getCachedRecentDocuments(),
      getCachedStudyPrograms(),
      getCachedDashboardStats(),
    ]);

    return (
      <HomeClient
        initialDocs={recentRes.items.slice(0, 6)}
        initialPrograms={programs}
        initialStats={statsRes.stats}
      />
    );
  } catch {
    return (
      <HomeClient
        initialDocs={[]}
        initialPrograms={[]}
        initialStats={[]}
        initialError
      />
    );
  }
}
