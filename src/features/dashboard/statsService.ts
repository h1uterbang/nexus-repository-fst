import { isMockUiEnabled } from '@/lib/constants';
import { mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError, type DocumentStat, type Profile, type UserRole } from '@/types';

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
  async getDashboardStats(filter: DashboardStatsFilter = {}): Promise<DashboardStatsResult> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      const published = mockStore.getDocuments().filter((d) => d.status === 'published');
      const yearSet = new Set<number>();
      for (const doc of published) {
        if (doc.year) yearSet.add(doc.year);
      }

      const counts = new Map<string, DocumentStat>();
      for (const doc of published) {
        if (filter.program && doc.study_program !== filter.program) continue;
        if (filter.category && doc.category !== filter.category) continue;
        if (filter.year && doc.year !== filter.year) continue;

        const key = `${doc.category}::${doc.study_program ?? ''}`;
        const existing = counts.get(key);
        if (existing) {
          existing.total += 1;
        } else {
          counts.set(key, {
            category: doc.category,
            study_program: doc.study_program,
            total: 1,
          });
        }
      }

      return {
        stats: Array.from(counts.values()),
        years: Array.from(yearSet).sort((a, b) => b - a),
      };
    }

    try {
      const { data, error } = await supabase
        .from('documents')
        .select('category, study_program, year')
        .eq('status', 'published');

      if (error) throw new AppError('common.retry', error.message);

      const yearSet = new Set<number>();
      const counts = new Map<string, DocumentStat>();

      for (const row of data ?? []) {
        if (typeof row.year === 'number') yearSet.add(row.year);
        if (filter.program && row.study_program !== filter.program) continue;
        if (filter.category && row.category !== filter.category) continue;
        if (filter.year && row.year !== filter.year) continue;

        const key = `${row.category}::${row.study_program ?? ''}`;
        const existing = counts.get(key);
        if (existing) {
          existing.total += 1;
        } else {
          counts.set(key, {
            category: row.category,
            study_program: row.study_program,
            total: 1,
          });
        }
      }

      return {
        stats: Array.from(counts.values()),
        years: Array.from(yearSet).sort((a, b) => b - a),
      };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async getStats(): Promise<DocumentStat[]> {
    const res = await this.getDashboardStats();
    return res.stats;
  },

  async getYearDistribution(): Promise<Array<{ year: number; total: number }>> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      const counts = new Map<number, number>();
      for (const doc of mockStore.getDocuments()) {
        if (doc.status === 'published' && doc.year) {
          counts.set(doc.year, (counts.get(doc.year) ?? 0) + 1);
        }
      }
      return Array.from(counts.entries())
        .map(([year, total]) => ({ year, total }))
        .sort((a, b) => a.year - b.year);
    }

    try {
      const { data, error } = await supabase
        .from('documents')
        .select('year')
        .eq('status', 'published')
        .not('year', 'is', null);

      if (error) throw new AppError('common.retry', error.message);

      const counts = new Map<number, number>();
      for (const row of data ?? []) {
        if (typeof row.year === 'number') {
          counts.set(row.year, (counts.get(row.year) ?? 0) + 1);
        }
      }
      return Array.from(counts.entries())
        .map(([year, total]) => ({ year, total }))
        .sort((a, b) => a.year - b.year);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async listUsers(): Promise<Profile[]> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      return mockStore.listProfiles();
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, created_at, updated_at')
        .order('created_at', { ascending: true });

      if (error) throw new AppError('common.retry', error.message);
      return data ?? [];
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },

  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    if (process.env.NEXT_PUBLIC_MOCK_UI === 'true') {
      mockStore.updateProfileRole(userId, role);
      return;
    }

    try {
      const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
      if (error) throw new AppError('common.retry', error.message);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('auth.errors.network');
    }
  },
};
