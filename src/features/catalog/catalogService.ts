import { call } from '@/lib/api';
import {
  AppError,
  type DocumentCategory,
  type DocumentRow,
  type StudyProgram,
} from '@/types';

export interface CatalogSearchParams {
  q?: string;
  category?: DocumentCategory | DocumentCategory[] | '';
  program?: string | string[];
  year?: number | null;
  page?: number;
  pageSize?: number;
}

export const catalogService = {
  async listStudyPrograms(): Promise<StudyProgram[]> {
    return call('listStudyPrograms', {});
  },

  async searchDocuments(
    params: CatalogSearchParams,
  ): Promise<{ items: DocumentRow[]; total: number }> {
    return call('searchDocuments', { params });
  },
};
