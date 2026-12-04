import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stylesDir = path.resolve(__dirname, '../src/styles');

function collectCssFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectCssFiles(fullPath);
    return entry.name.endsWith('.css') ? [fullPath] : [];
  });
}

const cssFiles = collectCssFiles(stylesDir);
const defined = new Set();
const used = new Set();

for (const file of cssFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const defMatches = content.matchAll(/(?:^|[;\s{])(--[a-z0-9-]+)\s*:/gm);
  for (const match of defMatches) {
    defined.add(match[1]);
  }
  const useMatches = content.matchAll(/var\(\s*(--[a-z0-9-]+)/g);
  for (const match of useMatches) {
    used.add(match[1]);
  }
}

const undefinedVars = [...used].filter((name) => !defined.has(name)).sort();

if (undefinedVars.length > 0) {
  console.error('Ditemukan variabel CSS yang dipanggil tetapi tidak terdefinisi:');
  for (const v of undefinedVars) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log(`OK: ${used.size} variabel CSS terverifikasi (${defined.size} terdefinisi).`);
