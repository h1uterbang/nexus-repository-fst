import type {
  DocumentCategory,
  DocumentRatingSummary,
  DocumentReview,
  DocumentRow,
  DocumentStat,
  DocumentStatus,
  Profile,
  StudyProgram,
  UserRole,
} from '@/types';

export interface MockBookmarkItem {
  user_id: string;
  document_id: string;
  created_at: string;
}

export interface MockHistoryItem {
  id: string;
  user_id: string;
  document_id: string;
  accessed_at: string;
}

export interface MockSession {
  user: {
    id: string;
    email: string;
  };
  profile: Profile;
}

const MOCK_STORAGE_KEY = 'nexus.mock.state.v1';
const MOCK_SESSION_KEY = 'nexus.mock.session.v1';

export const MOCK_STUDY_PROGRAMS: StudyProgram[] = [
  { code: 'TI', name_id: 'Teknik Informatika', name_en: 'Informatics Engineering', sort_order: 1 },
  { code: 'SI', name_id: 'Sistem Informasi', name_en: 'Information Systems', sort_order: 2 },
  { code: 'MTK', name_id: 'Matematika', name_en: 'Mathematics', sort_order: 3 },
  { code: 'BIO', name_id: 'Biologi', name_en: 'Biology', sort_order: 4 },
  { code: 'FIS', name_id: 'Fisika', name_en: 'Physics', sort_order: 5 },
  { code: 'KIM', name_id: 'Kimia', name_en: 'Chemistry', sort_order: 6 },
  { code: 'TP', name_id: 'Teknik Pertambangan', name_en: 'Mining Engineering', sort_order: 7 },
];

const INITIAL_DOCUMENTS: DocumentRow[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: 'Analisis Sentimen Kebijakan Kampus Menggunakan IndoBERT dan SVM',
    abstract: 'Penelitian ini membandingkan performa model IndoBERT dan Support Vector Machine dalam mengklasifikasikan sentimen ulasan mahasiswa terhadap layanan akademik digital.',
    authors: ['Hafizh Pratama', 'Dr. Siti Aminah'],
    year: 2025,
    keywords: ['nlp', 'indobert', 'sentimen', 'svm'],
    category: 'Jurnal',
    study_program: 'TI',
    pdf_path: '11111111-1111-4111-8111-111111111101.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2025-02-15T08:00:00Z',
    updated_at: '2025-02-15T08:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: 'Rancang Bangun Sistem Informasi Manajemen Tugas Akhir Berbasis Next.js',
    abstract: 'Skripsi ini merancang arsitektur aplikasi web manajemen bimbingan dan pengajuan seminar tugas akhir dengan kontrol akses berbasis peran.',
    authors: ['Ridwan Maulana'],
    year: 2024,
    keywords: ['sistem informasi', 'nextjs', 'tugas akhir'],
    category: 'Skripsi',
    study_program: 'SI',
    pdf_path: '11111111-1111-4111-8111-111111111102.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-11-20T09:30:00Z',
    updated_at: '2024-11-20T09:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: 'Pemodelan Matematis Penyebaran Penyakit Menular dengan Vaksinasi Bertahap',
    abstract: 'Kajian model kompartemen SIR dengan parameter efektivitas vaksinasi dan analisis kestabilan titik ekuilibrium endemik.',
    authors: ['Raldeno Wijaya', 'Prof. Ahmad Fauzi'],
    year: 2024,
    keywords: ['matematika terapan', 'sir', 'epidemiologi'],
    category: 'Penelitian',
    study_program: 'MTK',
    pdf_path: '11111111-1111-4111-8111-111111111103.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-10-05T07:15:00Z',
    updated_at: '2024-10-05T07:15:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    title: 'Keanekaragaman Mikroalga Perairan Tawar di Kawasan Ciputat',
    abstract: 'Inventarisasi spesies mikroalga dan korelasinya terhadap parameter kualitas air seperti pH, DO, dan kekeruhan.',
    authors: ['Nadia Kusuma'],
    year: 2023,
    keywords: ['mikroalga', 'ekologi', 'kualitas air'],
    category: 'Artikel',
    study_program: 'BIO',
    pdf_path: '11111111-1111-4111-8111-111111111104.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2023-08-12T10:00:00Z',
    updated_at: '2023-08-12T10:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    title: 'Karakterisasi Sifat Optik Lapisan Tipis ZnO Menggunakan Spektrofotometer UV-Vis',
    abstract: 'Laporan praktikum dan karakterisasi celah pita energi lapisan tipis semikonduktor ZnO hasil deposisi sol-gel.',
    authors: ['Budi Santoso', 'Rina Hartati'],
    year: 2023,
    keywords: ['zno', 'optik', 'lapisan tipis', 'fisika material'],
    category: 'Laporan',
    study_program: 'FIS',
    pdf_path: '11111111-1111-4111-8111-111111111105.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2023-06-01T11:20:00Z',
    updated_at: '2023-06-01T11:20:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    title: 'Sintesis Adsorben Karbon Aktif dari Limbah Kulit Singkong untuk Penyerapan Ion Pb(II)',
    abstract: 'Evaluasi kapasitas adsorpsi karbon aktif teraktivasi H3PO4 terhadap logam berat timbal dengan variasi waktu kontak dan pH.',
    authors: ['Dewi Lestari'],
    year: 2024,
    keywords: ['adsorpsi', 'karbon aktif', 'kimia lingkungan'],
    category: 'Jurnal',
    study_program: 'KIM',
    pdf_path: '11111111-1111-4111-8111-111111111106.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-04-18T14:10:00Z',
    updated_at: '2024-04-18T14:10:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    title: 'Optimasi Query Pencarian Teks Penuh PostgreSQL pada Repositori Akademik',
    abstract: 'Studi kasus penggunaan tsvector dan indeks GIN untuk mempercepat pencarian judul, penulis, dan kata kunci pada ribuan dokumen.',
    authors: ['Hafizh Pratama'],
    year: 2025,
    keywords: ['postgresql', 'tsvector', 'gin', 'pencarian'],
    category: 'Artikel',
    study_program: 'TI',
    pdf_path: '11111111-1111-4111-8111-111111111107.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2025-01-22T08:45:00Z',
    updated_at: '2025-01-22T08:45:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    title: 'Audit Keamanan Row Level Security pada Aplikasi Berbasis Supabase',
    abstract: 'Draf kajian penerapan kebijakan akses berbasis peran di lapisan database untuk mencegah eskalasi hak akses.',
    authors: ['Ridwan Maulana', 'Hafizh Pratama'],
    year: 2025,
    keywords: ['rls', 'supabase', 'keamanan'],
    category: 'Penelitian',
    study_program: 'SI',
    pdf_path: '11111111-1111-4111-8111-111111111108.pdf',
    status: 'draft',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2025-02-20T10:00:00Z',
    updated_at: '2025-02-20T10:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    title: 'Deteksi Anomali Lalu Lintas Jaringan Kampus Menggunakan Isolation Forest',
    abstract: 'Implementasi algoritma unsupervised learning untuk mendeteksi pola trafik mencurigakan pada log firewall fakultas.',
    authors: ['Fajar Nugroho'],
    year: 2022,
    keywords: ['keamanan jaringan', 'machine learning', 'anomali'],
    category: 'Skripsi',
    study_program: 'TI',
    pdf_path: '11111111-1111-4111-8111-111111111109.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2022-09-14T13:00:00Z',
    updated_at: '2022-09-14T13:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    title: 'Evaluasi Usability Portal Akademik FST Menggunakan System Usability Scale',
    abstract: 'Pengukuran tingkat kegunaan antarmuka portal akademik mahasiswa di lingkungan Fakultas Sains dan Teknologi.',
    authors: ['Salsa Putri'],
    year: 2023,
    keywords: ['usability', 'sus', 'ui ux'],
    category: 'Laporan',
    study_program: 'SI',
    pdf_path: '11111111-1111-4111-8111-111111111110.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2023-12-03T15:00:00Z',
    updated_at: '2023-12-03T15:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Aplikasi Metode Runge-Kutta Orde Empat pada Simulasi Gerak Bandul Teredam',
    abstract: 'Penyelesaian numerik persamaan diferensial orde dua non-linear untuk gerak harmonik teredam.',
    authors: ['Raldeno Wijaya'],
    year: 2022,
    keywords: ['metode numerik', 'runge-kutta', 'simulasi'],
    category: 'Jurnal',
    study_program: 'MTK',
    pdf_path: '11111111-1111-4111-8111-111111111111.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2022-05-11T09:00:00Z',
    updated_at: '2022-05-11T09:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111112',
    title: 'Uji Aktivitas Antibakteri Ekstrak Daun Sirih Hijau Terhadap Escherichia coli',
    abstract: 'Pengujian zona hambat ekstrak etanol daun sirih hijau pada beberapa konsentrasi terhadap bakteri uji.',
    authors: ['Aulia Rahma'],
    year: 2024,
    keywords: ['antibakteri', 'mikrobiologi', 'ekstrak'],
    category: 'Skripsi',
    study_program: 'BIO',
    pdf_path: '11111111-1111-4111-8111-111111111112.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-07-19T11:10:00Z',
    updated_at: '2024-07-19T11:10:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111113',
    title: 'Rancang Bangun Sensor Kelembapan Tanah Berbasis Mikrokontroler ESP32',
    abstract: 'Prototipe sistem pemantauan kelembapan tanah otomatis untuk laboratorium botani FST.',
    authors: ['Dimas Aditya'],
    year: 2024,
    keywords: ['iot', 'esp32', 'sensor'],
    category: 'Penelitian',
    study_program: 'FIS',
    pdf_path: '11111111-1111-4111-8111-111111111113.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-03-08T10:30:00Z',
    updated_at: '2024-03-08T10:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111114',
    title: 'Validasi Metode Spektrofotometri untuk Penetapan Kadar Kafein pada Kopi Lokal',
    abstract: 'Penentuan linearitas, batas deteksi, batas kuantitasi, dan presisi pengukuran kafein.',
    authors: ['Tari Wulandari'],
    year: 2021,
    keywords: ['kafein', 'spektrofotometri', 'kimia analitik'],
    category: 'Artikel',
    study_program: 'KIM',
    pdf_path: '11111111-1111-4111-8111-111111111114.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2021-11-28T08:00:00Z',
    updated_at: '2021-11-28T08:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111115',
    title: 'Analisis Kestabilan Lereng Tambang Terbuka Batubara Menggunakan Metode Kesetimbangan Batas',
    abstract: 'Evaluasi faktor keamanan lereng highwall dan lowwall pada tambang terbuka menggunakan metode Bishop dan Janbu dengan variasi muka air tanah.',
    authors: ['Bagas Ramadhan', 'Dr. Hendra Wijaya'],
    year: 2025,
    keywords: ['geoteknik tambang', 'kestabilan lereng', 'kesetimbangan batas'],
    category: 'Skripsi',
    study_program: 'TP',
    pdf_path: '11111111-1111-4111-8111-111111111115.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2025-02-22T09:15:00Z',
    updated_at: '2025-02-22T09:15:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111116',
    title: 'Karakterisasi Air Asam Tambang dan Efektivitas Lahan Basah Buatan dalam Netralisasi pH',
    abstract: 'Penelitian ini mengkaji laju penurunan konsentrasi logam berat Fe dan Mn serta peningkatan pH air asam tambang menggunakan media batu kapur dan tanaman Typha angustifolia.',
    authors: ['Naufal Hakim'],
    year: 2024,
    keywords: ['air asam tambang', 'reklamasi', 'lahan basah buatan'],
    category: 'Penelitian',
    study_program: 'TP',
    pdf_path: '11111111-1111-4111-8111-111111111116.pdf',
    status: 'published',
    uploaded_by: '00000000-0000-4000-8000-000000000001',
    search_vector: null,
    created_at: '2024-09-10T10:45:00Z',
    updated_at: '2024-09-10T10:45:00Z',
  },
];

const INITIAL_REVIEWS: DocumentReview[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    document_id: '11111111-1111-4111-8111-111111111101',
    user_id: '00000000-0000-4000-8000-000000000002',
    rating: 5,
    comment: 'Metodologi evaluasinya jelas dan sangat membantu sebagai referensi skripsi NLP.',
    created_at: '2025-02-18T10:00:00Z',
    updated_at: '2025-02-18T10:00:00Z',
    reviewer_name: 'Ridwan (Mahasiswa)',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    document_id: '11111111-1111-4111-8111-111111111101',
    user_id: '00000000-0000-4000-8000-000000000003',
    rating: 4,
    comment: 'Pembahasan perbandingan IndoBERT dan SVM ringkas dan mudah diikuti.',
    created_at: '2025-02-19T14:20:00Z',
    updated_at: '2025-02-19T14:20:00Z',
    reviewer_name: 'Raldeno',
  },
];

const INITIAL_PROFILES: Profile[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    full_name: 'Hafizh (Admin FST)',
    role: 'admin',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    full_name: 'Ridwan Maulana',
    role: 'user',
    created_at: '2025-01-05T00:00:00Z',
    updated_at: '2025-01-05T00:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    full_name: 'Raldeno Wijaya',
    role: 'user',
    created_at: '2025-01-10T00:00:00Z',
    updated_at: '2025-01-10T00:00:00Z',
  },
];

interface MockState {
  documents: DocumentRow[];
  reviews: DocumentReview[];
  bookmarks: MockBookmarkItem[];
  history: MockHistoryItem[];
  profiles: Profile[];
}

function defaultState(): MockState {
  return {
    documents: INITIAL_DOCUMENTS,
    reviews: INITIAL_REVIEWS,
    bookmarks: [
      {
        user_id: '00000000-0000-4000-8000-000000000002',
        document_id: '11111111-1111-4111-8111-111111111101',
        created_at: '2025-02-18T10:05:00Z',
      },
    ],
    history: [
      {
        id: '33333333-3333-4333-8333-333333333301',
        user_id: '00000000-0000-4000-8000-000000000002',
        document_id: '11111111-1111-4111-8111-111111111101',
        accessed_at: '2025-02-20T09:00:00Z',
      },
    ],
    profiles: INITIAL_PROFILES,
  };
}

let memoryState: MockState | null = null;

function readState(): MockState {
  if (memoryState) {
    return memoryState;
  }
  if (typeof window === 'undefined') {
    memoryState = defaultState();
    return memoryState;
  }
  try {
    const raw = window.localStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) {
      const init = defaultState();
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(init));
      memoryState = init;
      return init;
    }
    const parsed = JSON.parse(raw) as MockState;
    memoryState = parsed;
    return parsed;
  } catch {
    const fallback = defaultState();
    memoryState = fallback;
    return fallback;
  }
}

const stateListeners = new Set<() => void>();
const MOCK_STATE_EVENT = 'nexus:mock-state-changed';

export function subscribeMockState(cb: () => void): () => void {
  stateListeners.add(cb);
  if (typeof window === 'undefined') {
    return () => {
      stateListeners.delete(cb);
    };
  }
  const handleStorage = (e: StorageEvent) => {
    if (e.key === MOCK_STORAGE_KEY) {
      memoryState = null;
      cb();
    }
  };
  const handleCustom = () => cb();
  window.addEventListener('storage', handleStorage);
  window.addEventListener(MOCK_STATE_EVENT, handleCustom);
  return () => {
    stateListeners.delete(cb);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(MOCK_STATE_EVENT, handleCustom);
  };
}

function notifyStateListeners(): void {
  stateListeners.forEach((cb) => cb());
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MOCK_STATE_EVENT));
  }
}

function writeState(next: MockState): void {
  memoryState = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan jika quota storage penuh
    }
  }
  notifyStateListeners();
}

const authListeners = new Set<() => void>();

export function subscribeMockAuth(cb: () => void): () => void {
  authListeners.add(cb);
  return () => authListeners.delete(cb);
}

function notifyAuthListeners(): void {
  authListeners.forEach((cb) => cb());
}

export function getMockSession(): MockSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MOCK_SESSION_KEY);
    return raw ? (JSON.parse(raw) as MockSession) : null;
  } catch {
    return null;
  }
}

export function setMockSession(session: MockSession | null): void {
  if (typeof window !== 'undefined') {
    if (session) {
      window.localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(MOCK_SESSION_KEY);
    }
  }
  notifyAuthListeners();
}

export function createSamplePdfDataUrl(title: string): string {
  const safeTitle = title.replace(/[()\\]/g, '').slice(0, 60) || 'Repositori FST';
  const streamText = `BT /F1 16 Tf 50 740 Td (Repositori FST - Pratinjau PDF) Tj 0 -28 Td /F1 12 Tf (${safeTitle}) Tj ET`;
  const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${streamText.length} >> stream
${streamText}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000400 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
470
%%EOF`;
  return `data:application/pdf;charset=utf-8,${encodeURIComponent(pdf)}`;
}

export const mockStore = {
  getStudyPrograms(): StudyProgram[] {
    return [...MOCK_STUDY_PROGRAMS].sort((a, b) => a.sort_order - b.sort_order);
  },

  getDocuments(): DocumentRow[] {
    return readState().documents;
  },

  getDocumentById(id: string): DocumentRow | null {
    return readState().documents.find((d) => d.id === id) ?? null;
  },

  createDocument(input: {
    id: string;
    title: string;
    abstract: string | null;
    authors: string[];
    year: number | null;
    keywords: string[];
    category: DocumentCategory;
    study_program: string | null;
    pdf_path: string;
    status: DocumentStatus;
    uploaded_by: string;
  }): DocumentRow {
    const state = readState();
    const now = new Date().toISOString();
    const doc: DocumentRow = {
      ...input,
      search_vector: null,
      created_at: now,
      updated_at: now,
    };
    writeState({ ...state, documents: [doc, ...state.documents] });
    return doc;
  },

  updateDocument(id: string, patch: Partial<DocumentRow>): DocumentRow | null {
    const state = readState();
    let updated: DocumentRow | null = null;
    const documents = state.documents.map((doc) => {
      if (doc.id !== id) return doc;
      updated = { ...doc, ...patch, updated_at: new Date().toISOString() };
      return updated;
    });
    if (updated) {
      writeState({ ...state, documents });
    }
    return updated;
  },

  deleteDocument(id: string): void {
    const state = readState();
    writeState({
      ...state,
      documents: state.documents.filter((d) => d.id !== id),
      bookmarks: state.bookmarks.filter((b) => b.document_id !== id),
      reviews: state.reviews.filter((r) => r.document_id !== id),
      history: state.history.filter((h) => h.document_id !== id),
    });
  },

  getStats(): DocumentStat[] {
    const published = readState().documents.filter((d) => d.status === 'published');
    const counts = new Map<string, DocumentStat>();
    for (const doc of published) {
      const key = `${doc.category}::${doc.study_program ?? ''}`;
      const existing = counts.get(key);
      if (existing) {
        existing.total += 1;
      } else {
        counts.set(key, {
          category: doc.category,
          study_program: doc.study_program,
          total: 1,
        });
      }
    }
    return Array.from(counts.values());
  },

  isBookmarked(userId: string, docId: string): boolean {
    return readState().bookmarks.some((b) => b.user_id === userId && b.document_id === docId);
  },

  toggleBookmark(userId: string, docId: string): boolean {
    const state = readState();
    const exists = state.bookmarks.some((b) => b.user_id === userId && b.document_id === docId);
    if (exists) {
      writeState({
        ...state,
        bookmarks: state.bookmarks.filter(
          (b) => !(b.user_id === userId && b.document_id === docId)
        ),
      });
      return false;
    }
    writeState({
      ...state,
      bookmarks: [
        { user_id: userId, document_id: docId, created_at: new Date().toISOString() },
        ...state.bookmarks,
      ],
    });
    return true;
  },

  listBookmarks(userId: string): Array<{ created_at: string; document: DocumentRow }> {
    const state = readState();
    return state.bookmarks
      .filter((b) => b.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((b) => {
        const doc = state.documents.find(
          (d) => d.id === b.document_id && d.status === 'published'
        );
        return doc ? { created_at: b.created_at, document: doc } : null;
      })
      .filter((item): item is { created_at: string; document: DocumentRow } => item !== null);
  },

  listReviews(docId: string): DocumentReview[] {
    return readState()
      .reviews.filter((r) => r.document_id === docId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getRatingSummary(docId: string): DocumentRatingSummary | null {
    const list = readState().reviews.filter((r) => r.document_id === docId);
    if (list.length === 0) return null;
    const sum = list.reduce((acc, r) => acc + r.rating, 0);
    return {
      document_id: docId,
      avg_rating: Number((sum / list.length).toFixed(1)),
      review_count: list.length,
    };
  },

  saveReview(
    docId: string,
    userId: string,
    reviewerName: string,
    rating: number,
    comment: string
  ): DocumentReview {
    const state = readState();
    const now = new Date().toISOString();
    const existing = state.reviews.find(
      (r) => r.document_id === docId && r.user_id === userId
    );
    if (existing) {
      const updated: DocumentReview = {
        ...existing,
        rating,
        comment: comment.trim() || null,
        updated_at: now,
        reviewer_name: reviewerName || existing.reviewer_name,
      };
      writeState({
        ...state,
        reviews: state.reviews.map((r) => (r.id === existing.id ? updated : r)),
      });
      return updated;
    }
    const created: DocumentReview = {
      id: crypto.randomUUID(),
      document_id: docId,
      user_id: userId,
      rating,
      comment: comment.trim() || null,
      created_at: now,
      updated_at: now,
      reviewer_name: reviewerName || 'Pengguna',
    };
    writeState({ ...state, reviews: [created, ...state.reviews] });
    return created;
  },

  deleteReview(reviewId: string): void {
    const state = readState();
    writeState({
      ...state,
      reviews: state.reviews.filter((r) => r.id !== reviewId),
    });
  },

  recordAccess(userId: string, docId: string): void {
    const state = readState();
    const now = new Date().toISOString();
    const existing = state.history.find(
      (h) => h.user_id === userId && h.document_id === docId
    );
    if (existing) {
      writeState({
        ...state,
        history: state.history.map((h) =>
          h.id === existing.id ? { ...h, accessed_at: now } : h
        ),
      });
    } else {
      writeState({
        ...state,
        history: [
          { id: crypto.randomUUID(), user_id: userId, document_id: docId, accessed_at: now },
          ...state.history,
        ],
      });
    }
  },

  listHistory(userId: string): Array<{ accessed_at: string; document: DocumentRow }> {
    const state = readState();
    return state.history
      .filter((h) => h.user_id === userId)
      .sort((a, b) => b.accessed_at.localeCompare(a.accessed_at))
      .map((h) => {
        const doc = state.documents.find(
          (d) => d.id === h.document_id && d.status === 'published'
        );
        return doc ? { accessed_at: h.accessed_at, document: doc } : null;
      })
      .filter((item): item is { accessed_at: string; document: DocumentRow } => item !== null);
  },

  clearHistory(userId: string): void {
    const state = readState();
    writeState({
      ...state,
      history: state.history.filter((h) => h.user_id !== userId),
    });
  },

  listProfiles(): Profile[] {
    return readState().profiles;
  },

  updateProfileRole(userId: string, role: UserRole): void {
    const state = readState();
    const profiles = state.profiles.map((p) =>
      p.id === userId ? { ...p, role, updated_at: new Date().toISOString() } : p
    );
    writeState({ ...state, profiles });

    const currentSession = getMockSession();
    if (currentSession && currentSession.profile.id === userId) {
      setMockSession({
        ...currentSession,
        profile: { ...currentSession.profile, role },
      });
    }
  },
};
