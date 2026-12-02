import { GridFSBucket, MongoClient } from 'mongodb';
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { Readable } from 'node:stream';
import { finished } from 'node:stream/promises';
import { NextResponse } from 'next/server';
import { categories } from '../../../lib/repository';

const hashPassword = promisify(scrypt);
const digest = value => createHash('sha256').update(value).digest('hex');
const ttl = 7 * 24 * 3600;
const json = data => NextResponse.json(data, {headers:{'Cache-Control':'private, no-store'}});
class Problem extends Error {
 constructor(status, message){super(message); this.status=status}
}
function fail(status,message){throw new Problem(status,message)}
async function connect(){
 if(!globalThis.repoMongo){
  const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
  globalThis.repoMongo=(async()=>{
   await client.connect();
   const db=client.db('repodigital');
   await db.collection('sessions').createIndex({expires:1},{expireAfterSeconds:0});
   await db.collection('loginAttempts').createIndex({expires:1},{expireAfterSeconds:0});
   return db;
  })().catch(async error=>{globalThis.repoMongo=null;await client.close();throw error});
 }
 return globalThis.repoMongo;
}
function respondError(e){
 return NextResponse.json({error:e instanceof Problem?e.message:'Database sedang tidak tersedia.'},{status:e.status||503});
}
async function current(db,req){
 const token=req.cookies.get('rd_session')?.value;
 if(!token)return null;
 const session=await db.collection('sessions').findOne({_id:digest(token),expires:{$gt:new Date()}});
 return session && db.collection('accounts').findOne({_id:session.account},{projection:{hash:0,salt:0}});
}
function visible(user){
 if(user?.role==='admin')return {};
 return user?{$or:[{status:'published'},{uploaded_by:user._id}]}:{status:'published'};
}
export async function GET(req){
 try{
  const db=await connect(), user=await current(db,req), documents=db.collection('documents');
  const id=req.nextUrl.searchParams.get('pdf');
  if(id){
   const download=req.nextUrl.searchParams.has('download');
   if(download&&!user)fail(401,'Masuk untuk mengunduh.');
   const doc=await documents.findOne({_id:id,...visible(user)});
   if(!doc?.fileId)fail(404,'PDF tidak ditemukan.');
   const bucket=new GridFSBucket(db);
   return new Response(Readable.toWeb(bucket.openDownloadStream(doc.fileId)),{headers:{'Content-Type':'application/pdf','Content-Disposition':download?'attachment; filename="dokumen.pdf"':'inline','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}});
  }
  const docs=await documents.find(visible(user),{projection:{_id:0,fileId:0}}).sort({created_at:-1}).toArray();
  const people=user?.role==='admin'?await db.collection('accounts').find({},{projection:{_id:1,role:1,email:1}}).toArray():[];
  return json({docs,user:user?{id:user._id,role:user.role,email:user.email}:null,pins:user?.pins||[],history:user?.history||[],people:people.map(p=>({id:p._id,full_name:p.email,role:p.role}))});
 }catch(e){return respondError(e)}
}
async function authenticate(db,req,action,form){
 const email=String(form.get('email')||'').trim().toLowerCase(), password=String(form.get('password')||'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<6||password.length>256)fail(400,'Periksa email dan kata sandi (6–256 karakter).');
 const accounts=db.collection('accounts'), attempts=db.collection('loginAttempts');
 const window=Math.floor(Date.now()/600000);
 const attempt=await attempts.findOneAndUpdate({_id:digest(email)+':'+window},{$inc:{count:1},$setOnInsert:{expires:new Date((window+1)*600000)}},{upsert:true,returnDocument:'after'});
 if(attempt.count>20)fail(429,'Terlalu banyak percobaan. Coba lagi dalam 10 menit.');
 const id=digest(email);
 if(action==='register'){
  const salt=randomBytes(16).toString('hex'), hash=(await hashPassword(password,salt,64)).toString('hex');
  try{await accounts.insertOne({_id:id,email,salt,hash,role:'user',pins:[],history:[]})}
  catch(e){if(e.code===11000)fail(409,'Email sudah terdaftar. Silakan masuk.');throw e}
 }else{
  const account=await accounts.findOne({_id:id});
  const candidate=await hashPassword(password,account?.salt||'dummy-account-salt',64);
  if(!account||!timingSafeEqual(candidate,Buffer.from(account.hash,'hex')))fail(401,'Email atau kata sandi salah.');
 }
 const token=randomBytes(32).toString('hex');
 await db.collection('sessions').insertOne({_id:digest(token),account:id,expires:new Date(Date.now()+ttl*1000)});
 const response=json({ok:true});
 response.cookies.set('rd_session',token,{httpOnly:true,sameSite:'lax',secure:req.nextUrl.protocol==='https:',path:'/',maxAge:ttl});
 return response;
}
function metadata(f){
 const field=k=>String(f.get(k)||'').trim(), list=k=>field(k).split(',').map(s=>s.trim()).filter(Boolean);
 const meta={title:field('title'),abstract:field('abstract'),category:field('category'),study_program:field('study_program'),year:Number(field('year')),authors:list('authors'),keywords:list('keywords')};
 if(!meta.title||!meta.abstract||!meta.study_program||!meta.authors.length||!categories.includes(meta.category)||!Number.isInteger(meta.year)||meta.year<1900||meta.year>2100)fail(400,'Metadata dokumen belum lengkap.');
 return meta;
}
export async function POST(req){
 try{
  const origin=req.headers.get('origin');
  if(origin&&origin!==req.nextUrl.origin&&new URL(origin).host!==req.headers.get('host'))fail(403,'Origin tidak sesuai.');
  if(Number(req.headers.get('content-length'))>21*1024*1024)fail(413,'Ukuran maksimum 20 MB.');
  const db=await connect(), form=await req.formData(), action=form.get('action');
  if(action==='register'||action==='login')return await authenticate(db,req,action,form);
  const user=await current(db,req);
  if(!user)fail(401,'Silakan masuk.');
  if(action==='logout'){
   await db.collection('sessions').deleteOne({_id:digest(req.cookies.get('rd_session').value)});
   const response=json({ok:true});response.cookies.delete('rd_session');return response;
  }
  const docs=db.collection('documents'), bucket=new GridFSBucket(db);
  if(action==='upload'){
   const meta=metadata(form), file=form.get('file');
   if(!file?.size||file.size>20971520||await file.slice(0,5).text()!=='%PDF-')fail(400,'Pilih PDF maksimal 20 MB.');
   const id=randomUUID(), stream=bucket.openUploadStream(id+'.pdf');
   const done=finished(stream);stream.end(Buffer.from(await file.arrayBuffer()));await done;
   try{await docs.insertOne({...meta,_id:id,id,fileId:stream.id,pdf_path:'/api/repository?pdf='+id,status:'draft',uploaded_by:user._id,created_at:new Date().toISOString()})}
   catch(e){await bucket.delete(stream.id);throw e}
   return json({ok:true});
  }
  const id=String(form.get('id')||'');
  const doc=await docs.findOne({_id:id,...visible(user)});
  if(!doc)fail(404,'Dokumen tidak ditemukan.');
  const accounts=db.collection('accounts');
  if(action==='pin'||action==='unpin'){
   await accounts.updateOne({_id:user._id},action==='pin'?{$addToSet:{pins:id}}:{$pull:{pins:id}});
  }else if(action==='history'){
   await accounts.updateOne({_id:user._id},[{$set:{history:{$slice:[{$concatArrays:[[id],{$filter:{input:{$ifNull:['$history',[]]},as:'item',cond:{$ne:['$$item',id]}}}]},100]}}}]);
  }else{
   if(user.role!=='admin')fail(403,'Khusus admin.');
   if(action==='edit')await docs.updateOne({_id:id},{$set:metadata(form)});
   else if(action==='publish'||action==='archive')await docs.updateOne({_id:id},{$set:{status:action==='publish'?'published':'archived'}});
   else if(action==='delete'){await docs.deleteOne({_id:id});if(doc.fileId)await bucket.delete(doc.fileId)}
   else fail(400,'Aksi tidak dikenal.');
  }
  return json({ok:true});
 }catch(e){return respondError(e)}
}
