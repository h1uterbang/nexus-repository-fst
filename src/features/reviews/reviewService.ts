import { isMockUiEnabled } from '@/lib/constants';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type DocumentRatingSummary, type DocumentReview } from '@/types';

export const reviewService = {
  async listReviews(docId: string): Promise<DocumentReview[]> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.listReviews(docId);
    }

    try {
      const { data, error } = await supabase
        .from('document_reviews')
        .select('*')
        .eq('document_id', docId)
        .order('created_at', { ascending: false });

      if (error) throw new AppError('common.retry', error.message);
      return data ?? [];
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async getSummary(docId: string): Promise<DocumentRatingSummary | null> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.getRatingSummary(docId);
    }

    try {
      const { data, error } = await supabase
        .from('document_rating_summary')
        .select('*')
        .eq('document_id', docId)
        .maybeSingle();

      if (error) return null;
      return data;
    } catch {
      return null;
    }
  },

  async saveReview(
    docId: string,
    userId: string,
    reviewerName: string,
    rating: number,
    comment: string
  ): Promise<void> {
    if (isMockUiEnabled) {
      mockStore.saveReview(docId, userId, reviewerName, rating, comment);
      return;
    }

    const { error } = await supabase
      .from('reviews')
      .upsert(
        {
          document_id: docId,
          user_id: userId,
          rating,
          comment: comment.trim() || null,
        },
        { onConflict: 'document_id,user_id' }
      );

    if (error) throw new AppError('common.retry', error.message);
  },

  async deleteReview(reviewId: string): Promise<void> {
    if (isMockUiEnabled) {
      mockStore.deleteReview(reviewId);
      return;
    }

    const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
    if (error) throw new AppError('common.retry', error.message);
  },
};
