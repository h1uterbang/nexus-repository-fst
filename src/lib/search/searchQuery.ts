import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';

const CATEGORY_SYNONYMS: Record<DocumentCategory, readonly string[]> = {
  Jurnal: ['jurnal', 'journal', 'journals', 'ilmiah'],
  Skripsi: ['skripsi', 'thesis', 'theses', 'tugas akhir', 'ta'],
  Penelitian: ['penelitian', 'research', 'riset'],
  Artikel: ['artikel', 'article', 'articles', 'esai', 'essay'],
  Laporan: ['laporan', 'report', 'reports', 'praktikum', 'pkl', 'kkl'],
};

const PROGRAM_SYNONYMS: Record<string, readonly string[]> = {
  TI: [
    'ti',
    'teknik informatika',
    'informatika',
    'informatics',
    'informatics engineering',
  ],
  SI: [
    'si',
    'sistem informasi',
    'information systems',
    'information system',
  ],
  MTK: ['mtk', 'mat', 'matematika', 'mathematics', 'math'],
  MAT: ['mtk', 'mat', 'matematika', 'mathematics', 'math'],
  BIO: ['bio', 'biologi', 'biology'],
  FIS: ['fis', 'fisika', 'physics'],
  KIM: ['kim', 'kimia', 'chemistry'],
  TP: [
    'tp',
    'teknik pertambangan',
    'pertambangan',
    'mining',
    'mining engineering',
  ],
  AGB: ['agb', 'agr', 'agribisnis', 'agribusiness'],
  AGR: ['agb', 'agr', 'agribisnis', 'agribusiness'],
};

export function tokenizeSearchQuery(query: string): string[] {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return [];
  return Array.from(new Set(cleaned.split(/\s+/).filter(Boolean))).slice(0, 8);
}

export function getMatchingCategories(queryOrToken: string): DocumentCategory[] {
  const needle = queryOrToken.trim().toLowerCase();
  if (!needle) return [];
  const matches: DocumentCategory[] = [];
  for (const [category, synonyms] of Object.entries(CATEGORY_SYNONYMS) as Array<
    [DocumentCategory, readonly string[]]
  >) {
    const hit = synonyms.some(
      (syn) =>
        syn === needle ||
        (needle.length >= 3 && syn.startsWith(needle)) ||
        (syn.length >= 3 && needle.includes(syn))
    );
    if (hit) matches.push(category);
  }
  return matches;
}

export function getMatchingProgramCodes(
  queryOrToken: string,
  programs: readonly StudyProgram[] = []
): string[] {
  const needle = queryOrToken.trim().toLowerCase();
  if (!needle) return [];
  const matched = new Set<string>();

  for (const [code, synonyms] of Object.entries(PROGRAM_SYNONYMS)) {
    const hit = synonyms.some(
      (syn) =>
        syn === needle ||
        (needle.length >= 3 && (syn.startsWith(needle) || syn.includes(needle))) ||
        (syn.length >= 3 && needle.includes(syn))
    );
    if (hit) matched.add(code);
  }

  for (const p of programs) {
    const codeLower = p.code.toLowerCase();
    const idLower = p.name_id.toLowerCase();
    const enLower = p.name_en.toLowerCase();
    if (
      codeLower === needle ||
      (needle.length >= 2 &&
        (idLower.includes(needle) || enLower.includes(needle)))
    ) {
      matched.add(p.code);
    }
  }

  return Array.from(matched);
}

export function matchesDocumentTokens(
  doc: DocumentRow,
  query: string,
  programs: readonly StudyProgram[] = []
): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return true;

  const baseFields = [
    doc.title,
    doc.abstract ?? '',
    doc.category,
    doc.study_program ?? '',
    doc.year ? String(doc.year) : '',
    ...doc.authors,
    ...doc.keywords,
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((token) => {
    if (baseFields.includes(token)) return true;
    const catMatches = getMatchingCategories(token);
    if (catMatches.includes(doc.category)) return true;
    if (doc.study_program) {
      const progMatches = getMatchingProgramCodes(token, programs);
      if (progMatches.includes(doc.study_program)) return true;
    }
    return false;
  });
}
