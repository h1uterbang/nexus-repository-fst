import { isMockUiEnabled, MAX_PDF_SIZE, PDF_BUCKET } from '@/lib/constants';
import { createSamplePdfDataUrl, mockStore } from '@/lib/mock/store';
import { supabase } from '@/lib/supabase/client';
import { AppError } from '@/types';

export async function validatePdf(file: File): Promise<'ok' | 'notPdf' | 'empty' | 'tooLarge'> {
  if (file.size === 0) return 'empty';
  if (file.size > MAX_PDF_SIZE) return 'tooLarge';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'notPdf';
  if (file.type && file.type !== 'application/pdf') return 'notPdf';
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const magic = String.fromCharCode(...head);
  return magic === '%PDF-' ? 'ok' : 'notPdf';
}

export const storageService = {
  async uploadPdf(id: string, file: File): Promise<string> {
    const path = `${id}.pdf`;
    if (isMockUiEnabled) {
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
      return createSamplePdfDataUrl(titleHint);
    }

    const { data, error } = await supabase.storage.from(PDF_BUCKET).createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) {
      throw new AppError('common.retry', error?.message);
    }
    return data.signedUrl;
  },

  async getDownloadUrl(path: string, filename: string): Promise<string> {
    if (isMockUiEnabled) {
      return createSamplePdfDataUrl(filename);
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
    if (isMockUiEnabled) return;
    await supabase.storage.from(PDF_BUCKET).remove([path]);
  },
};
