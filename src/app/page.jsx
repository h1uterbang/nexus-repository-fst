'use client';
import {useState,useEffect} from 'react';
import {categories} from '../lib/repository';

function publisherPdf(path) {
 return /^https:\/\/journal\.uinjkt\.ac\.id\/index\.php\/kauniyah\/article\/view\/\d+\/pdf$/.test(path);
}

export default function Repository(){
 const [en,setEn]=useState(false),[tab,setTab]=useState('catalog'),[docs,setDocs]=useState([]),[user,setUser]=useState(null),[people,setPeople]=useState([]),[admin,setAdmin]=useState(false),[pins,setPins]=useState([]),[history,setHistory]=useState([]),[message,notice]=useState(''),[reader,read]=useState(null),[editing,edit]=useState(null),[register,signUp]=useState(false);
 const [query,search]=useState(''),[category,filter]=useState(''),[program,setProgram]=useState(''),[page,paginate]=useState(1);
 const t=(id,eng)=>en?eng:id;
 function visit(next){setTab(next);read(null);edit(null);notice('');paginate(1)}
 async function load(){
  try{
   const response=await fetch('/api/repository',{cache:'no-store'});
   const state=await response.json();
   if(!response.ok)throw Error(state.error);
   setDocs(state.docs);setUser(state.user);setAdmin(state.user?.role==='admin');
   setPins(state.pins);setHistory(state.history);setPeople(state.people);
  }catch(error){notice(error.message)}
 }
 async function submit(action,form=new FormData(),id){
  form.set('action',action);
  if(id)form.set('id',id);
  try{
   const res=await fetch('/api/repository',{method:'POST',body:form});
   if(!res.ok)throw Error((await res.json()).error);
   return true;
  }catch(error){notice(error.message);return false}
 }
 useEffect(()=>{load()},[]);
 useEffect(()=>{document.documentElement.lang=en?'en':'id'},[en]);
 const published=docs.filter(d=>d.status==='published');
 const filtered=published.filter(d=>(tab!=='history'||history.includes(d.id))&&(!category||category===d.category)&&(!program||program===d.study_program)&&[d.title,...d.authors,d.year,...d.keywords].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>tab==='history'?history.indexOf(a.id)-history.indexOf(b.id):Number(pins.includes(b.id))-Number(pins.includes(a.id)));
 async function open(d,download=false){
  if(download&&!user)return visit('auth');
  const url=publisherPdf(d.pdf_path)?d.pdf_path:'/api/repository?pdf='+encodeURIComponent(d.id);
  if(download){window.location.assign(url+'&download=1');return}
  read({...d,url});window.scrollTo(0,0);
  if(user && await submit('history',undefined,d.id))setHistory(h=>[d.id,...h.filter(id=>id!==d.id)]);
 }
 async function bookmark(d){
  if(!user)return visit('auth');
  if(await submit(pins.includes(d.id)?'unpin':'pin',undefined,d.id))await load();
 }
 async function auth(e){
  e.preventDefault();
  if(await submit(register?'register':'login',new FormData(e.currentTarget))){
   await load();signUp(false);visit('catalog');
  }
 }
 async function logout(){if(await submit('logout')){await load();visit('catalog')}}
 async function save(e){
  e.preventDefault();
  if(await submit(editing?'edit':'upload',new FormData(e.currentTarget),editing?.id)){
   visit(editing?'admin':'catalog');await load();
   notice(t('Tersimpan. Unggahan baru menunggu moderasi.','Saved. New uploads await review.'));
  }
 }
 async function moderate(d,status){
  if(await submit(status==='published'?'publish':'archive',undefined,d.id))await load();
 }
 async function remove(d){
  if(confirm(t('Hapus dokumen ini?','Delete this document?')) && await submit('delete',undefined,d.id))await load();
 }
 const catalog=tab==='catalog'||tab==='history';
 return <main><header><button className="brand" onClick={()=>visit('catalog')}>◈ RepoDigital</button><nav><button onClick={()=>visit('catalog')}>{t('Katalog','Catalog')}</button><button onClick={()=>visit(user?'upload':'auth')}>{t('Unggah','Upload')}</button>{user&&<button onClick={()=>visit('history')}>{t('Riwayat','History')}</button>}{admin&&<button onClick={()=>visit('admin')}>Admin</button>}<button onClick={()=>setEn(!en)}>{en?'ID':'EN'}</button><button onClick={()=>user?logout():visit('auth')}>{user?t('Keluar','Sign out'):t('Masuk','Sign in')}</button></nav></header>
 {message&&<p role="status">{message}</p>}
 {reader?<section><button onClick={()=>read(null)}>← {t('Kembali','Back')}</button><h1>{reader.title}</h1><p>{reader.authors.join(', ')} · {reader.year} · {reader.study_program}</p><p>{reader.abstract}</p>{publisherPdf(reader.pdf_path)?<a href={reader.url} target="_blank" rel="noopener noreferrer">{t('Buka PDF di situs jurnal UIN','Open PDF on the UIN journal site')} ↗</a>:<><iframe title={reader.title} src={reader.url}/><button onClick={()=>open(reader,true)}>{t('Unduh PDF','Download PDF')}</button></>}</section>:catalog?<><div className="hero"><h1>{t('Repositori','Academic')}<br/>{t('Akademik','Repository')}</h1><p>{t('Koleksi karya ilmiah Fakultas Sains dan Teknologi. Telusuri penelitian, baca jurnal, dan temukan gagasan baru.','Explore research, read journals and discover academic work from the Faculty of Science and Technology.')}</p></div><section><h2>{tab==='history'?t('Riwayat baca','Reading history'):t('Jelajahi koleksi','Explore the collection')}</h2><small>{filtered.length} {t('dokumen','documents')}</small><div className="filters"><input aria-label="Search" placeholder={t('Cari judul, penulis, tahun, kata kunci…','Search title, author, year, keywords…')} value={query} onChange={e=>{search(e.target.value);paginate(1)}}/>{[[category,filter,categories,t('Semua kategori','All categories')],[program,setProgram,[...new Set(published.map(d=>d.study_program).filter(Boolean))],t('Semua prodi','All programs')]].map(([v,set,options,label])=><select aria-label={label} key={label} value={v} onChange={e=>{set(e.target.value);paginate(1)}}><option value="">{label}</option>{options.map(x=><option key={x}>{x}</option>)}</select>)}</div>{filtered.slice((page-1)*10,page*10).map(d=><article key={d.id}><small>{d.category} / {d.year}</small><div><button className="link" onClick={()=>open(d)}>{d.title}</button><p>{d.authors.join(', ')} · {d.study_program}</p></div><button onClick={()=>bookmark(d)}>{pins.includes(d.id)?'★':'☆'} Pin</button></article>)}{!filtered.length&&<p>{t('Belum ada hasil.','No results.')}</p>}{filtered.length>10&&<nav><button disabled={page<=1} onClick={()=>paginate(page-1)}>←</button>{page}<button disabled={page*10>=filtered.length} onClick={()=>paginate(page+1)}>→</button></nav>}</section><aside><h2>{t('Statistik koleksi','Collection statistics')}</h2>{[...categories,...new Set(published.map(d=>d.study_program).filter(Boolean))].map(x=><span key={x}>{x} <b>{published.filter(d=>d.category===x||d.study_program===x).length}</b></span>)}</aside></>:null}
 {tab==='auth'&&<form onSubmit={auth}><h2>{register?t('Buat akun','Create account'):t('Masuk','Sign in')}</h2><label>Email<input type="email" name="email" required/></label><label>{t('Kata sandi','Password')}<input name="password" type="password" minLength="6" required/></label><button>{t('Lanjutkan','Continue')}</button> <button type="button" onClick={()=>signUp(!register)}>{register?t('Sudah punya akun','Use existing account'):t('Daftar','Register')}</button></form>}
 {tab==='upload'&&user&&<form onSubmit={save}><h2>{editing?t('Edit dokumen','Edit document'):t('Unggah karya','Submit a paper')}</h2><p>{t('Gunakan PDF maksimal 20 MB. Unggahan ditinjau admin sebelum terbit.','Use a PDF up to 20 MB. New submissions are reviewed before publication.')}</p>{[['title',t('Judul','Title')],['authors',t('Penulis, pisahkan dengan koma','Authors, comma separated')],['year',t('Tahun','Year')],['study_program',t('Program studi','Study program')],['keywords',t('Kata kunci','Keywords')]].map(([name,label])=><label key={name}>{label}<input name={name} defaultValue={editing?.[name]||''} type={name==='year'?'number':'text'} min={1900} max={2100} required/></label>)}<label>{t('Kategori','Category')}<select name="category" defaultValue={editing?.category}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label>{t('Abstrak','Abstract')}<textarea name="abstract" defaultValue={editing?.abstract} required/></label>{!editing&&<label>PDF<input type="file" name="file" accept="application/pdf" required/></label>}<button>{t('Simpan','Save')}</button></form>}
 {tab==='admin'&&admin&&!reader&&<section><h2>{t('Moderasi koleksi','Collection moderation')}</h2>{docs.map(d=><article key={d.id}><div><button className="link" onClick={()=>open(d)}>{d.title}</button><small>{d.status}</small></div><nav><button onClick={()=>moderate(d,'published')}>{t('Terbitkan','Publish')}</button><button onClick={()=>moderate(d,'archived')}>{t('Arsipkan','Archive')}</button><button onClick={()=>{visit('upload');edit(d)}}>Edit</button><button onClick={()=>remove(d)}>{t('Hapus','Delete')}</button></nav></article>)}<h2>{t('Daftar akun','Accounts')}</h2>{people.map(p=><p key={p.id}>{p.full_name||p.id} · {p.role}</p>)}</section>}
 <footer>RepoDigital · Fakultas Sains dan Teknologi</footer></main>
}


