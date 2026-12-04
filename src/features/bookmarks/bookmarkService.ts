import { isMockUiEnabled } from '@/lib/constants';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type DocumentRow } from '@/types';

export const bookmarkService = {
  async isBookmarked(userId: string, docId: string): Promise<boolean> {
    if (isMockUiEnabled) {
      return mockStore.isBookmarked(userId, docId);
    }

    const { data, error } = await supabase
      .from('bookmarks')
      .select('document_id')
      .eq('user_id', userId)
      .eq('document_id', docId)
      .maybeSingle();

    if (error) return false;
    return Boolean(data);
  },

  async toggle(userId: string, docId: string, currentlyBookmarked: boolean): Promise<boolean> {
    if (isMockUiEnabled) {
      return mockStore.toggleBookmark(userId, docId);
    }

    if (currentlyBookmarked) {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .match({ user_id: userId, document_id: docId });
      if (error) throw new AppError('common.retry', error.message);
      return false;
    }

    const { error } = await supabase
      .from('bookmarks')
      .insert({ user_id: userId, document_id: docId });
    if (error && error.code !== '23505') {
      throw new AppError('common.retry', error.message);
    }
    return true;
  },

  async listMyBookmarks(userId: string): Promise<Array<{ created_at: string; document: DocumentRow }>> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.listBookmarks(userId);
    }

    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('created_at, documents(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw new AppError('common.retry', error.message);

      return (data ?? [])
        .map((row) => {
          const doc = (row as unknown as { created_at: string; documents: DocumentRow | null })
            .documents;
          return doc ? { created_at: row.created_at, document: doc } : null;
        })
        .filter((item): item is { created_at: string; document: DocumentRow } => item !== null);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },
};
