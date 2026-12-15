import {
  getMatchingCategories,
  getMatchingProgramCodes,
  matchesDocumentTokens,
  tokenizeSearchQuery,
} from '@/lib/search/searchQuery';
import type { DocumentCategory, DocumentRow } from '@/types';

export interface SearchSuggestion {
  label: string;
  query: string;
  href: string;
}

export const POPULAR_SUGGESTIONS: SearchSuggestion[] = [
  {
    label: 'Teknik Informatika',
    query: 'Teknik Informatika',
    href: '/publikasi?program=TI',
  },
  {
    label: 'Sistem Informasi',
    query: 'Sistem Informasi',
    href: '/publikasi?program=SI',
  },
  {
    label: 'Machine Learning',
    query: 'Machine Learning',
    href: '/publikasi?q=Machine%20Learning',
  },
  {
    label: 'Skripsi 2025',
    query: 'Skripsi 2025',
    href: '/publikasi?category=Skripsi&year=2025',
  },
];

export const EXTRA_SUGGESTIONS: SearchSuggestion[] = [
  { label: 'Informatics Engineering (TI)', query: 'TI', href: '/publikasi?program=TI' },
  { label: 'Information Systems (SI)', query: 'SI', href: '/publikasi?program=SI' },
  { label: 'Matematika / Mathematics', query: 'Matematika', href: '/publikasi?program=MTK' },
  { label: 'Fisika / Physics', query: 'Fisika', href: '/publikasi?program=FIS' },
  { label: 'Kimia / Chemistry', query: 'Kimia', href: '/publikasi?program=KIM' },
  { label: 'Biologi / Biology', query: 'Biologi', href: '/publikasi?program=BIO' },
  {
    label: 'Teknik Pertambangan / Mining',
    query: 'Teknik Pertambangan',
    href: '/publikasi?program=TP',
  },
  { label: 'Agribisnis / Agribusiness', query: 'Agribisnis', href: '/publikasi?program=AGB' },
  { label: 'Jurnal Ilmiah / Journal', query: 'Jurnal', href: '/publikasi?category=Jurnal' },
  { label: 'Skripsi / Thesis', query: 'Skripsi', href: '/publikasi?category=Skripsi' },
  { label: 'Penelitian / Research', query: 'Penelitian', href: '/publikasi?category=Penelitian' },
  { label: 'Artikel / Article', query: 'Artikel', href: '/publikasi?category=Artikel' },
  { label: 'Laporan / Report', query: 'Laporan', href: '/publikasi?category=Laporan' },
  { label: 'Data Mining', query: 'Data Mining', href: '/publikasi?q=Data%20Mining' },
  {
    label: 'Internet of Things',
    query: 'Internet of Things',
    href: '/publikasi?q=Internet%20of%20Things',
  },
];

const CATEGORY_SUGGESTION_MAP: Record<DocumentCategory, SearchSuggestion> = {
  Jurnal: { label: 'Jurnal Ilmiah / Journal', query: 'Jurnal', href: '/publikasi?category=Jurnal' },
  Skripsi: { label: 'Skripsi / Thesis', query: 'Skripsi', href: '/publikasi?category=Skripsi' },
  Penelitian: {
    label: 'Penelitian / Research',
    query: 'Penelitian',
    href: '/publikasi?category=Penelitian',
  },
  Artikel: { label: 'Artikel / Article', query: 'Artikel', href: '/publikasi?category=Artikel' },
  Laporan: { label: 'Laporan / Report', query: 'Laporan', href: '/publikasi?category=Laporan' },
};

export function getSearchSuggestions(
  trimmedQuery: string,
  liveDocs: DocumentRow[] = []
): SearchSuggestion[] {
  if (!trimmedQuery) return POPULAR_SUGGESTIONS;
  const tokens = tokenizeSearchQuery(trimmedQuery);

  const docMatches: SearchSuggestion[] = liveDocs
    .filter((doc) => matchesDocumentTokens(doc, trimmedQuery))
    .slice(0, 3)
    .map((doc) => ({
      label: doc.title,
      query: doc.title,
      href: `/documents/${doc.id}`,
    }));

  const categoryMatches: SearchSuggestion[] = [];
  const seenHrefs = new Set<string>(docMatches.map((d) => d.href));
  for (const token of tokens) {
    for (const cat of getMatchingCategories(token)) {
      const item = CATEGORY_SUGGESTION_MAP[cat];
      if (!seenHrefs.has(item.href)) {
        seenHrefs.add(item.href);
        categoryMatches.push(item);
      }
    }
  }

  const programCodes = new Set<string>();
  for (const token of tokens) {
    for (const code of getMatchingProgramCodes(token)) {
      programCodes.add(code);
    }
  }

  const pool = [...POPULAR_SUGGESTIONS, ...EXTRA_SUGGESTIONS];
  const matched = pool.filter((item) => {
    if (seenHrefs.has(item.href)) return false;
    const labelLower = item.label.toLowerCase();
    const tokenHit = tokens.every((t) => labelLower.includes(t));
    if (tokenHit) return true;
    return Array.from(programCodes).some((code) =>
      item.href.includes(`program=${code}`)
    );
  });

  const combined = [...docMatches, ...categoryMatches, ...matched];
  if (combined.length > 0) return combined.slice(0, 6);
  return [
    {
      label: trimmedQuery,
      query: trimmedQuery,
      href: `/publikasi?q=${encodeURIComponent(trimmedQuery)}`,
    },
  ];
}
