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
