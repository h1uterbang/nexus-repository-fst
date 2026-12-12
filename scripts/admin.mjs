import { MongoClient } from 'mongodb'
const email = process.argv[2]?.trim().toLowerCase()
if (!email || !process.env.MONGODB_URI) throw Error('Periksa email dan .env.local')
const client = new MongoClient(process.env.MONGODB_URI)
try {
  const result = await client.db(process.env.MONGODB_DB || 'nexus_fst')
    .collection('users').updateOne({email}, {$set:{role:'admin',updated_at:new Date().toISOString()}})
  if (!result.matchedCount) throw Error('Akun belum terdaftar')
  console.log('Admin aktif. Masuk ulang ke aplikasi.')
} finally { await client.close() }
