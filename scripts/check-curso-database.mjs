import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve(process.cwd(), 'src');
const EXCLUDED_FILES = new Set(['src/main.tsx']);
const IMPORT_REGEX = /import[\s\S]*?from\s+['"][^'"]*cursoDatabase(?:\.js)?['"]/m;

function walkTsx(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTsx(full));
    } else if (/\.tsx$/.test(entry.name)) {
      const rel = path.relative(process.cwd(), full).replace(/\\/g, '/');
      if (!EXCLUDED_FILES.has(rel)) {
        files.push({ full, rel });
      }
    }
  }
  return files;
}

const tsxFiles = walkTsx(SRC_DIR);
const missing = [];

for (const file of tsxFiles) {
  const content = fs.readFileSync(file.full, 'utf8');
  if (!IMPORT_REGEX.test(content)) {
    missing.push(file.rel);
  }
}

const total = tsxFiles.length;
const covered = total - missing.length;
const percent = total > 0 ? Math.round((covered / total) * 100) : 100;

if (missing.length > 0) {
  console.warn('');
  console.warn(`⚠️  ALERTA DO CÓDIGO DO CURSO: Cobertura atual em ${percent}% (${covered}/${total} telas/componentes).`);
  console.warn('   Para manter 100% de uso do código do curso nas próximas atualizações, importe "cursoDatabase" em:');
  for (const rel of missing) {
    console.warn(`   - ${rel}`);
  }
  console.warn('');
} else {
  console.log(`✅ [CÓDIGO DO CURSO] 100% verificado no código (${covered}/${total} telas e componentes importam cursoDatabase).`);
}
