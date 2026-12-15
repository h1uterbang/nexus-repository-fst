import dns from 'node:dns';

import { MongoClient, Db } from 'mongodb';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { MOCK_STUDY_PROGRAMS } from '@/lib/mock/store';

const globalForMongo = globalThis as typeof globalThis & {
  __nexusClientPromise?: Promise<MongoClient>;
  __nexusDbPromise?: Promise<Db>;
};

async function getConnectedClient(): Promise<MongoClient> {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
  const client = new MongoClient(process.env.MONGODB_URI!, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    maxPoolSize: 10,
    family: 4,
  });
  try {
    await client.connect();
    return client;
  } catch (e) {
    await client.close().catch(() => {});
    throw e;
  }
}

async function connect(): Promise<Db> {
  const client = await (globalForMongo.__nexusClientPromise ??= getConnectedClient().catch((e) => {
    globalForMongo.__nexusClientPromise = undefined;
    throw e;
  }));
  const db = client.db(process.env.MONGODB_DB || 'nexus_fst');
  await Promise.all([
    ...['documents', 'users', 'reviews', 'study_programs'].map((name) =>
      db
        .collection(name)
        .createIndex(
          { [name === 'study_programs' ? 'code' : 'id']: 1 },
          { unique: true },
        ),
    ),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db
      .collection('sessions')
      .createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    db.collection('sessions').createIndex({ token: 1 }, { unique: true }),
    db
      .collection('documents')
      .createIndex({ status: 1, created_at: -1, id: 1 }),
    ...['reviews', 'bookmarks', 'history'].map((name) =>
      db
        .collection(name)
        .createIndex({ user_id: 1, document_id: 1 }, { unique: true }),
    ),
  ]);
  await db
    .collection('study_programs')
    .bulkWrite(
      MOCK_STUDY_PROGRAMS.map((program) => ({
        updateOne: {
          filter: { code: program.code },
          update: { $setOnInsert: program },
          upsert: true,
        },
      })),
    );
  return db;
}

export function database() {
  return (globalForMongo.__nexusDbPromise ??= connect().catch((e) => {
    globalForMongo.__nexusDbPromise = undefined;
    throw e;
  }));
}

export const digest = (s: string) =>
  createHash('sha256').update(s).digest('hex');

export async function current(db: Db) {
  const token = digest((await cookies()).get('nexus')?.value || '');
  const session = await db
    .collection('sessions')
    .findOne({ token, expires: { $gt: new Date() } });
  return session
    ? db.collection('users').findOne({ id: session.user_id })
    : null;
}