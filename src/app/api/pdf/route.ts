import { current, database } from '@/lib/server/db';
import { checkRateLimit } from '@/lib/server/rateLimit';
import { GridFSBucket, ObjectId } from 'mongodb';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { MAX_PDF_SIZE } from '@/lib/constants';
import { isValidPdfMagicBytes, sanitizePdfFilename } from '@/lib/security';

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

export async function POST(req: Request) {
  try {
    if (req.headers.get('x-nexus') !== '1')
      return new Response(null, { status: 403 });
    const db = await database(),
      user = await current(db);
    if (!user) return new Response(null, { status: 401 });

    const uploadRate = checkRateLimit(`upload:${user.id}`, 20, 15 * 60 * 1000);
    if (!uploadRate.allowed) {
      return new Response(null, {
        status: 429,
        headers: { 'Retry-After': String(uploadRate.retryAfterSeconds) },
      });
    }

    const contentLengthHeader = req.headers.get('content-length');
    if (contentLengthHeader !== null) {
      const contentLength = Number(contentLengthHeader);
      if (!Number.isFinite(contentLength) || contentLength <= 0)
        return new Response(null, { status: 400 });
      if (contentLength > MAX_PDF_SIZE + 65536)
        return new Response(null, { status: 413 });
    }

    const file = (await req.formData().catch(() => null))?.get('file');
    if (!(file instanceof File) || file.size <= 0 || file.size > MAX_PDF_SIZE)
      return new Response(null, { status: 400 });
    if (file.type && file.type !== 'application/pdf')
      return new Response(null, { status: 400 });
    if (file.name && !file.name.toLowerCase().endsWith('.pdf'))
      return new Response(null, { status: 400 });

    const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (!isValidPdfMagicBytes(head))
      return new Response(null, { status: 400 });

    const data = Buffer.from(await file.arrayBuffer());
    if (data.byteLength <= 0 || data.byteLength > MAX_PDF_SIZE || !isValidPdfMagicBytes(data))
      return new Response(null, { status: 400 });

    const storageKey = `${randomUUID()}.pdf`;
    const stream = new GridFSBucket(db).openUploadStream(storageKey, {
      contentType: 'application/pdf',
      metadata: { owner: user.id, used: false },
    });
    await new Promise<void>((resolve, reject) => {
      stream.on('error', reject);
      stream.on('finish', () => resolve());
      stream.end(data);
    });
    return new Response(stream.id.toHexString());
  } catch (error) {
    console.error('Nexus /api/pdf POST', error);
    return new Response(null, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams,
      id = params.get('id'),
      filename = params.get('download');
    if (!id || !OBJECT_ID_RE.test(id) || !ObjectId.isValid(id))
      return new Response(null, { status: 404 });

    const db = await database(),
      user = await current(db);
    const doc = await db.collection('documents').findOne({ pdf_path: id });
    const isPrivileged = user?.role === 'admin' || user?.role === 'moderator';
    if (
      !doc ||
      (doc.status !== 'published' && !isPrivileged && user?.id !== doc.uploaded_by)
    )
      return new Response(null, { status: 404 });

    const fileId = new ObjectId(id);
    if (!(await db.collection('fs.files').findOne({ _id: fileId })))
      return new Response(null, { status: 404 });

    const stream = new GridFSBucket(db).openDownloadStream(fileId);
    const cacheControl =
      doc.status === 'published' ? 'public, max-age=3600' : 'private, max-age=3600';
    const safeFilename = filename ? sanitizePdfFilename(filename) : null;
    const contentDisposition = safeFilename
      ? `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(safeFilename)}`
      : 'inline';

    return new Response(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'X-Frame-Options': 'SAMEORIGIN',
        'Content-Disposition': contentDisposition,
      },
    });
  } catch (error) {
    console.error('Nexus /api/pdf GET', error);
    return new Response(null, { status: 500 });
  }
}
