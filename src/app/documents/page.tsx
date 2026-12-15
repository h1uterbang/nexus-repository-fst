import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Publikasi',
};
import { Skeleton } from '@/components/ui';
import { CatalogClient } from '@/features/catalog/CatalogClient';
import { CATEGORIES } from '@/lib/constants';
import {
  getCachedCatalogDocuments,
  getCachedStudyPrograms,
} from '@/lib/server/publicData';
import type { DocumentCategory } from '@/types';

interface DocumentsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  return Array.isArray(val) ? (val[0] ?? '') : (val ?? '');
}

function parseListParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string[] {
  const val = params[key];
  const rawList = Array.isArray(val) ? val : val ? [val] : [];
  return Array.from(
    new Set(
      rawList
        .flatMap((entry) => entry.split(','))
        .map((entry) => entry.trim())
        .filter(Boolean)
    )
  );
}

export default async function DocumentsPage({ searchParams }: DocumentsPageProps) {
  const resolved = (await searchParams) ?? {};
  const qParam = getParam(resolved, 'q');
  const validCategories = parseListParam(resolved, 'category').filter((c): c is DocumentCategory =>
    CATEGORIES.includes(c as DocumentCategory)
  );
  const progList = parseListParam(resolved, 'program');
  const catKey = validCategories.join(',');
  const progKey = progList.join(',');
  const yearParam = getParam(resolved, 'year');
  const parsedYear = yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : null;
  const pageParam = Math.max(1, Number(getParam(resolved, 'page') || '1') || 1);
  const initialQueryKey = `${qParam}|${catKey}|${progKey}|${yearParam}|${pageParam}`;

  let initialPrograms: Awaited<ReturnType<typeof getCachedStudyPrograms>> = [];
  let initialItems: Awaited<ReturnType<typeof getCachedCatalogDocuments>>['items'] = [];
  let initialTotal = 0;
  let initialError = false;

  try {
    const [programs, docsRes] = await Promise.all([
      getCachedStudyPrograms(),
      getCachedCatalogDocuments({
        q: qParam,
        category: validCategories,
        program: progList,
        year: parsedYear,
        page: pageParam,
      }),
    ]);
    initialPrograms = programs;
    initialItems = docsRes.items;
    initialTotal = docsRes.total;
  } catch {
    initialError = true;
  }

  return (
    <React.Suspense
      fallback={
        <div className="container">
          <Skeleton height="12rem" />
        </div>
      }
    >
      <CatalogClient
        initialPrograms={initialPrograms}
        initialItems={initialItems}
        initialTotal={initialTotal}
        initialQueryKey={initialQueryKey}
        initialError={initialError}
      />
    </React.Suspense>
  );
}
