import { call } from '@/lib/api';
import { AppError, type DocumentRow } from '@/types';

export const bookmarkService = {
  async isBookmarked(userId: string, docId: string): Promise<boolean> {
    return call('isBookmarked', { docId });
  },

  async toggle(
    userId: string,
    docId: string,
    currentlyBookmarked: boolean,
  ): Promise<boolean> {
    return call('toggle', { docId, currentlyBookmarked });
  },

  async listMyBookmarks(
    userId: string,
  ): Promise<Array<{ created_at: string; document: DocumentRow }>> {
    return call('listMyBookmarks', {});
  },
};
