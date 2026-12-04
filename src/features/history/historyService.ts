import { isMockUiEnabled } from '@/lib/constants';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type DocumentRow } from '@/types';

export const historyService = {
  recordAccess(userId: string, docId: string): void {
    if (isMockUiEnabled) {
      mockStore.recordAccess(userId, docId);
      return;
    }

    void supabase.rpc('record_document_access', { p_document_id: docId });
  },

  async listMyHistory(userId: string): Promise<Array<{ accessed_at: string; document: DocumentRow }>> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.listHistory(userId);
    }

    try {
      const { data, error } = await supabase
        .from('access_history')
        .select('accessed_at, documents(*)')
        .eq('user_id', userId)
        .order('accessed_at', { ascending: false });

      if (error) throw new AppError('common.retry', error.message);

      return (data ?? [])
        .map((row) => {
          const doc = (row as unknown as { accessed_at: string; documents: DocumentRow | null })
            .documents;
          return doc ? { accessed_at: row.accessed_at, document: doc } : null;
        })
        .filter((item): item is { accessed_at: string; document: DocumentRow } => item !== null);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async clearHistory(userId: string): Promise<void> {
    if (isMockUiEnabled) {
      mockStore.clearHistory(userId);
      return;
    }

    const { error } = await supabase.from('access_history').delete().eq('user_id', userId);
    if (error) throw new AppError('common.retry', error.message);
  },
};
