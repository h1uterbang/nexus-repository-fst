import { call } from '@/lib/api';
import {
  AppError,
  type DocumentStat,
  type Profile,
  type UserRole,
} from '@/types';

export interface DashboardStatsFilter {
  program?: string;
  category?: string;
  year?: number | null;
}

export interface DashboardStatsResult {
  stats: DocumentStat[];
  years: number[];
}

export const statsService = {
  async getDashboardStats(
    filter: DashboardStatsFilter = {},
  ): Promise<DashboardStatsResult> {
    return call('getDashboardStats', { filter });
  },

  async getStats(): Promise<DocumentStat[]> {
    return call('getStats', {});
  },

  async getYearDistribution(): Promise<Array<{ year: number; total: number }>> {
    return call('getYearDistribution', {});
  },

  async listUsers(): Promise<Profile[]> {
    return call('listUsers', {});
  },

  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    return call('updateUserRole', { userId, role });
  },
};
