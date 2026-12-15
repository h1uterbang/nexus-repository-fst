import {
  buildSubmissionPdfPath,
  MAX_ABSTRACT_LENGTH,
  MAX_REJECTION_REASON_LENGTH,
  MAX_TITLE_LENGTH,
  sanitizeAuthors,
  sanitizeKeywords,
  sanitizeText,
} from '@/lib/security';
import { call } from '@/lib/api';
import {
  AppError,
  type DocumentCategory,
  type DocumentRatingSummary,
  type DocumentReview,
  type DocumentRow,
  type DocumentStatus,
  type StudyProgram,
} from '@/types';

export interface DocumentDetailBundle {
  doc: DocumentRow | null;
  programs: StudyProgram[];
  reviews: DocumentReview[];
  summary: DocumentRatingSummary | null;
  bookmarked: boolean;
}

export interface MyCollectionBundle {
  submissions: DocumentRow[];
  bookmarks: Array<{ created_at: string; document: DocumentRow }>;
  programs: StudyProgram[];
}

export interface AdminModerationBundle {
  docs: DocumentRow[];
  programs: StudyProgram[];
}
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
  pdf_path?: string;
  rejection_reason?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
}

export interface CreateDocumentOptions {
  isAdmin?: boolean;
  onStageChange?: (stage: 'uploading' | 'saving') => void;
}

function sanitizeDocumentInput(input: SaveDocumentInput): SaveDocumentInput {
  return {
    ...input,
    title: sanitizeText(input.title, MAX_TITLE_LENGTH),
    abstract: input.abstract
      ? sanitizeText(input.abstract, MAX_ABSTRACT_LENGTH)
      : null,
    authors: sanitizeAuthors(input.authors),
    keywords: sanitizeKeywords(input.keywords),
  };
}

export const documentService = {
  async getDocument(id: string): Promise<DocumentRow | null> {
    return call('getDocument', { id });
  },

  async getDocumentDetail(
    id: string,
    recordAccess = true,
  ): Promise<DocumentDetailBundle> {
    return call('getDocumentDetail', { id, recordAccess });
  },

  async listMySubmissions(userId: string): Promise<DocumentRow[]> {
    return call('listMySubmissions', {});
  },

  async getMyCollectionBundle(): Promise<MyCollectionBundle> {
    return call('getMyCollectionBundle', {});
  },

  async listAdminDocuments(): Promise<DocumentRow[]> {
    return call('listAdminDocuments', {});
  },

  async getAdminModerationBundle(): Promise<AdminModerationBundle> {
    return call('getAdminModerationBundle', {});
  },

  async createDocument(
    input: SaveDocumentInput,
    uploadedBy: string,
    file?: File | null,
    options?: CreateDocumentOptions,
  ): Promise<DocumentRow> {
    const id = crypto.randomUUID();
    const sanitized = sanitizeDocumentInput(input);
    // Every newly uploaded document must enter the Admin verification queue as 'pending'
    const enforcedStatus: DocumentStatus = 'pending';
    if (file) {
      options?.onStageChange?.('uploading');
    }
    const pdfPath = file
      ? await storageService.uploadPdf(id, file, uploadedBy)
      : buildSubmissionPdfPath(uploadedBy, id);

    options?.onStageChange?.('saving');
    const payload: SaveDocumentInput = {
      ...sanitized,
      status: enforcedStatus,
      rejection_reason: null,
      verified_by: null,
      verified_at: null,
    };

    return call('createDocument', {
      id,
      input: { ...payload, pdf_path: pdfPath },
    });
  },

  async updateDocument(
    id: string,
    input: Partial<SaveDocumentInput>,
  ): Promise<DocumentRow> {
    return call('updateDocument', { id, input });
  },

  async setStatus(id: string, status: DocumentStatus): Promise<DocumentRow> {
    return this.updateDocument(id, { status });
  },

  async approveDocument(id: string, adminId: string): Promise<DocumentRow> {
    return this.updateDocument(id, {
      status: 'published',
      rejection_reason: null,
      verified_by: adminId,
      verified_at: new Date().toISOString(),
    });
  },

  async rejectDocument(
    id: string,
    adminId: string,
    reason: string,
  ): Promise<DocumentRow> {
    const cleanReason = sanitizeText(reason, MAX_REJECTION_REASON_LENGTH);
    if (!cleanReason) {
      throw new AppError('moderation.reasonRequired');
    }
    return this.updateDocument(id, {
      status: 'rejected',
      rejection_reason: cleanReason,
      verified_by: adminId,
      verified_at: new Date().toISOString(),
    });
  },

  async resubmitDocument(
    id: string,
    input: Partial<SaveDocumentInput>,
  ): Promise<DocumentRow> {
    return this.updateDocument(id, {
      ...input,
      title:
        input.title !== undefined
          ? sanitizeText(input.title, MAX_TITLE_LENGTH)
          : undefined,
      abstract:
        input.abstract !== undefined
          ? input.abstract
            ? sanitizeText(input.abstract, MAX_ABSTRACT_LENGTH)
            : null
          : undefined,
      authors:
        input.authors !== undefined
          ? sanitizeAuthors(input.authors)
          : undefined,
      keywords:
        input.keywords !== undefined
          ? sanitizeKeywords(input.keywords)
          : undefined,
      status: 'pending',
      rejection_reason: null,
      verified_by: null,
      verified_at: null,
    });
  },

  async deleteDocument(id: string, pdfPath: string): Promise<void> {
    return call('deleteDocument', { id });
  },
};
