import { isMockUiEnabled, PAGE_SIZE } from '@/lib/constants';
import { toPrefixTsQuery } from '@/lib/format';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type DocumentCategory, type DocumentRow, type StudyProgram } from '@/types';

export interface CatalogSearchParams {
  q?: string;
  category?: DocumentCategory | '';
  program?: string;
  year?: number | null;
  page?: number;
  pageSize?: number;
}

export const catalogService = {
  async listStudyPrograms(): Promise<StudyProgram[]> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.getStudyPrograms();
    }

    try {
      const { data, error } = await supabase
        .from('study_programs')
        .select('code, name_id, name_en, sort_order')
        .order('sort_order', { ascending: true });

      if (error) throw new AppError('common.retry', error.message);
      return data ?? [];
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async searchDocuments(params: CatalogSearchParams): Promise<{
    items: DocumentRow[];
    total: number;
  }> {
    const page = Math.max(1, params.page ?? 1);
    const effectivePageSize = Math.max(1, params.pageSize ?? PAGE_SIZE);
    const from = (page - 1) * effectivePageSize;
    const to = from + effectivePageSize - 1;

    if (isMockUiEnabled) {
      const q = (params.q ?? '').trim().toLowerCase();
      const filtered = mockStore
        .getDocuments()
        .filter((doc) => doc.status === 'published')
        .filter((doc) => {
          if (params.category && doc.category !== params.category) return false;
          if (params.program && doc.study_program !== params.program) return false;
          if (params.year && doc.year !== params.year) return false;
          if (q) {
            const haystack = [
              doc.title,
              doc.authors.join(' '),
              doc.keywords.join(' '),
              String(doc.year ?? ''),
            ]
              .join(' ')
              .toLowerCase();
            return haystack.includes(q);
          }
          return true;
        })
        .sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id));

      return {
        items: filtered.slice(from, to + 1),
        total: filtered.length,
      };
    }

    try {
      let query = supabase
        .from('documents')
        .select(
          'id, title, abstract, authors, year, keywords, category, study_program, pdf_path, status, uploaded_by, search_vector, created_at, updated_at',
          { count: 'exact' }
        )
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .order('id', { ascending: true })
        .range(from, to);

      const tsQuery = toPrefixTsQuery(params.q ?? '');
      if (tsQuery) {
        query = query.textSearch('search_vector', tsQuery, { config: 'simple' });
      }
      if (params.category) query = query.eq('category', params.category);
      if (params.program) query = query.eq('study_program', params.program);
      if (params.year) query = query.eq('year', params.year);

      const { data, count, error } = await query;
      if (error) throw new AppError('common.retry', error.message);

      return {
        items: data ?? [],
        total: count ?? 0,
      };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },
};
