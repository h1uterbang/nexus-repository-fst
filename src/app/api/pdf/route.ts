import { current, database } from '@/lib/server/db';
import { GridFSBucket, ObjectId } from 'mongodb';
import { Readable } from 'node:stream';
import { MAX_PDF_SIZE } from '@/lib/constants';
export async function POST(req: Request) {
  if (req.headers.get('x-nexus') !== '1')
    return new Response(null, { status: 403 });
  const db = await database(),
    user = await current(db);
  if (!user) return new Response(null, { status: 401 });
  if (Number(req.headers.get('content-length')) > MAX_PDF_SIZE + 65536)
    return new Response(null, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get('file');
  if (
    !(file instanceof File) ||
    file.size > MAX_PDF_SIZE ||
    (await file.slice(0, 5).text()) !== '%PDF-'
  )
    return new Response(null, { status: 400 });
  const stream = new GridFSBucket(db).openUploadStream('document.pdf', {
    metadata: { owner: user.id, used: false },
  });
  const data = Buffer.from(await file.arrayBuffer());
  await new Promise<void>((resolve, reject) => {
    stream.on('error', reject);
    stream.on('finish', () => resolve());
    stream.end(data);
  });
  return new Response(stream.id.toHexString());
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams,
    id = params.get('id'),
    filename = params.get('download');
  const db = await database(),
    user = await current(db);
  const doc =
    id && (await db.collection('documents').findOne({ pdf_path: id }));
  if (
    !doc ||
    (doc.status !== 'published' &&
      user?.role !== 'admin' &&
      user?.id !== doc.uploaded_by)
  )
    return new Response(null, { status: 404 });
  if (!id || !ObjectId.isValid(id)) return new Response(null, { status: 404 });
  const fileId = new ObjectId(id);
  if (!(await db.collection('fs.files').findOne({ _id: fileId })))
    return new Response(null, { status: 404 });
  const stream = new GridFSBucket(db).openDownloadStream(fileId);
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    headers: {
      'Content-Type': 'application/pdf',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': filename
        ? "attachment; filename*=UTF-8''" + encodeURIComponent(filename)
        : 'inline',
    },
  });
}
