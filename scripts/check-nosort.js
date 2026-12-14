import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SRC_DIR = path.resolve(__dirname, '../src');

const TARGET_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.vue']);

function collectFiles(dir, result = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, result);
    } else if (TARGET_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      result.push(fullPath);
    }
  }
  return result;
}

const files = collectFiles(SRC_DIR);
const violations = [];

for (const filePath of files) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const rawLine = lines[lineIdx];
    const trimmed = rawLine.trim();

    // Lewati baris komentar
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
      continue;
    }

    // Hapus pemanggilan sah kontrak Strategy Pattern: strategy.sort(
    const sanitized = rawLine.replace(/\bstrategy\.sort\s*\(/g, 'strategy.__allowedStrategySort(');

    if (/\.sort\s*\(/.test(sanitized)) {
      violations.push({
        file: path.relative(path.resolve(__dirname, '..'), filePath),
        line: lineIdx + 1,
        pattern: '.sort(',
        snippet: trimmed
      });
    }

    if (/\btoSorted\s*\(/.test(sanitized)) {
      violations.push({
        file: path.relative(path.resolve(__dirname, '..'), filePath),
        line: lineIdx + 1,
        pattern: 'toSorted(',
        snippet: trimmed
      });
    }
  }
}

if (violations.length > 0) {
  console.error('GAGAL: Ditemukan penggunaan fungsi sort bawaan yang dilarang di src/:');
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} [${v.pattern}] -> ${v.snippet}`);
  }
  process.exit(1);
} else {
  console.log(`OK: Memindai ${files.length} file di src/ — tidak ditemukan Array.sort( atau toSorted(.`);
  process.exit(0);
}
