export const MAX_TITLE_LENGTH = 200;
export const MAX_ABSTRACT_LENGTH = 2000;
export const MAX_AUTHOR_LENGTH = 120;
export const MAX_AUTHORS_COUNT = 20;
export const MAX_KEYWORD_LENGTH = 60;
export const MAX_KEYWORDS_COUNT = 12;
export const MAX_REJECTION_REASON_LENGTH = 500;
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SCRIPT_TAG_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const HTML_TAG_RE = /<[^>]*>/g;
const UNSAFE_URI_SCHEME_RE = /(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi;
const SAFE_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(CONTROL_CHARS_RE, '')
    .replace(SCRIPT_TAG_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(UNSAFE_URI_SCHEME_RE, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeAuthors(authors: string[]): string[] {
  return authors
    .map((a) => sanitizeText(a, MAX_AUTHOR_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_AUTHORS_COUNT);
}

export function sanitizeKeywords(keywords: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of keywords) {
    const clean = sanitizeText(raw, MAX_KEYWORD_LENGTH);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= MAX_KEYWORDS_COUNT) break;
  }
  return result;
}

export function isValidPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

export function sanitizePdfFilename(rawFilename: string, fallback = 'document.pdf'): string {
  const cleaned = rawFilename
    .replace(/\0/g, '')
    .replace(CONTROL_CHARS_RE, '')
    .split(/[/\\]/)
    .pop() ?? '';

  const base = cleaned
    .replace(/\.pdf$/i, '')
    .replace(/\.{2,}/g, '.')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 116);

  return base ? `${base}.pdf` : fallback;
}

export function buildSubmissionPdfPath(userId: string, docId: string): string {
  const safeUser = SAFE_UUID_RE.test(userId)
    ? userId.toLowerCase()
    : userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'user';
  const safeDoc = SAFE_UUID_RE.test(docId)
    ? docId.toLowerCase()
    : crypto.randomUUID();
  return `submissions/${safeUser}/${safeDoc}.pdf`;
}
