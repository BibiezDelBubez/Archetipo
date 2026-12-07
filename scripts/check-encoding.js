import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT_DIR = process.cwd();
const TEXT_EXTENSIONS = new Set([
  '.js',
  '.ts',
  '.json',
  '.yaml',
  '.yml',
  '.md',
  '.html',
  '.css',
  '.svg',
  '.webmanifest'
]);

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'coverage',
  'playwright-report',
  'test-results',
  '_privato'
]);

// File che definiscono la regola e contengono gli esempi espliciti di caratteri errati
const CORRUPTED_PATTERN_EXEMPT_FILES = new Set([
  'AGENTS.md',
  'PROMPT-INIZIALE.md'
]);

// Usiamo codici Unicode per evitare che lo script stesso contenga i caratteri ricercati
const CORRUPTED_PATTERNS = [
  { pattern: /\u00C3/, name: 'Carattere corrotto (0x00C3)' },
  { pattern: /\u00C2/, name: 'Carattere corrotto (0x00C2)' },
  { pattern: /\u00E2\u20AC/, name: 'Sequenza corrotta (0x00E2 0x20AC)' },
  { pattern: /\uFEFF/, name: 'Byte Order Mark (BOM) UTF-8' },
  { pattern: /\uFFFD/, name: 'Carattere di sostituzione Unicode' }
];

function getFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getFiles(fullPath));
    } else if (entry.isFile()) {
      const ext = entry.name.includes('.') ? entry.name.slice(entry.name.lastIndexOf('.')).toLowerCase() : '';
      if (TEXT_EXTENSIONS.has(ext) || entry.name.startsWith('.')) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

function checkFile(filePath) {
  const errors = [];
  const buffer = readFileSync(filePath);
  const relPath = relative(ROOT_DIR, filePath).replace(/\\/g, '/');

  // 1. Controllo BOM su tutti i file
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    errors.push({ line: 1, message: 'Presenza di BOM (Byte Order Mark) UTF-8' });
  }

  const content = buffer.toString('utf-8');

  // 2. Controllo CRLF su tutti i file
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.endsWith('\r')) {
      errors.push({ line: i + 1, message: 'Fine riga CRLF rilevata (richiesto LF)' });
    }
  }

  // 3. Controllo NFC (Unicode Normalization Form C)
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].replace(/\r$/, '');
    if (rawLine !== rawLine.normalize('NFC')) {
      errors.push({ line: i + 1, message: 'Testo non normalizzato in Unicode NFC' });
    }
  }

  // 4. Controllo caratteri corrotti (tranne i file di specifiche che documentano i simboli della regola)
  if (!CORRUPTED_PATTERN_EXEMPT_FILES.has(relPath)) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const { pattern, name } of CORRUPTED_PATTERNS) {
        if (pattern.test(line)) {
          errors.push({ line: i + 1, message: `Rilevato segno tipico di codifica errata: ${name}` });
        }
      }
    }
  }

  return errors;
}

const allFiles = getFiles(ROOT_DIR);
let totalErrors = 0;

for (const file of allFiles) {
  const relPath = relative(ROOT_DIR, file).replace(/\\/g, '/');
  const fileErrors = checkFile(file);
  if (fileErrors.length > 0) {
    for (const err of fileErrors) {
      console.error(`ERRORE CODIFICA in ${relPath}:${err.line} - ${err.message}`);
      totalErrors++;
    }
  }
}

if (totalErrors > 0) {
  console.error(`\nControllo codifica FALLITO: ${totalErrors} errore/i trovato/i.`);
  process.exit(1);
} else {
  console.log(`Controllo codifica superato: ${allFiles.length} file verificati, 0 errori.`);
}
