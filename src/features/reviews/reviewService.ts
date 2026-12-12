import { call } from '@/lib/api';
import {
  AppError,
  type DocumentRatingSummary,
  type DocumentReview,
} from '@/types';

export const reviewService = {
  async listReviews(docId: string): Promise<DocumentReview[]> {
    return call('listReviews', { docId });
  },

  async getSummary(docId: string): Promise<DocumentRatingSummary | null> {
    return call('getSummary', { docId });
  },

  async saveReview(
    docId: string,
    userId: string,
    reviewerName: string,
    rating: number,
    comment: string,
  ): Promise<void> {
    return call('saveReview', { docId, rating, comment });
  },

  async deleteReview(reviewId: string): Promise<void> {
    return call('deleteReview', { reviewId });
  },
};
