import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.resolve(__dirname, '../src/lib/i18n/locales');
const srcDir = path.resolve(__dirname, '../src');

function loadLocale(filename) {
  const filePath = path.join(localesDir, filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      return flattenKeys(value, nextKey);
    }
    return [nextKey];
  });
}

function collectSourceFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectSourceFiles(fullPath);
    return fullPath.endsWith('.ts') || fullPath.endsWith('.tsx') ? [fullPath] : [];
  });
}

const idKeys = new Set(flattenKeys(loadLocale('id.json')));
const enKeys = new Set(flattenKeys(loadLocale('en.json')));

const missingInEn = [...idKeys].filter((k) => !enKeys.has(k));
const missingInId = [...enKeys].filter((k) => !idKeys.has(k));

const missingUsedKeys = [];
for (const file of collectSourceFiles(srcDir)) {
  const content = fs.readFileSync(file, 'utf8');
  const matches = content.matchAll(/(?:^|[^a-zA-Z0-9_])t\(\s*['"]([a-zA-Z0-9_.]+)['"]/g);
  for (const match of matches) {
    const key = match[1];
    if (!idKeys.has(key) || !enKeys.has(key)) {
      missingUsedKeys.push({
        file: path.relative(srcDir, file),
        key,
        inId: idKeys.has(key),
        inEn: enKeys.has(key),
      });
    }
  }
}

if (missingInEn.length > 0 || missingInId.length > 0 || missingUsedKeys.length > 0) {
  console.error('Pemeriksaan i18n gagal:');
  if (missingInEn.length > 0) console.error('  Hilang di en.json:', missingInEn);
  if (missingInId.length > 0) console.error('  Hilang di id.json:', missingInId);
  if (missingUsedKeys.length > 0) console.error('  Kunci dipakai di src/ tapi belum ada di locale:', missingUsedKeys);
  process.exit(1);
}

console.log(`OK: ${idKeys.size} kunci terjemahan sinkron dan seluruh t() di src/ valid.`);
