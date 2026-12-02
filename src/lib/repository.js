import {createClient} from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const db=url && key ? createClient(url,key) : null;
export const categories=['Jurnal','Skripsi','Penelitian','Artikel','Laporan'];
const titles=['Pemetaan tutupan vegetasi dengan citra multispektral','Keanekaragaman mikroalga pada perairan tawar','Model prediksi curah hujan musiman','Analisis kualitas air sungai perkotaan','Optimasi konsumsi energi pada bangunan kampus','Identifikasi pola sebaran tumbuhan pesisir','Evaluasi aksesibilitas antarmuka perpustakaan digital','Karakterisasi lapisan tipis semikonduktor','Pengukuran kelembapan tanah berbasis sensor','Simulasi pertumbuhan populasi dalam ekosistem'];
export const samples=titles.map((title,i)=>({id:String(i+1),title,category:'Jurnal',study_program:['Informatika','Biologi','Fisika'][i%3],authors:['Tim Demo FST'],year:2025+i%2,keywords:title.split(' '),abstract:'Dokumen simulasi untuk memperagakan alur katalog dan pembaca PDF RepoDigital.',pdf_path:'/sample.pdf',status:'published'}));
