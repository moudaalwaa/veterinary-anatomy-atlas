import fs from 'fs';
import path from 'path';

// Minimal valid glTF 2.0 GLB containing a single unit-cube mesh.
// Serves as a placeholder 3D structure at every path the data layer references.
function makeGlb() {
  const json = {
    asset: { version: '2.0', generator: 'Veterinary Anatomy Atlas placeholder' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: 'placeholder' }],
    meshes: [{
      name: 'placeholder',
      primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0, mode: 4 }]
    }],
    materials: [{ name: 'bone', pbrMetallicRoughness: { baseColorFactor: [0.96, 0.94, 0.91, 1], metallicFactor: 0.1, roughnessFactor: 0.7 } }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 24, type: 'VEC3', max: [0.5, 0.5, 0.5], min: [-0.5, -0.5, -0.5] },
      { bufferView: 1, componentType: 5126, count: 24, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, count: 36, type: 'SCALAR' }
    ],
    bufferViews: [
      { buffer: 0, byteLength: 288, byteOffset: 0, target: 34962 },
      { buffer: 0, byteLength: 288, byteOffset: 288, target: 34962 },
      { buffer: 0, byteLength: 72, byteOffset: 576, target: 34963 }
    ],
    buffers: [{ byteLength: 648 }]
  };

  const positions = new Float32Array([
    -0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5,
    -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5,
    -0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5,
    0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5,
    -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
    -0.5, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5
  ]);
  const normals = new Float32Array([
    0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
    0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
    -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
    1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
    0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
    0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0
  ]);
  const indices = new Uint16Array([
    0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11, 12, 13, 14, 12, 14, 15,
    16, 17, 18, 16, 18, 19, 20, 21, 22, 20, 22, 23
  ]);

  const jsonBytes = Buffer.from(JSON.stringify(json), 'utf8');
  const jsonPadded = Buffer.alloc(Math.ceil(jsonBytes.length / 4) * 4, 0x20);
  jsonBytes.copy(jsonPadded);

  const binParts = [positions, normals, indices];
  const binTotal = binParts.reduce((s, a) => s + a.byteLength, 0);
  const binPadded = Buffer.alloc(Math.ceil(binTotal / 4) * 4, 0);
  let off = 0;
  for (const part of binParts) {
    const b = Buffer.from(part.buffer, part.byteOffset, part.byteLength);
    b.copy(binPadded, off);
    off += b.length;
  }

  const header = Buffer.alloc(12);
  header.write('glTF', 0, 4, 'ascii');
  header.writeUInt32LE(2, 4);
  const totalLength = 12 + (8 + jsonPadded.length) + (8 + binPadded.length);
  header.writeUInt32LE(totalLength, 8);

  const chunk0 = Buffer.alloc(8);
  chunk0.writeUInt32LE(jsonPadded.length, 0);
  chunk0.write('JSON', 4, 4, 'ascii');

  const chunk1 = Buffer.alloc(8);
  chunk1.writeUInt32LE(binPadded.length, 0);
  chunk1.write('BIN\x00', 4, 4, 'ascii');

  return Buffer.concat([header, chunk0, jsonPadded, chunk1, binPadded]);
}

function boneSvg(name, species) {
  const label = `${species} ${name.replace(/-/g, ' ').replace(/_/g, ' ')}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#faf6f0"/>
  <text x="200" y="140" font-family="sans-serif" font-size="16" fill="#5a4a3a" text-anchor="middle">${label}</text>
  <text x="200" y="165" font-family="sans-serif" font-size="12" fill="#8a7a6a" text-anchor="middle">lateral view (placeholder)</text>
  <path d="M 100 200 L 300 200 L 250 120 L 100 200 Z" fill="#e8e0d8" stroke="#9a8a7a" stroke-width="2"/>
</svg>`;
}

function muscleSvg(name, species) {
  const label = `${species} ${name.replace(/-/g, ' ')}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#faf6f0"/>
  <text x="200" y="140" font-family="sans-serif" font-size="16" fill="#5a4a3a" text-anchor="middle">${label}</text>
  <text x="200" y="165" font-family="sans-serif" font-size="12" fill="#8a7a6a" text-anchor="middle">lateral view (placeholder)</text>
  <path d="M 120 220 Q 200 100 280 220 L 280 260 Q 200 140 120 260 Z" fill="#c0392b" opacity="0.85" stroke="#7a251a" stroke-width="2"/>
</svg>`;
}

const ROOT = 'public';

function collectAssets() {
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
  return { modelPaths: [...modelPaths].sort(), illustrationPaths: [...illustrationPaths].sort() };
}

const { modelPaths, illustrationPaths } = collectAssets();

let glbCount = 0;
let svgCount = 0;

for (const p of modelPaths) {
  // strip leading slash -> public/models/bones/equine/scapula.glb
  const rel = p.startsWith('/') ? p.slice(1) : p;
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, makeGlb());
  glbCount++;
}

for (const p of illustrationPaths) {
  const rel = p.startsWith('/') ? p.slice(1) : p;
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });

  // Determine name + species for the label from path: illustrations/bones/<species>/<name>.svg
  const parts = rel.split('/'); // ['illustrations','bones','species','name.svg']
  const species = parts[2];
  const name = parts[parts.length - 1].replace('.svg', '');
  fs.writeFileSync(full, boneSvg(name, species));
  svgCount++;
}

console.log(`Created ${glbCount} GLB models and ${svgCount} SVG illustrations under public/`);
