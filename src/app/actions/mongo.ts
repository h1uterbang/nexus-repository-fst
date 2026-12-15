'use server';
import { database, current, digest } from '@/lib/server/db';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';
import { cookies, headers } from 'next/headers';
import { randomUUID, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { GridFSBucket, ObjectId, Document, MongoServerError } from 'mongodb';
import { z } from 'zod';
import { CATEGORIES } from '@/lib/constants';
import {
  escapeRegExp,
  MAX_ABSTRACT_LENGTH,
  MAX_AUTHOR_LENGTH,
  MAX_REJECTION_REASON_LENGTH,
  MAX_TITLE_LENGTH,
  sanitizeAuthors,
  sanitizeKeywords,
  sanitizeText,
} from '@/lib/security';
import {
  getMatchingCategories,
  getMatchingProgramCodes,
  tokenizeSearchQuery,
} from '@/lib/search/searchQuery';
import { revalidateRepositoryCache } from './revalidate';
import { AppError } from '@/types';

const uuid = z.string().uuid();
const text = z.string().trim().min(1).max(500);
const fields = z.object({
  title: text,
  authors: z.array(text).max(100),
  abstract: z.string().max(20000).nullable(),
  keywords: z.array(text).max(100),
  category: z.enum([...CATEGORIES] as [string, ...string[]]),
  study_program: text.nullable(),
  year: z.number().int().min(1000).max(9999).nullable(),
  pdf_path: z.string().regex(/^[a-f0-9]{24}$/),
});
const multiValue = z
  .union([z.string().max(200), z.array(z.string().max(100)).max(50)])
  .optional();
const filters = z.object({
  program: multiValue,
  category: multiValue,
  year: z.number().int().nullish(),
  q: z.string().max(120).optional(),
  page: z.number().int().positive().max(1000000).optional(),
  pageSize: z.number().int().positive().max(500).optional(),
});
function toFilterList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : value.split(',');
  return Array.from(new Set(raw.map((v) => v.trim()).filter(Boolean)));
}
function requireAccess(ok: unknown): asserts ok {
  if (!ok) throw new AppError('common.retry');
}
function profile(u: Document) {
  const { id, full_name, role, created_at, updated_at } = u;
  return { id, full_name, role, created_at, updated_at };
}
function identity(u: Document | null) {
  return u
    ? { session: { user: { id: u.id, email: u.email } }, profile: profile(u) }
    : { session: null, profile: null };
}
export async function execute(op: string, raw: string) {
  try {
    const value = await dispatch(
      op,
      z.record(z.unknown()).parse(JSON.parse(raw)),
    );
    return { json: JSON.stringify(value ?? null) };
  } catch (e) {
    if (e instanceof AppError) return { error: e.code };
    if (e instanceof MongoServerError && e.code === 11000 && op === 'signUp')
      return { error: 'auth.errors.emailTaken' };
    console.error('Nexus', op, e);
    return { error: 'common.retry' };
  }
}
async function dispatch(op: string, a: Record<string, unknown>) {
  const db = await database(),
    docs = db.collection('documents'),
    users = db.collection('users'),
    reviews = db.collection('reviews'),
    sessions = db.collection('sessions');
  const now = new Date().toISOString(),
    projection = { _id: 0 };
  if (op === 'listStudyPrograms')
    return db
      .collection('study_programs')
      .find({}, { projection })
      .sort({ sort_order: 1 })
      .toArray();
  if (
    [
      'searchDocuments',
      'getDashboardStats',
      'getStats',
      'getYearDistribution',
    ].includes(op)
  ) {
    const f = filters.parse(a.params ?? a.filter ?? {});
    const match: Document = { status: 'published' };
    const programList = toFilterList(f.program);
    if (programList.length === 1) match.study_program = programList[0];
    else if (programList.length > 1) match.study_program = { $in: programList };
    const categoryList = toFilterList(f.category).filter((c) =>
      CATEGORIES.includes(c as (typeof CATEGORIES)[number])
    );
    if (categoryList.length === 1) match.category = categoryList[0];
    else if (categoryList.length > 1) match.category = { $in: categoryList };
    if (f.year) match.year = f.year;
    if (op === 'searchDocuments') {
      const safeQuery = f.q ? sanitizeText(String(f.q), 120) : '';
      if (safeQuery) {
        const tokens = tokenizeSearchQuery(safeQuery);
        if (tokens.length > 0) {
          const tokenClauses = tokens.map((token) => {
            const regex = new RegExp(escapeRegExp(token), 'i');
            const orClauses: Document[] = [
              'title',
              'keywords',
              'authors',
              'abstract',
              'study_program',
              'category',
            ].map((key) => ({
              [key]: regex,
            }));
            if (/^\d{4}$/.test(token)) {
              orClauses.push({ year: Number(token) });
            }
            const catMatches = getMatchingCategories(token);
            if (catMatches.length > 0) {
              orClauses.push({ category: { $in: catMatches } });
            }
            const progMatches = getMatchingProgramCodes(token);
            if (progMatches.length > 0) {
              orClauses.push({ study_program: { $in: progMatches } });
            }
            return { $or: orClauses };
          });
          match.$and = tokenClauses;
        }
      }
      const size = f.pageSize ?? 20;
      return {
        items: await docs
          .find(match, { projection })
          .sort({ created_at: -1, id: 1 })
          .skip(((f.page ?? 1) - 1) * size)
          .limit(size)
          .toArray(),
        total: await docs.countDocuments(match),
      };
    }
    const years = await docs
      .aggregate([
        { $match: { status: 'published', year: { $type: 'number' } } },
        { $group: { _id: '$year', total: { $sum: 1 } } },
        { $project: { _id: 0, year: '$_id', total: 1 } },
        { $sort: { year: -1 } },
      ])
      .toArray();
    if (op === 'getYearDistribution') return years;
    const stats = await docs
      .aggregate([
        { $match: match },
        {
          $group: {
            _id: { category: '$category', study_program: '$study_program' },
            total: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            category: '$_id.category',
            study_program: '$_id.study_program',
            total: 1,
          },
        },
      ])
      .toArray();
    return op === 'getStats'
      ? stats
      : { stats, years: years.map((y) => y.year) };
  }
  const jar = await cookies();
  if (op === 'signUp' || op === 'signIn') {
    const email = z
      .string()
      .trim()
      .email()
      .max(254)
      .parse(a.email)
      .toLowerCase(),
      password = z.string().min(6).max(256).parse(a.password);
    const clientIp = getClientIp(await headers());
    const rateKey =
      op === 'signUp'
        ? `signup:${clientIp}`
        : `signin:${clientIp}:${email}`;
    const rate = checkRateLimit(
      rateKey,
      op === 'signUp' ? 5 : 10,
      15 * 60 * 1000,
    );
    if (!rate.allowed) throw new AppError('common.retry');

    let u: Document | null = await users.findOne({ email });
    const salt = u?.salt ?? randomBytes(16).toString('hex');
    const key = (await promisify(scrypt)(password, salt, 64)) as Buffer;
    if (op === 'signUp') {
      if (
        'role' in a ||
        'isAdmin' in a ||
        'is_admin' in a ||
        'permissions' in a
      ) {
        throw new AppError('common.retry');
      }
      if (u) throw new AppError('auth.errors.emailTaken');
      const fullName = sanitizeText(text.parse(a.fullName), MAX_AUTHOR_LENGTH);
      if (!fullName) throw new AppError('common.retry');
      u = {
        id: randomUUID(),
        email,
        salt,
        hash: key.toString('hex'),
        full_name: fullName,
        role: 'user',
        created_at: now,
        updated_at: now,
      };
      await users.insertOne(u);
      return identity(null);
    } else if (!u || !timingSafeEqual(key, Buffer.from(u.hash, 'hex')))
      throw new AppError('auth.errors.invalidCredentials');
    const token = randomBytes(32).toString('hex'),
      maxAge = 604800;
    await sessions.insertOne({
      token: digest(token),
      user_id: u.id,
      expires: new Date(Date.now() + maxAge * 1000),
    });
    jar.set('nexus', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge,
    });
    return identity(u);
  }
  if (op === 'signOut') {
    await sessions.deleteOne({ token: digest(jar.get('nexus')?.value || '') });
    jar.delete('nexus');
    return;
  }
  const u = await current(db),
    admin = u?.role === 'admin';
  if (op === 'session') return identity(u);
  if (op === 'getProfile') return identity(u).profile;
  if (op === 'getDocument') {
    const doc = await docs.findOne({ id: uuid.parse(a.id) }, { projection });
    return doc &&
      (admin || doc.status === 'published' || (u && doc.uploaded_by === u.id))
      ? doc
      : null;
  }
  if (op === 'getDocumentDetail') {
    const id = uuid.parse(a.id);
    const [doc, programs] = await Promise.all([
      docs.findOne({ id }, { projection }),
      db
        .collection('study_programs')
        .find({}, { projection })
        .sort({ sort_order: 1 })
        .toArray(),
    ]);
    const visible =
      doc &&
      (admin || doc.status === 'published' || (u && doc.uploaded_by === u.id))
        ? doc
        : null;
    if (!visible) {
      return {
        doc: null,
        programs,
        reviews: [],
        summary: null,
        bookmarked: false,
      };
    }
    const published = visible.status === 'published';
    const [docReviews, summary, bookmarked] = await Promise.all([
      published
        ? reviews
            .find({ document_id: id }, { projection })
            .sort({ updated_at: -1 })
            .toArray()
        : Promise.resolve([]),
      published
        ? reviews
            .aggregate([
              { $match: { document_id: id } },
              {
                $group: {
                  _id: null,
                  avg_rating: { $avg: '$rating' },
                  review_count: { $sum: 1 },
                },
              },
              {
                $project: {
                  _id: 0,
                  document_id: { $literal: id },
                  avg_rating: 1,
                  review_count: 1,
                },
              },
            ])
            .toArray()
            .then((rows) => rows[0] ?? null)
        : Promise.resolve(null),
      published && u
        ? db
            .collection('bookmarks')
            .findOne({ user_id: u.id, document_id: id })
            .then(Boolean)
        : Promise.resolve(false),
    ]);
    if (published && u && a.recordAccess) {
      void db
        .collection('history')
        .updateOne(
          { user_id: u.id, document_id: id },
          { $set: { accessed_at: now } },
          { upsert: true },
        )
        .catch(() => {});
    }
    return {
      doc: visible,
      programs,
      reviews: docReviews,
      summary,
      bookmarked,
    };
  }
  if (op === 'listReviews' || op === 'getSummary') {
    const document_id = uuid.parse(a.docId);
    requireAccess(await docs.findOne({ id: document_id, status: 'published' }));
    if (op === 'listReviews')
      return reviews
        .find({ document_id }, { projection })
        .sort({ updated_at: -1 })
        .toArray();
    return (
      (
        await reviews
          .aggregate([
            { $match: { document_id } },
            {
              $group: {
                _id: null,
                avg_rating: { $avg: '$rating' },
                review_count: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                document_id: { $literal: document_id },
                avg_rating: 1,
                review_count: 1,
              },
            },
          ])
          .toArray()
      )[0] ?? null
    );
  }
  requireAccess(u);
  const user_id = u.id;
  switch (op) {
    case 'listUsers':
      requireAccess(admin);
      return (await users.find().toArray()).map(profile);
    case 'updateUserRole': {
      requireAccess(admin);
      const id = uuid.parse(a.userId),
        role = z.enum(['admin', 'user']).parse(a.role);
      requireAccess(id !== user_id || role === 'admin');
      await users.updateOne({ id }, { $set: { role, updated_at: now } });
      return;
    }
    case 'listAdminDocuments':
      requireAccess(admin);
      return docs.find({}, { projection }).sort({ created_at: -1 }).toArray();
    case 'getAdminModerationBundle': {
      requireAccess(admin);
      const [allDocs, programs] = await Promise.all([
        docs.find({}, { projection }).sort({ created_at: -1 }).toArray(),
        db
          .collection('study_programs')
          .find({}, { projection })
          .sort({ sort_order: 1 })
          .toArray(),
      ]);
      return { docs: allDocs, programs };
    }
    case 'listMySubmissions':
      return docs
        .find({ uploaded_by: user_id }, { projection })
        .sort({ created_at: -1 })
        .toArray();
    case 'getMyCollectionBundle': {
      const [submissions, bookmarks, programs] = await Promise.all([
        docs
          .find({ uploaded_by: user_id }, { projection })
          .sort({ created_at: -1 })
          .toArray(),
        db
          .collection('bookmarks')
          .aggregate([
            { $match: { user_id } },
            { $sort: { created_at: -1 } },
            {
              $lookup: {
                from: 'documents',
                localField: 'document_id',
                foreignField: 'id',
                as: 'document',
              },
            },
            { $unwind: '$document' },
            { $match: { 'document.status': 'published' } },
            { $unset: ['_id', 'document._id'] },
          ])
          .toArray(),
        db
          .collection('study_programs')
          .find({}, { projection })
          .sort({ sort_order: 1 })
          .toArray(),
      ]);
      return { submissions, bookmarks, programs };
    }
    case 'createDocument':
    case 'updateDocument':
    case 'deleteDocument': {
      const id = uuid.parse(a.id),
        create = op === 'createDocument';
      const old = create ? null : await docs.findOne({ id });
      if (!create)
        requireAccess(
          old &&
            (admin ||
              (old.uploaded_by === user_id &&
                (op === 'deleteDocument' ||
                  (op === 'updateDocument' &&
                    (old.status === 'rejected' || old.status === 'pending'))))),
        );
      const bucket = new GridFSBucket(db);
      const condition = { id, updated_at: old?.updated_at };
      let result;
      if (op === 'deleteDocument') {
        requireAccess((await docs.deleteOne(condition)).deletedCount);
        await Promise.all(
          ['reviews', 'history', 'bookmarks'].map((c) =>
            db.collection(c).deleteMany({ document_id: id }),
          ),
        );
      } else {
        const input = z.record(z.unknown()).parse(a.input);
        const parsed = fields.parse({ ...old, ...input });
        const cleanTitle = sanitizeText(parsed.title, MAX_TITLE_LENGTH);
        if (!cleanTitle) throw new AppError('common.retry');
        const data = {
          ...parsed,
          title: cleanTitle,
          abstract: parsed.abstract
            ? sanitizeText(parsed.abstract, MAX_ABSTRACT_LENGTH) || null
            : null,
          authors: sanitizeAuthors(parsed.authors),
          keywords: sanitizeKeywords(parsed.keywords),
        };
        const status =
          create || !admin
            ? 'pending'
            : z
              .enum(['pending', 'draft', 'published', 'rejected', 'archived'])
              .parse(input.status ?? old?.status);
        const unchanged = status === old?.status;
        const verified = status === 'published' || status === 'rejected';
        const changes = {
          ...data,
          status,
          updated_at: now,
          verified_by: unchanged ? old?.verified_by : verified ? user_id : null,
          verified_at: unchanged ? old?.verified_at : verified ? now : null,
          rejection_reason:
            status === 'rejected'
              ? sanitizeText(
                  text.parse(input.rejection_reason ?? old?.rejection_reason),
                  MAX_REJECTION_REASON_LENGTH,
                )
              : null,
        };
        if (data.pdf_path !== old?.pdf_path) {
          requireAccess(
            (
              await db.collection('fs.files').updateOne(
                {
                  _id: new ObjectId(data.pdf_path),
                  'metadata.owner': user_id,
                  'metadata.used': false,
                },
                { $set: { 'metadata.used': true } },
              )
            ).matchedCount,
          );
        }
        try {
          if (create)
            await docs.insertOne({
              ...changes,
              id,
              uploaded_by: user_id,
              created_at: now,
            });
          else
            requireAccess(
              (await docs.updateOne(condition, { $set: changes })).matchedCount,
            );
        } catch (error) {
          // Release a failed upload reservation only if no write references it.
          if (
            data.pdf_path !== old?.pdf_path &&
            !(await docs.findOne({ pdf_path: data.pdf_path }))
          ) {
            await db
              .collection('fs.files')
              .updateOne(
                { _id: new ObjectId(data.pdf_path), 'metadata.owner': user_id },
                { $set: { 'metadata.used': false } },
              );
          }
          throw error;
        }
        result = await docs.findOne({ id }, { projection });
      }
      if (old && old.pdf_path !== result?.pdf_path)
        await bucket.delete(new ObjectId(old.pdf_path)).catch(() => { });
      await revalidateRepositoryCache();
      return result;
    }
    case 'deleteReview':
      await reviews.deleteOne({
        id: uuid.parse(a.reviewId),
        ...(admin ? {} : { user_id }),
      });
      return;
    case 'clearHistory':
      await db.collection('history').deleteMany({ user_id });
      return;
    case 'listMyHistory':
    case 'listMyBookmarks': {
      const history = op === 'listMyHistory';
      return db
        .collection(history ? 'history' : 'bookmarks')
        .aggregate([
          { $match: { user_id } },
          { $sort: { [history ? 'accessed_at' : 'created_at']: -1 } },
          {
            $lookup: {
              from: 'documents',
              localField: 'document_id',
              foreignField: 'id',
              as: 'document',
            },
          },
          { $unwind: '$document' },
          { $match: { 'document.status': 'published' } },
          { $unset: ['_id', 'document._id'] },
        ])
        .toArray();
    }
  }
  const key = { user_id, document_id: uuid.parse(a.docId) };
  requireAccess(
    await docs.findOne({ id: key.document_id, status: 'published' }),
  );
  const marks = db.collection('bookmarks');
  switch (op) {
    case 'isBookmarked':
      return !!(await marks.findOne(key));
    case 'toggle':
      if (a.currentlyBookmarked) {
        await marks.deleteOne(key);
        return false;
      }
      await marks.updateOne(
        key,
        { $setOnInsert: { created_at: now } },
        { upsert: true },
      );
      return true;
    case 'recordAccess':
      await db
        .collection('history')
        .updateOne(key, { $set: { accessed_at: now } }, { upsert: true });
      return;
    case 'saveReview':
      await reviews.updateOne(
        key,
        {
          $setOnInsert: { id: randomUUID(), created_at: now },
          $set: {
            updated_at: now,
            reviewer_name: u.full_name,
            rating: z.number().int().min(1).max(5).parse(a.rating),
            comment:
              sanitizeText(
                z.string().trim().max(5000).parse(a.comment ?? ''),
                5000,
              ) || null,
          },
        },
        { upsert: true },
      );
      return;
    default:
      throw new AppError('common.retry');
  }
}
