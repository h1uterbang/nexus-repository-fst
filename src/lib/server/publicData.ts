import { unstable_cache } from 'next/cache';
import { catalogService, type CatalogSearchParams } from '@/features/catalog/catalogService';
import { statsService } from '@/features/dashboard/statsService';

/**
 * Cached public read-only query for study programs.
 */
export const getCachedStudyPrograms = unstable_cache(
  async () => catalogService.listStudyPrograms(),
  ['public-study-programs'],
  { revalidate: 60, tags: ['study-programs'] }
);

/**
 * Cached public read-only query for recent published documents (homepage).
 */
export const getCachedRecentDocuments = unstable_cache(
  async () => catalogService.searchDocuments({ page: 1 }),
  ['public-recent-documents'],
  { revalidate: 60, tags: ['documents'] }
);

/**
 * Cached public read-only query for repository metrics (/metrik, /dashboard).
 */
export const getCachedDashboardStats = unstable_cache(
  async () => statsService.getDashboardStats(),
  ['public-dashboard-stats'],
  { revalidate: 60, tags: ['stats', 'documents'] }
);

/**
 * Cached public read-only query for catalog search (/publikasi, /documents).
 */
export const getCachedCatalogDocuments = unstable_cache(
  async (params: CatalogSearchParams) => catalogService.searchDocuments(params),
  ['public-catalog-documents'],
  { revalidate: 60, tags: ['documents'] }
);
