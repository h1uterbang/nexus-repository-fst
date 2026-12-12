import { call } from '@/lib/api';
import { AppError, type DocumentRow } from '@/types';

export const historyService = {
  recordAccess(userId: string, docId: string): void {
    void call('recordAccess', { docId }).catch(() => {});
  },

  async listMyHistory(
    userId: string,
  ): Promise<Array<{ accessed_at: string; document: DocumentRow }>> {
    return call('listMyHistory', {});
  },

  async clearHistory(userId: string): Promise<void> {
    return call('clearHistory', {});
  },
};
