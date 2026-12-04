import type { DocumentCategory, DocumentStatus } from '@/types';

export const CATEGORIES: readonly DocumentCategory[] = [
  'Jurnal',
  'Skripsi',
  'Penelitian',
  'Artikel',
  'Laporan',
] as const;

export const DOCUMENT_STATUSES: readonly DocumentStatus[] = [
  'draft',
  'published',
  'archived',
] as const;

export const PAGE_SIZE = 12;

export const MAX_PDF_SIZE = 20 * 1024 * 1024; // 20 MB (selaras dengan bucket pdf-documents)

export const PDF_BUCKET = 'pdf-documents';

export const LANG_STORAGE_KEY = 'nexus.lang';
export const DEFAULT_LANG = 'id' as const;
export const SUPPORTED_LANGS = ['id', 'en'] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

export const isMockUiEnabled = process.env.NEXT_PUBLIC_MOCK_UI === 'true';
