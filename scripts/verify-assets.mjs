import fs from 'fs';
import path from 'path';

const modelPaths = new Set();
const illustrationPaths = new Set();

function visit(o) {
  if (o && typeof o === 'object') {
    if (o.modelAsset && o.modelAsset.path) modelPaths.add(o.modelAsset.path);
    if (o.fallbackIllustration) illustrationPaths.add(o.fallbackIllustration);
    for (const k of Object.keys(o)) visit(o[k]);
  }
}

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.json')) {
      const d = JSON.parse(fs.readFileSync(p, 'utf8'));
      visit(d);
    }
  }
}
walk('src/data');

const missingModels = [];
const missingIllus = [];
for (const p of modelPaths) {
  const rel = p.startsWith('/') ? p.slice(1) : p;
  if (!fs.existsSync(path.join('public', rel))) missingModels.push(p);
}
for (const p of illustrationPaths) {
  const rel = p.startsWith('/') ? p.slice(1) : p;
  if (!fs.existsSync(path.join('public', rel))) missingIllus.push(p);
}

console.log('referenced models:', modelPaths.size, 'missing:', missingModels.length);
console.log('referenced illustrations:', illustrationPaths.size, 'missing:', missingIllus.length);
if (missingModels.length) console.log('MISSING MODELS:\n' + missingModels.join('\n'));
if (missingIllus.length) console.log('MISSING ILLUSTRATIONS:\n' + missingIllus.join('\n'));
if (!missingModels.length && !missingIllus.length) console.log('ALL ASSET PATHS COVERED ✅');
