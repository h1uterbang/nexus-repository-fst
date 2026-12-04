import type { Database, DocumentCategory, DocumentStatus, UserRole } from './database';

export type { DocumentCategory, DocumentStatus, UserRole };

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type StudyProgram = Database['public']['Tables']['study_programs']['Row'];
export type DocumentRow = Database['public']['Tables']['documents']['Row'];
export type DocumentReview = Database['public']['Views']['document_reviews']['Row'];
export type DocumentRatingSummary = Database['public']['Views']['document_rating_summary']['Row'];
export type DocumentStat = Database['public']['Views']['document_stats']['Row'];

export class AppError extends Error {
  readonly code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.name = 'AppError';
    this.code = code;
  }
}
