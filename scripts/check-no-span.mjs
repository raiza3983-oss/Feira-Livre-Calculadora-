import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve(process.cwd(), 'src');

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(tsx|jsx|ts|js)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const hits = [];

for (const file of walk(SRC_DIR)) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);
  const matches = [];
  lines.forEach((line, idx) => {
    if (/<\/?span\b/i.test(line)) {
      matches.push(idx + 1);
    }
  });
  if (matches.length > 0) {
    hits.push({ rel, lines: matches });
  }
}

if (hits.length > 0) {
  console.error('ALERTA CRÍTICO: Nunca use <span>! Tags <span> proibidas encontradas em:');
  for (const hit of hits) {
    console.error(` - ${hit.rel}: linhas ${hit.lines.join(', ')}`);
  }
  process.exit(1);
}
