import { revalidateRepositoryCache } from '@/app/actions/revalidate';
import { isMockUiEnabled } from '@/lib/constants';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import {
  AppError,
  type DocumentCategory,
  type DocumentRow,
  type DocumentStatus,
} from '@/types';
import { storageService } from './storageService';

export interface SaveDocumentInput {
  title: string;
  abstract: string | null;
  authors: string[];
  year: number | null;
  keywords: string[];
  category: DocumentCategory;
  study_program: string | null;
  status: DocumentStatus;
}

export const documentService = {
  async getDocument(id: string): Promise<DocumentRow | null> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.getDocumentById(id);
    }

    try {
      const { data, error } = await supabase
        .from('documents')
        .select(
          'id, title, abstract, authors, year, keywords, category, study_program, pdf_path, status, uploaded_by, search_vector, created_at, updated_at'
        )
        .eq('id', id)
        .maybeSingle();

      if (error) throw new AppError('common.retry', error.message);
      return data;
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async listMySubmissions(userId: string): Promise<DocumentRow[]> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore
        .getDocuments()
        .filter((d) => d.uploaded_by === userId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    try {
      const { data, error } = await supabase
        .from('documents')
        .select(
          'id, title, abstract, authors, year, keywords, category, study_program, pdf_path, status, uploaded_by, search_vector, created_at, updated_at'
        )
        .eq('uploaded_by', userId)
        .order('created_at', { ascending: false });

      if (error) throw new AppError('common.retry', error.message);
      return data ?? [];
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async listAdminDocuments(): Promise<DocumentRow[]> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return [...mockStore.getDocuments()].sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
    }

    try {
      const { data, error } = await supabase
        .from('documents')
        .select(
          'id, title, abstract, authors, year, keywords, category, study_program, pdf_path, status, uploaded_by, search_vector, created_at, updated_at'
        )
        .order('created_at', { ascending: false });

      if (error) throw new AppError('common.retry', error.message);
      return data ?? [];
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async createDocument(
    input: SaveDocumentInput,
    uploadedBy: string,
    file?: File | null
  ): Promise<DocumentRow> {
    const id = crypto.randomUUID();
    const pdfPath = file ? await storageService.uploadPdf(id, file) : `${id}.pdf`;

    if (isMockUiEnabled) {
      const created = mockStore.createDocument({
        id,
        ...input,
        pdf_path: pdfPath,
        uploaded_by: uploadedBy,
      });
      await revalidateRepositoryCache().catch(() => {});
      return created;
    }

    const { data, error } = await supabase
      .from('documents')
      .insert({
        id,
        ...input,
        pdf_path: pdfPath,
        uploaded_by: uploadedBy,
      })
      .select()
      .single();

    if (error) {
      await storageService.removePdf(pdfPath);
      throw new AppError('common.retry', error.message);
    }
    await revalidateRepositoryCache().catch(() => {});
    return data;
  },

  async updateDocument(id: string, input: Partial<SaveDocumentInput>): Promise<DocumentRow> {
    if (isMockUiEnabled) {
      const updated = mockStore.updateDocument(id, input);
      if (!updated) throw new AppError('documents.notFound');
      await revalidateRepositoryCache().catch(() => {});
      return updated;
    }

    const { data, error } = await supabase
      .from('documents')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError('common.retry', error.message);
    await revalidateRepositoryCache().catch(() => {});
    return data;
  },

  async setStatus(id: string, status: DocumentStatus): Promise<DocumentRow> {
    return this.updateDocument(id, { status });
  },

  async deleteDocument(id: string, pdfPath: string): Promise<void> {
    if (isMockUiEnabled) {
      mockStore.deleteDocument(id);
      await revalidateRepositoryCache().catch(() => {});
      return;
    }

    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw new AppError('common.retry', error.message);
    await storageService.removePdf(pdfPath);
    await revalidateRepositoryCache().catch(() => {});
  },
};
