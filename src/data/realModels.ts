// Real scanned anatomical models (GLB) — manifest and lookup.
//
// The viewer renders procedural geometry by default. When a real scanned
// model exists for a (species, structure) pair, the viewer loads the GLB
// instead (see RealModelMesh) and falls back to the procedural shape while
// it loads or if the file is missing / fails to parse.
//
// HOW TO ADD A REAL MODEL
// 1. Place the .glb under public/models/ (e.g. public/models/bones/canine/scapula.glb).
// 2. Add an entry to REAL_MODELS below with status: 'available'.
// 3. Rebuild + redeploy. No other code changes are needed — the viewer
//    picks the GLB up automatically and normalises it to the same slot the
//    procedural shape occupied, so position / rotation / scale tables do
//    not change.
//
// SOURCING STATUS (verified 2026-12-05 — see the vet-atlas notes):
// - Sketchfab has the exact real models needed, but its download API
//   requires a free Sketchfab account + OAuth API token (no anonymous
//   route: the API returns 401, the viewer .binz is a proprietary format,
//   and no direct file URL is embedded in the model pages).
// - Downloadable on Sketchfab (isDownloadable: true) — dog bones only:
//   nzfauna "3D Dog Bone Project" (Massey University, 0.2 mm structured-light
//   scans, explicitly "Download Free"): Scapula, Humerus, Radius, Ulna,
//   plus Femur/Tibia/Fibula/Hip bone. VCU Virtual Curation Lab dog humerus.
//   These are the entries marked status: 'pending' below — flip them to
//   'available' once the .glb files are in public/models/.
// - NOT downloadable on Sketchfab (isDownloadable: false — the owners
//   disabled downloads, so even a token cannot fetch them): horse scapula
//   + humerus (UNSA-VF, vetanat.uzh, vetkaset) and ALL muscle models
//   (UNSA-VF / vetanat.uzh dog forelimb muscles). Horse bones need
//   MorphoSource (free account + open-download STL, then convert to GLB)
//   or another source. No real tendon / vessel / nerve models were found
//   downloadable anywhere — those layers stay procedural for now.
//
// UPDATE 2026-12-08 (bone hunt): buffalo scapula + humerus + middle
//   phalanx came from the SAME author's Zenodo mirror (Digital Reference
//   Archaeozoological Collection, Inst. of Archaeology and Ethnology,
//   Polish Academy of Sciences — CC BY 4.0 on Zenodo; the author lists
//   CC BY-NC-ND on his Sketchfab copies, the Zenodo CC BY copy is used).
//   Buffalo radius+ulna is one fused mesh — staged but NOT wired (see
//   the pending entries below). Sketchfab downloads are BLOCKED as of
//   2026-12-08: /v3/models/{uid}/download returns 401 even with the
//   token (the api.sketchfab.com approval grant expired 2026-12-07).
//   The 41-model batch (hidden_files/bone-hunt/download_batch.tsv)
//   cannot run until Mo re-approves the api.sketchfab.com access card.

import type { ModelAsset } from '../types/anatomy'

export type RealModelStatus = 'available' | 'pending'

export interface RealModelEntry {
  species: string
  structureId: string
  /** Public path of the .glb, e.g. '/models/bones/canine/scapula.glb'. */
  path: string
  /** 'available' = the file is in public/models/ and the viewer will load it. */
  status: RealModelStatus
  /** Where the scan came from (for the credit / license). */
  source: string
  license: string
  /** Sketchfab UID or other identifier, when known. */
  externalId?: string
  notes?: string
}

export const REAL_MODELS: RealModelEntry[] = [
  // --- Canine (dog) bones — nzfauna "3D Dog Bone Project", Massey University.
  // High-fidelity 0.2 mm structured-light scans, explicitly marked
  // "Download Free" on Sketchfab. Needs a Sketchfab API token to fetch.
  {
    species: 'canine',
    structureId: 'scapula',
    path: '/models/bones/canine/scapula.glb',
    status: 'available',
    source: '3D Dog Bone Project — Massey University (nzfauna), via Sketchfab',
    license: 'CC BY (Sketchfab, free download)',
    externalId: '6364669170a24b3d955acd88b9e01b6d',
    notes: 'Left scapula, 123 mm long (distal border to supraglenoid tubercle).',
  },
  {
    species: 'canine',
    structureId: 'humerus',
    path: '/models/bones/canine/humerus.glb',
    status: 'available',
    source: '3D Dog Bone Project — Massey University (nzfauna), via Sketchfab',
    license: 'CC BY (Sketchfab, free download)',
    externalId: '5fca41b29aad49dcb6d5f0b09c386783',
    notes: 'Left humerus, 149 mm long.',
  },
  {
    species: 'canine',
    structureId: 'radius',
    path: '/models/bones/canine/radius.glb',
    status: 'available',
    externalId: '64119615c33743628b2f48a5a578e836',
    source: '3D Dog Bone Project — Massey University (nzfauna), via Sketchfab',
    license: 'CC BY (Sketchfab, free download)',
    notes: 'In the nzfauna 3D Dog Bone Project collection; confirm UID on download.',
  },
  {
    species: 'canine',
    structureId: 'ulna',
    path: '/models/bones/canine/ulna.glb',
    status: 'available',
    source: '3D Dog Bone Project — Massey University (nzfauna), via Sketchfab',
    license: 'CC BY (Sketchfab, free download)',
    externalId: '16dd5449ac7946a0bb5cde90a7aaca57',
    notes: 'Left ulna, 184 mm long.',
  },
  // --- Canine humerus, alternate source (VCU Virtual Curation Lab).
  // Kept as a documented alternate; the nzfauna humerus above is preferred.
  // (No separate entry — same species/structure key as the nzfauna one.)

  // --- Equine (horse) bones — NOT downloadable from Sketchfab.
  // UNSA-VF / vetanat.uzh horse scapula + humerus have isDownloadable: false,
  // so they cannot be fetched even with an API token. Horse bones need
  // MorphoSource (open-download STL) or another source. Listed here so the
  // intended paths are fixed when a source is found.
  {
    species: 'equine',
    structureId: 'scapula',
    path: '/models/bones/equine/scapula.glb',
    status: 'pending',
    source: 'University of Sarajevo Veterinary Faculty (UNSA-VF), via Sketchfab',
    license: 'Sketchfab — download disabled by owner',
    externalId: '7d1eace7699e47679c3f391a21f85b61',
    notes: 'NOT downloadable from Sketchfab (isDownloadable: false). Needs MorphoSource or another source.',
  },
  {
    species: 'equine',
    structureId: 'humerus',
    path: '/models/bones/equine/humerus.glb',
    status: 'pending',
    source: 'University of Sarajevo Veterinary Faculty (UNSA-VF), via Sketchfab',
    license: 'Sketchfab — download disabled by owner',
    externalId: '47eb26eec5b34e259a1d21de222d9240',
    notes: 'NOT downloadable from Sketchfab (isDownloadable: false). Needs MorphoSource or another source.',
  },
  // --- Buffalo (Bubalus bubalis) bones — PiotrOsypinski, Digital Reference
  // Archaeozoological Collection, via Zenodo (CC BY 4.0). Photogrammetry
  // (Agisoft Metashape), adult female skeleton. All simplified to 5% of
  // triangles with gltf-transform (see hidden_files/bone-hunt/downloads/
  // for the raw GLBs). Staged + wired 2026-12-08.
  {
    species: 'buffalo',
    structureId: 'scapula',
    path: '/models/bones/buffalo/scapula.glb',
    status: 'available',
    source: 'Digital Reference Archaeozoological Collection, Inst. of Archaeology and Ethnology, Polish Academy of Sciences (PiotrOsypinski), via Zenodo',
    license: 'CC BY 4.0 (Zenodo record 10294842; same author lists CC BY-NC-ND on Sketchfab)',
    externalId: 'ade07ff164994026a1f310d421ef1b02',
    notes: 'Left scapula, adult female Bubalus bubalis. Simplified to 5% triangles (9,967 tris, 552 KB).',
  },
  {
    species: 'buffalo',
    structureId: 'humerus',
    path: '/models/bones/buffalo/humerus.glb',
    status: 'available',
    source: 'Digital Reference Archaeozoological Collection, Inst. of Archaeology and Ethnology, Polish Academy of Sciences (PiotrOsypinski), via Zenodo',
    license: 'CC BY 4.0 (Zenodo record 10363932; same author lists CC BY-NC-ND on Sketchfab)',
    externalId: '189846ede17740bb8c07c8441a4f2d62',
    notes: 'Left humerus, adult female Bubalus bubalis. Simplified to 5% triangles (6,894 tris, 322 KB).',
  },
  {
    species: 'buffalo',
    structureId: 'middle-phalanx-3',
    path: '/models/bones/buffalo/middle-phalanx-3.glb',
    status: 'available',
    source: 'Digital Reference Archaeozoological Collection, Inst. of Archaeology and Ethnology, Polish Academy of Sciences (PiotrOsypinski), via Zenodo',
    license: 'CC BY 4.0 (Zenodo record 10256023; same author lists CC BY-NC-ND on Sketchfab)',
    externalId: 'b8436da1c4f248bc9f122aa063649c95',
    notes: 'CAVEAT: record calls it "II Phalanx" (= middle phalanx in archaeozoological numbering); ~4 cm size fits a middle phalanx. Digit (III vs IV) and fore- vs hindlimb are NOT stated on the record — wired to middle-phalanx-3 (main digit) as best guess; fore/hind middle phalanges are near-identical. Simplified to 5% triangles (3,000 tris, 129 KB).',
  },
  {
    species: 'buffalo',
    structureId: 'radius',
    path: '/models/bones/buffalo/radius-ulna.glb',
    status: 'pending',
    source: 'Digital Reference Archaeozoological Collection, Inst. of Archaeology and Ethnology, Polish Academy of Sciences (PiotrOsypinski), via Zenodo',
    license: 'CC BY 4.0 (Zenodo record 10282566; same author lists CC BY-NC-ND on Sketchfab)',
    externalId: 'd016a23297944f2db6a6f92625f39bf0',
    notes: 'FUSED radius+ulna in ONE mesh (single primitive, cannot split by mesh). File staged as radius-ulna.glb (4,736 tris, 197 KB) but NOT wired: wiring it to radius alone would leave a procedural ulna overlapping the fused ulna. Needs a viewer change (hide the procedural ulna when a fused radioulna is available) or manual segmentation before flipping to available.',
  },
  {
    species: 'buffalo',
    structureId: 'ulna',
    path: '/models/bones/buffalo/radius-ulna.glb',
    status: 'pending',
    source: 'Digital Reference Archaeozoological Collection, Inst. of Archaeology and Ethnology, Polish Academy of Sciences (PiotrOsypinski), via Zenodo',
    license: 'CC BY 4.0 (Zenodo record 10282566; same author lists CC BY-NC-ND on Sketchfab)',
    externalId: 'd016a23297944f2db6a6f92625f39bf0',
    notes: 'Same fused radius+ulna mesh as the radius entry above — see its note. Do not flip to available independently.',
  },
]

// Lookup: the manifest entry for a (species, structure), or undefined.
export function getRealModelEntry(
  species: string,
  structureId: string,
): RealModelEntry | undefined {
  return REAL_MODELS.find(
    (m) => m.species === species && m.structureId === structureId,
  )
}

// The loadable asset for a (species, structure), or null when no real
// model is available yet. Only 'available' entries are returned, so the
// viewer never issues a request for a file that is not in public/models/.
export function getRealModelAsset(
  species: string,
  structureId: string,
): ModelAsset | null {
  const entry = getRealModelEntry(species, structureId)
  if (!entry || entry.status !== 'available') return null
  return {
    path: entry.path,
    format: 'glb',
    hasSeparateMeshes: false,
    meshNames: [],
    // scale 1: RealModelMesh normalises the loaded scene to the procedural
    // slot size itself (see RealModelMesh), so the loader must not pre-scale.
    scale: 1,
    orientation: 'anatomical',
    license: entry.license,
    source: entry.source,
  }
}
