import { MAX_PDF_SIZE } from '@/lib/constants';
import { buildSubmissionPdfPath, isValidPdfMagicBytes } from '@/lib/security';
import { call } from '@/lib/api';
import { AppError } from '@/types';

export async function validatePdf(
  file: File,
): Promise<'ok' | 'notPdf' | 'empty' | 'tooLarge'> {
  if (file.size === 0) return 'empty';
  if (file.size > MAX_PDF_SIZE) return 'tooLarge';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'notPdf';
  if (file.type && file.type !== 'application/pdf') return 'notPdf';
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return isValidPdfMagicBytes(head) ? 'ok' : 'notPdf';
}

const mockPdfUrlMap = new Map<string, string>();

function revokeBlobUrl(url: string | undefined): void {
  if (
    url &&
    url.startsWith('blob:') &&
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function'
  ) {
    URL.revokeObjectURL(url);
  }
}

export const storageService = {
  async uploadPdf(id: string, file: File, ownerId?: string): Promise<string> {
    const status = await validatePdf(file);
    if (status === 'empty') throw new AppError('upload.errors.pdfEmpty');
    if (status === 'tooLarge') throw new AppError('upload.errors.pdfTooLarge');
    if (status === 'notPdf') throw new AppError('upload.errors.pdfInvalid');

    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/pdf', {
      method: 'POST',
      body,
      headers: { 'x-nexus': '1' },
    });
    if (!res.ok) throw new AppError('common.retry');
    return res.text();
  },

  async getPreviewUrl(
    path: string,
    titleHint = 'Nexus Repository FST',
  ): Promise<string> {
    return '/api/pdf?id=' + encodeURIComponent(path);
  },

  async getDownloadUrl(path: string, filename: string): Promise<string> {
    return (
      '/api/pdf?id=' +
      encodeURIComponent(path) +
      '&download=' +
      encodeURIComponent(filename)
    );
  },

  async removePdf(path: string): Promise<void> {
    return;
  },
};
