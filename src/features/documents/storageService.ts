import { isMockUiEnabled, MAX_PDF_SIZE, PDF_BUCKET } from '@/lib/constants';
import { createSamplePdfDataUrl } from '@/lib/mock/store';
import { buildSubmissionPdfPath, isValidPdfMagicBytes } from '@/lib/security';
import { supabase } from '@/lib/supabase/client';
import { AppError } from '@/types';

export async function validatePdf(file: File): Promise<'ok' | 'notPdf' | 'empty' | 'tooLarge'> {
  if (file.size === 0) return 'empty';
  if (file.size > MAX_PDF_SIZE) return 'tooLarge';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'notPdf';
  if (file.type && file.type !== 'application/pdf') return 'notPdf';
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return isValidPdfMagicBytes(head) ? 'ok' : 'notPdf';
}

const mockPdfUrlMap = new Map<string, string>();

function revokeBlobUrl(url: string | undefined): void {
  if (url && url.startsWith('blob:') && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}

export const storageService = {
  async uploadPdf(id: string, file: File, ownerId?: string): Promise<string> {
    const status = await validatePdf(file);
    if (status === 'empty') throw new AppError('upload.errors.pdfEmpty');
    if (status === 'tooLarge') throw new AppError('upload.errors.pdfTooLarge');
    if (status === 'notPdf') throw new AppError('upload.errors.pdfInvalid');

    const path = ownerId ? buildSubmissionPdfPath(ownerId, id) : `${id}.pdf`;
    if (isMockUiEnabled) {
      revokeBlobUrl(mockPdfUrlMap.get(path));
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        mockPdfUrlMap.set(path, URL.createObjectURL(file));
      }
      return path;
    }

    const { error } = await supabase.storage.from(PDF_BUCKET).upload(path, file, {
      contentType: 'application/pdf',
      upsert: false,
    });
    if (error) throw new AppError('common.retry', error.message);
    return path;
  },

  async getPreviewUrl(path: string, titleHint = 'Nexus Repository FST'): Promise<string> {
    if (isMockUiEnabled) {
      return mockPdfUrlMap.get(path) ?? createSamplePdfDataUrl(titleHint);
    }

    const { data, error } = await supabase.storage.from(PDF_BUCKET).createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) {
      throw new AppError('common.retry', error?.message);
    }
    return data.signedUrl;
  },

  async getDownloadUrl(path: string, filename: string): Promise<string> {
    if (isMockUiEnabled) {
      return mockPdfUrlMap.get(path) ?? createSamplePdfDataUrl(filename);
    }

    const { data, error } = await supabase.storage
      .from(PDF_BUCKET)
      .createSignedUrl(path, 60, { download: filename });
    if (error || !data?.signedUrl) {
      throw new AppError('common.retry', error?.message);
    }
    return data.signedUrl;
  },

  async removePdf(path: string): Promise<void> {
    if (isMockUiEnabled) {
      revokeBlobUrl(mockPdfUrlMap.get(path));
      mockPdfUrlMap.delete(path);
      return;
    }
    await supabase.storage.from(PDF_BUCKET).remove([path]);
  },
};
