import { NextResponse } from 'next/server';
import { isValidPdfMagicBytes, MAX_PDF_BYTES } from '@/lib/security';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 15;
const buckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.rateLimited' },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfRequired' },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfEmpty' },
        { status: 400 }
      );
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfTooLarge' },
        { status: 413 }
      );
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfInvalid' },
        { status: 400 }
      );
    }

    if (file.type && file.type !== 'application/pdf') {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfInvalid' },
        { status: 400 }
      );
    }

    const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (!isValidPdfMagicBytes(header)) {
      return NextResponse.json(
        { ok: false, code: 'upload.errors.pdfInvalid' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      storageFileName: `${crypto.randomUUID()}.pdf`,
      size: file.size,
    });
  } catch {
    return NextResponse.json(
      { ok: false, code: 'auth.errors.unknown' },
      { status: 400 }
    );
  }
}
