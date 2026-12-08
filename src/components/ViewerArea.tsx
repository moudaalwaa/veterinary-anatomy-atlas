import React, { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html, ContactShadows, Environment, Line } from '@react-three/drei'
import * as THREE from 'three'
import { useAppStore } from '../store/appStore'
import { AnatomicalView, LayerType, SpeciesCategory } from '../types/anatomy'
import { ViewerControls } from './ViewerControls'
import { LayerControls } from './LayerControls'
import { LoadingOverlay } from './LoadingOverlay'
import { getRealModelAsset } from '../data/realModels'
import { useAnatomicalModel } from '../utils/modelLoader'
import { TOURS } from '../data/tours'

// Predefined camera positions for anatomical views
// Distances are set so the tallest structure (scapula, top ≈ y 3.2) fits:
// at distance 11 with fov 35 the visible half-height is ~3.47, centred on
// y 0.3 so the whole shoulder fits in the default Lateral view.
const ANATOMICAL_VIEWS: Record<AnatomicalView, { position: [number, number, number]; target: [number, number, number]; fov: number }> = {
  cranial: { position: [0, 0.3, 11] as const, target: [0, 0.3, 0] as const, fov: 35 },
  caudal: { position: [0, 0.3, -11] as const, target: [0, 0.3, 0] as const, fov: 35 },
  medial: { position: [-11, 0.3, 0] as const, target: [0, 0.3, 0] as const, fov: 35 },
  lateral: { position: [11, 0.3, 0] as const, target: [0, 0.3, 0] as const, fov: 35 },
  dorsal: { position: [0, 11, 0.3] as const, target: [0, 0.3, 0] as const, fov: 35 },
  palmar: { position: [0, -11, 0.3] as const, target: [0, 0.3, 0] as const, fov: 35 },
  proximal: { position: [0, 0.3, 10] as const, target: [0, 0.3, 0] as const, fov: 30 },
  distal: { position: [0, 0.3, -10] as const, target: [0, 0.3, 0] as const, fov: 30 },
  threeQuarter: { position: [7, 7, 7] as const, target: [0, 0.3, 0] as const, fov: 40 },
}

// Available views per region
const REGION_VIEWS: Record<string, AnatomicalView[]> = {
  shoulder: ['lateral', 'medial', 'cranial', 'caudal', 'dorsal', 'threeQuarter'],
  brachium: ['cranial', 'caudal', 'medial', 'lateral', 'proximal', 'distal', 'threeQuarter'],
  antebrachium: ['cranial', 'caudal', 'medial', 'lateral', 'proximal', 'distal', 'threeQuarter'],
  carpus: ['dorsal', 'palmar', 'medial', 'lateral', 'proximal', 'distal', 'threeQuarter'],
  metacarpus: ['dorsal', 'palmar', 'medial', 'lateral', 'proximal', 'distal', 'threeQuarter'],
  digits: ['dorsal', 'palmar', 'medial', 'lateral', 'proximal', 'distal', 'threeQuarter'],
  default: ['cranial', 'caudal', 'medial', 'lateral', 'dorsal', 'palmar', 'proximal', 'distal', 'threeQuarter'],
}

// Home view: the whole limb in frame. The limb spans y +3.2 (scapula top)
// to y -5.5 (distal phalanx), centre ≈ y -1. At distance 16 with fov 40
// the visible half-height is ~5.8, so the whole limb fits with margin.
const HOME_VIEW = {
  position: [0, -1, 16] as const,
  target: [0, -1, 0] as const,
  fov: 40,
}

// Frame the content actually rendered in the viewer: the bounding box of
// the meshes + label leader lines in the thoracic-limb group. A fixed
// whole-limb framing is wrong here — ThoracicLimbModel renders only the
// SELECTED REGION, so the old home view (tuned for the 8.7-unit whole
// limb) left a single region ~200 px tall. Meshes alone would cut the
// label pills off at the top (they sit ~2.5 units above their structure),
// so the leader lines are included; Html labels are DOM and can't inflate
// the box, and the ground disc / grid are outside the group. Keeps the
// current viewing direction, so a lateral view stays lateral after Reset.
function fitContent(
  camera: THREE.Camera,
  controls: OrbitControlsLike | null,
  scene: THREE.Scene,
  size: { width: number; height: number },
): { position: THREE.Vector3; target: THREE.Vector3; fov: number } | null {
  const group = scene.getObjectByName('thoracic-limb')
  if (!group) return null
  scene.updateMatrixWorld(true)
  const box = new THREE.Box3()
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) box.expandByObject(obj)
  })
  if (box.isEmpty()) return null
  const centre = box.getCenter(new THREE.Vector3())
  const dims = box.getSize(new THREE.Vector3())
  const fov = 40
  const aspect = size.width / Math.max(1, size.height)
  // Fit the larger of height / width-for-aspect, with the content filling
  // ~85% of the viewport (the rest is margin for the label pills, which
  // sit just above the leader-line tops).
  const fitH = dims.y / 2 / 0.85
  // Width is the larger horizontal extent: a lateral view's on-screen
  // width is the Z depth, a cranial view's is X.
  const fitW = Math.max(dims.x, dims.z) / 2 / (0.85 * aspect)
  const dist = THREE.MathUtils.clamp(
    Math.max(fitH, fitW) / Math.tan(THREE.MathUtils.degToRad(fov / 2)),
    3,
    30,
  )
  const anchor = controls ? controls.target.clone() : centre
  const dir = camera.position.clone().sub(anchor)
  if (dir.lengthSq() < 0.01) dir.set(0, 0, 1)
  dir.normalize()
  return { position: centre.clone().add(dir.multiplyScalar(dist)), target: centre, fov }
}

// Maps the joint-sphere ids used in the 3D view to the ids of the
// corresponding system items in systems.ts (Assiut textbook content).
// radioulnar-proximal / radioulnar-distal have no systems.ts entry, so
// they are not rendered as joint spheres.
const JOINT_SYSTEM_MAP: Record<string, string> = {
  'shoulder-joint': 'shoulder-joint',
  'elbow-joint': 'elbow-joint',
  radiocarpal: 'carpal-joint',
  intercarpal: 'carpal-joint',
  carpometacarpal: 'carpal-joint',
  fetlock: 'fetlock-joint',
  pastern: 'pastern-joint',
  coffin: 'coffin-joint',
}

// --- Error boundary: the Environment preset fetches an HDR from a CDN at
// runtime. If that fetch fails (offline / blocked), the whole canvas must
// not die — fall back to plain lights.
class EnvErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    // Environment failed to load — plain lighting stays in place.
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

// World-space info for a structure id, from the same position tables the
// meshes use. The camera fly-to and the 3D quiz both resolve through here.
export function getStructureWorldInfo(
  species: SpeciesCategory,
  region: string,
  structureId: string,
): { position: [number, number, number]; size: number } | null {
  for (const b of getBoneStructures(species, region)) {
    if (b.id === structureId) {
      const longest = b.id === 'scapula' ? 2.6 : b.id.includes('carpal') || b.id.includes('sesamoid') ? 1.0 : 3.0
      const scale = Math.max(...(b.scale as number[]))
      return { position: b.position as [number, number, number], size: longest * scale }
    }
  }
  for (const m of getMuscleStructures(species, region)) {
    if (m.id === structureId) {
      const scale = Math.max(...(m.scale as number[]))
      return { position: m.position as [number, number, number], size: 2.3 * scale }
    }
  }
  for (const j of getJointStructures(species, region)) {
    if (j.id === structureId) {
      return { position: j.position as [number, number, number], size: 1.0 }
    }
  }
  const mid = (pts: [number, number, number][]): [number, number, number] =>
    pts[Math.floor(pts.length / 2)]
  for (const t of getTendonStructures(species, region)) {
    if (t.id === structureId) return { position: mid(t.points), size: 0.6 }
  }
  for (const v of getVesselStructures(species, region)) {
    if (v.id === structureId) return { position: mid(v.points), size: 0.6 }
  }
  return null
}

// Region-independent lookup: find a structure in ANY region. Fly-to must
// work even when the current region is not the structure's region (the
// sidebar lists every region, so a click often targets another region).
const ALL_REGIONS = ['shoulder', 'brachium', 'antebrachium', 'carpus', 'metacarpus', 'digits']

function findStructureWorldInfo(
  species: SpeciesCategory,
  structureId: string,
): { position: [number, number, number]; size: number; region: string } | null {
  for (const region of ALL_REGIONS) {
    const info = getStructureWorldInfo(species, region, structureId)
    if (info) return { ...info, region }
  }
  return null
}

// Structures a quiz can ask about in this region (bones + muscles only).
export function getQuizStructures(
  species: SpeciesCategory,
  region: string,
): { id: string; type: 'bone' | 'muscle'; label: string }[] {
  return [
    ...getBoneStructures(species, region).map((b) => ({ id: b.id, type: 'bone' as const, label: b.label })),
    ...getMuscleStructures(species, region).map((m) => ({ id: m.id, type: 'muscle' as const, label: m.label })),
  ]
}

// Explode view: push a structure radially away from the limb's central
// column (the Y axis through x=0, z=0) by up to ~1.6 units at factor 1.
function explodeOffset(position: [number, number, number], factor: number): [number, number, number] {
  if (!factor) return [0, 0, 0]
  const len = Math.hypot(position[0], position[2])
  if (len < 0.01) return [0, 0, 0]
  const k = (factor * 1.6) / len
  return [position[0] * k, 0, position[2] * k]
}

// --- Procedural anatomical geometry -------------------------------------
// The repo's .glb files are placeholder cubes, so each structure gets a
// procedurally built shape that reads as the anatomy it represents instead
// of a capsule. Every geometry is built at the same bounding box the old
// capsule had (long bone 1 x 3 x 1, muscle 0.8 x 2.3 x 0.8), so the
// existing position/scale tables still produce the same overall sizes.

// Long bone: narrow shaft with flared ends (epiphyses / condyles).
// Axis = Y, total length 3, max radius 0.5.
function longBoneGeometry(): THREE.BufferGeometry {
  const profile: Array<[number, number]> = [
    [0.0, -1.5],
    [0.4, -1.5],
    [0.55, -1.32],
    [0.5, -1.05],
    [0.36, -0.7],
    [0.3, -0.3],
    [0.3, 0.3],
    [0.36, 0.7],
    [0.5, 1.05],
    [0.56, 1.3],
    [0.42, 1.5],
    [0.0, 1.5],
  ]
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(points, 24)
}

// Scapula: flat triangular blade, extruded. ~2.2 wide x 2.6 tall x 0.24 thick.
function scapulaGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape()
  s.moveTo(-1.1, 1.15)
  s.quadraticCurveTo(0, 1.45, 1.1, 1.05) // dorsal border
  s.quadraticCurveTo(0.95, 0.1, 0.3, -1.15) // caudal border
  s.quadraticCurveTo(0.12, -1.35, -0.12, -1.15) // glenoid angle
  s.quadraticCurveTo(-0.85, -0.1, -1.1, 1.15) // cranial border
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 16,
  })
  geo.center()
  return geo
}

// Scapular spine: thin ridge running diagonally across the blade.
function scapulaSpineGeometry(): THREE.BufferGeometry {
  return new THREE.BoxGeometry(1.9, 0.14, 0.1)
}

// Fusiform muscle: thick belly tapering to thin tendons at both ends.
// Total length 2.3, max radius 0.4.
function muscleGeometry(): THREE.BufferGeometry {
  const profile: Array<[number, number]> = [
    [0.0, -1.15],
    [0.07, -1.12],
    [0.1, -0.9],
    [0.24, -0.5],
    [0.38, -0.1],
    [0.4, 0.15],
    [0.34, 0.5],
    [0.2, 0.85],
    [0.1, 1.05],
    [0.06, 1.12],
    [0.0, 1.15],
  ]
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(points, 20)
}

// Flat muscle (e.g. subscapularis): a fan-shaped sheet.
// ~1.8 wide x 2.25 tall x 0.2 thick.
function flatMuscleGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape()
  s.moveTo(-0.9, 1.0)
  s.quadraticCurveTo(0, 1.25, 0.9, 0.95)
  s.quadraticCurveTo(0.7, 0.0, 0.25, -1.0)
  s.quadraticCurveTo(0.0, -1.15, -0.25, -1.0)
  s.quadraticCurveTo(-0.7, 0.0, -0.9, 1.0)
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
    curveSegments: 12,
  })
  geo.center()
  return geo
}

// Small irregular bone (carpals): faceted lump.
function carpalGeometry(): THREE.BufferGeometry {
  return new THREE.DodecahedronGeometry(0.5, 0)
}

interface GeometryPart {
  geometry: THREE.BufferGeometry
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
}

// Pick the shape(s) for a structure: scapula gets blade + spine ridge,
// long bones get the flared lathe, carpals get faceted lumps, sesamoids
// stay small spheres, muscles get the fusiform belly (flat sheet for
// subscapularis), joints stay spheres.
function buildStructureParts(structureId: string, type: 'bone' | 'muscle' | 'landmark'): GeometryPart[] {
  if (type === 'landmark') {
    return [{ geometry: new THREE.SphereGeometry(0.3, 16, 16) }]
  }
  if (type === 'bone') {
    if (structureId === 'scapula') {
      return [
        { geometry: scapulaGeometry() },
        { geometry: scapulaSpineGeometry(), position: [0, 0.25, 0.16], rotation: [0, 0, -0.45] },
      ]
    }
    if (structureId === 'ulna') {
      // Olecranon process: the hook at the proximal end of the ulna that
      // forms the point of the elbow (triceps insertion). Built in the
      // ulna's local space (lathe axis = Y, proximal end = +Y).
      return [
        { geometry: longBoneGeometry() },
        {
          geometry: new THREE.BoxGeometry(0.22, 0.55, 0.18),
          position: [0, 1.5, -0.24],
          rotation: [0.45, 0, 0],
        },
      ]
    }
    if (structureId === 'humerus') {
      // Greater tubercle (proximal lateral, supraspinatus/infraspinatus
      // insertion) and deltoid tuberosity (mid-shaft lateral bump).
      return [
        { geometry: longBoneGeometry() },
        {
          geometry: new THREE.SphereGeometry(0.2, 12, 12),
          position: [0.42, 1.15, 0.1],
          scale: [1, 1.1, 1],
        },
        {
          geometry: new THREE.SphereGeometry(0.16, 12, 12),
          position: [0.34, 0.15, 0.18],
          scale: [1, 1.6, 0.8],
        },
      ]
    }
    if (
      structureId.startsWith('carpal-') ||
      structureId === 'radial-carpal' ||
      structureId === 'intermediate-carpal' ||
      structureId === 'ulnar-carpal' ||
      structureId === 'accessory-carpal'
    ) {
      return [{ geometry: carpalGeometry() }]
    }
    if (structureId.includes('sesamoid')) {
      return [{ geometry: new THREE.SphereGeometry(0.3, 16, 16) }]
    }
    return [{ geometry: longBoneGeometry() }]
  }
  // muscle
  if (structureId === 'subscapularis') {
    return [{ geometry: flatMuscleGeometry() }]
  }
  return [{ geometry: muscleGeometry() }]
}

// --- Tube structures: tendons and blood vessels --------------------------
// Both are cords running alongside the bones, built as TubeGeometry along
// a Catmull-Rom curve through anatomically plausible points. Tendons are
// pale cream cords from a muscle's distal end to its bone attachment;
// arteries are red, veins blue, nerves yellow.

interface TubeStructure {
  id: string
  label: string
  points: [number, number, number][]
  radius: number
  color: string
  // Clicking a tendon opens its parent muscle; clicking a vessel opens the
  // matching textbook system item (arterial-tree / radial-nerve /
  // median-ulnar-nerves / brachial-plexus) when one is set.
  muscleId?: string
  systemId?: string
}

function TubeMesh({
  structure,
  selected,
  transparent,
  isolated,
  labelsVisible,
  index = 0,
  onClick,
}: {
  structure: TubeStructure
  selected: boolean
  transparent: boolean
  isolated: boolean
  labelsVisible: boolean
  index?: number
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const isActive = selected || hovered

  const geometry = React.useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      structure.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    )
    return new THREE.TubeGeometry(curve, 24, structure.radius, 8, false)
  }, [structure])

  const material = React.useMemo(() => {
    const opacity = transparent || isolated ? 0.15 : 1
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(structure.color),
      transparent: opacity < 1,
      opacity,
      metalness: 0.1,
      // Vessels / tendons are smooth and slightly glossy (anatomy-app look).
      roughness: 0.35,
      emissive: isActive ? new THREE.Color(structure.color) : new THREE.Color(0),
      emissiveIntensity: isActive ? 0.35 : 0,
    })
  }, [structure.color, transparent, isolated, isActive])

  // Label sits near the middle of the cord, fanned out in both Y and Z so
  // neighbouring tubes' labels don't pile on top of each other in lateral
  // view (where many tube midpoints share the same screen area). The
  // spread (±1.0 in Y, ±0.8 in Z) is wider than a label pill, so pills
  // in different bands can't cover each other.
  const mid = structure.points[Math.floor(structure.points.length / 2)]
  const band = (index % 3) - 1 // -1, 0, +1
  const side = index % 2 === 0 ? 1 : -1
  // Clamp the label height so no pill drifts off the top of the viewer
  // (the Axillary Vein label was getting clipped by the header).
  const labelY = Math.min(mid[1] + band * 1.0, 2.0)
  const labelPos: [number, number, number] = [mid[0], labelY, mid[2] + side * 0.8]

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false) }}
    >
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {labelsVisible && (
        <>
          {/* Leader line from the cord to its label pill. */}
          <Line
            points={[mid, labelPos]}
            color="#ffffff"
            lineWidth={1}
            transparent
            opacity={0.55}
          />
          <Html
            position={labelPos}
            zIndexRange={[100, 0]}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#fff',
              background: 'rgba(0,0,0,0.6)',
              padding: '1px 6px',
              borderRadius: '4px',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {structure.label}
          </Html>
        </>
      )}
    </group>
  )
}

// Tendons: cream cords from each muscle's distal end toward its attachment.
// Points are in the region's world space; every coordinate is scaled by
// speciesScale so the cords stay glued to their muscles across species.
function getTendonStructures(species: SpeciesCategory, region: string): TubeStructure[] {
  const s = getSpeciesScale(species)
  const P = (pts: [number, number, number][]): [number, number, number][] =>
    pts.map(([x, y, z]) => [x * s, y * s, z * s])
  const structures: TubeStructure[] = []

  switch (region) {
    case 'shoulder':
      structures.push(
        { id: 'supraspinatus-tendon', label: 'Supraspinatus Tendon', points: P([[-0.5, 1.9, 0.5], [-0.35, 1.2, 0.35], [-0.15, 0.7, 0.2]]), radius: 0.06 * s, color: '#efe3c8', muscleId: 'supraspinatus' },
        { id: 'infraspinatus-tendon', label: 'Infraspinatus Tendon', points: P([[0.5, 1.9, 0.5], [0.35, 1.2, 0.35], [0.15, 0.7, 0.2]]), radius: 0.06 * s, color: '#efe3c8', muscleId: 'infraspinatus' },
        { id: 'subscapularis-tendon', label: 'Subscapularis Tendon', points: P([[0, 1.9, -0.5], [0, 1.2, -0.3], [0, 0.7, -0.15]]), radius: 0.06 * s, color: '#efe3c8', muscleId: 'subscapularis' },
        { id: 'biceps-tendon-origin', label: 'Biceps Tendon', points: P([[0.2, 2.2, 0.3], [0.25, 1.4, 0.25], [0.2, 0.6, 0.15]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'biceps-brachii' },
        { id: 'deltoideus-tendon', label: 'Deltoid Tendon', points: P([[0.8, 1.4, 0], [0.6, 1.0, 0.05], [0.45, 0.55, 0.1]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'deltoideus' },
      )
      break
    case 'brachium':
      structures.push(
        { id: 'biceps-tendon', label: 'Biceps Tendon', points: P([[0.2, 0.5, 1.5], [0.22, -0.3, 1.1], [0.25, -1.1, 0.6]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'biceps-brachii' },
        { id: 'triceps-tendon', label: 'Triceps Tendon', points: P([[-0.3, 0, -1.6], [-0.32, -0.6, -1.0], [-0.35, -1.15, -0.4]]), radius: 0.07 * s, color: '#efe3c8', muscleId: 'triceps-brachii' },
        { id: 'brachialis-tendon', label: 'Brachialis Tendon', points: P([[0, 0, 1.4], [0.05, -0.5, 1.0], [0.1, -1.1, 0.6]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'brachialis' },
      )
      break
    case 'antebrachium':
      structures.push(
        { id: 'extensor-carpi-radialis-tendon', label: 'Ext. Carpi Radialis Tendon', points: P([[0.4, -0.5, 1.3], [0.4, -0.9, 1.0], [0.4, -1.4, 0.7]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'extensor-carpi-radialis' },
        { id: 'common-digital-extensor-tendon', label: 'Common Digital Ext. Tendon', points: P([[0, -0.5, 1.5], [0, -0.9, 1.1], [0, -1.4, 0.8]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'common-digital-extensor' },
        { id: 'flexor-carpi-radialis-tendon', label: 'Flex. Carpi Radialis Tendon', points: P([[0.3, -0.5, -1.3], [0.3, -0.9, -1.0], [0.3, -1.4, -0.7]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'flexor-carpi-radialis' },
        { id: 'superficial-digital-flexor-tendon', label: 'Sup. Digital Flexor Tendon', points: P([[-0.2, -0.5, -1.4], [-0.2, -0.9, -1.1], [-0.2, -1.4, -0.8]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'superficial-digital-flexor' },
        { id: 'deep-digital-flexor-tendon', label: 'Deep Digital Flexor Tendon', points: P([[-0.4, -0.5, -1.2], [-0.4, -0.9, -0.9], [-0.4, -1.4, -0.6]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'deep-digital-flexor' },
      )
      break
    case 'carpus':
      structures.push(
        { id: 'common-digital-extensor-tendon', label: 'Common Digital Ext. Tendon', points: P([[0, -1.3, 0.8], [0, -1.7, 0.6], [0, -2.0, 0.4]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'common-digital-extensor' },
        { id: 'superficial-digital-flexor-tendon', label: 'Sup. Digital Flexor Tendon', points: P([[0.2, -1.3, -0.7], [0.2, -1.7, -0.5], [0.2, -2.0, -0.3]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'superficial-digital-flexor' },
        { id: 'deep-digital-flexor-tendon', label: 'Deep Digital Flexor Tendon', points: P([[-0.2, -1.3, -0.8], [-0.2, -1.7, -0.6], [-0.2, -2.0, -0.4]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'deep-digital-flexor' },
      )
      break
    case 'metacarpus':
      structures.push(
        { id: 'common-digital-extensor-tendon', label: 'Common Digital Ext. Tendon', points: P([[0, -2.1, 0.4], [0, -2.8, 0.3], [0, -3.3, 0.2]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'common-digital-extensor' },
        { id: 'superficial-digital-flexor-tendon', label: 'Sup. Digital Flexor Tendon', points: P([[0.15, -2.1, -0.3], [0.15, -2.8, -0.25], [0.15, -3.3, -0.2]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'superficial-digital-flexor' },
        { id: 'deep-digital-flexor-tendon', label: 'Deep Digital Flexor Tendon', points: P([[-0.1, -2.1, -0.35], [-0.1, -2.8, -0.3], [-0.1, -3.3, -0.25]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'deep-digital-flexor' },
        { id: 'suspensory-ligament', label: 'Suspensory Ligament', points: P([[0, -2.2, -0.1], [0, -2.9, -0.05], [0, -3.4, 0]]), radius: 0.06 * s, color: '#e8d9b0' },
      )
      break
    case 'digits':
      structures.push(
        { id: 'common-digital-extensor-tendon', label: 'Common Digital Ext. Tendon', points: P([[0, -3.5, 0.2], [0, -4.4, 0.15], [0, -5.2, 0.1]]), radius: 0.05 * s, color: '#efe3c8', muscleId: 'common-digital-extensor' },
        { id: 'deep-digital-flexor-tendon', label: 'Deep Digital Flexor Tendon', points: P([[0, -3.5, -0.25], [0, -4.4, -0.2], [0, -5.3, -0.15]]), radius: 0.055 * s, color: '#efe3c8', muscleId: 'deep-digital-flexor' },
      )
      break
  }

  return structures
}

// Blood vessels and nerves: the main arterial trunk runs Axillary (shoulder)
// → Brachial (arm) → Median (forearm) → Palmar/Digital (manus), with the
// cephalic vein running superficially alongside and the radial/median
// nerves beside it. Arteries red, veins blue, nerves yellow.
function getVesselStructures(species: SpeciesCategory, region: string): TubeStructure[] {
  const s = getSpeciesScale(species)
  const P = (pts: [number, number, number][]): [number, number, number][] =>
    pts.map(([x, y, z]) => [x * s, y * s, z * s])
  const structures: TubeStructure[] = []
  const ARTERY = '#d32f2f'
  const VEIN = '#2e86c1'
  const NERVE = '#f1c40f'

  switch (region) {
    case 'shoulder':
      structures.push(
        // NOTE: the artery runs IN FRONT of the scapula blade (positive z),
        // not behind it — the blade is rotated 45° and swallows anything at
        // z ≈ -0.3, which is why the first version was invisible.
        { id: 'axillary-artery', label: 'Axillary Artery', points: P([[0.55, 2.4, 0.4], [0.55, 1.5, 0.35], [0.5, 0.7, 0.3]]), radius: 0.09 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'axillary-vein', label: 'Axillary Vein', points: P([[-0.15, 2.4, -0.35], [-0.15, 1.5, -0.3], [-0.15, 0.7, -0.25]]), radius: 0.09 * s, color: VEIN },
        { id: 'brachial-plexus', label: 'Brachial Plexus', points: P([[0.4, 2.3, 0.1], [0.45, 1.5, 0.15], [0.4, 0.8, 0.2]]), radius: 0.05 * s, color: NERVE, systemId: 'brachial-plexus' },
      )
      break
    case 'brachium':
      structures.push(
        { id: 'brachial-artery', label: 'Brachial Artery', points: P([[0.15, 0.6, -0.2], [0.15, -0.3, -0.15], [0.15, -1.1, -0.1]]), radius: 0.07 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'brachial-vein', label: 'Brachial Vein', points: P([[-0.12, 0.6, -0.25], [-0.12, -0.3, -0.2], [-0.12, -1.1, -0.15]]), radius: 0.085 * s, color: VEIN },
        { id: 'cephalic-vein', label: 'Cephalic Vein', points: P([[0.35, 0.7, 0.4], [0.4, -0.2, 0.45], [0.35, -1.0, 0.4]]), radius: 0.08 * s, color: VEIN },
        { id: 'radial-nerve', label: 'Radial Nerve', points: P([[-0.25, 0.6, 0.25], [-0.3, -0.2, 0.3], [-0.28, -1.0, 0.3]]), radius: 0.05 * s, color: NERVE, systemId: 'radial-nerve' },
        { id: 'median-nerve', label: 'Median Nerve', points: P([[0.05, 0.6, 0.0], [0.05, -0.3, 0.05], [0.05, -1.1, 0.1]]), radius: 0.05 * s, color: NERVE, systemId: 'median-ulnar-nerves' },
      )
      break
    case 'antebrachium':
      structures.push(
        { id: 'median-artery', label: 'Median Artery', points: P([[0.1, -0.2, -0.1], [0.12, -0.9, -0.05], [0.1, -1.5, 0.0]]), radius: 0.065 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'cephalic-vein', label: 'Cephalic Vein', points: P([[0.35, -0.2, 0.4], [0.38, -0.9, 0.42], [0.35, -1.5, 0.4]]), radius: 0.08 * s, color: VEIN },
        { id: 'median-nerve', label: 'Median Nerve', points: P([[0.0, -0.2, 0.05], [0.0, -0.9, 0.08], [0.0, -1.5, 0.1]]), radius: 0.05 * s, color: NERVE, systemId: 'median-ulnar-nerves' },
      )
      break
    case 'carpus':
      structures.push(
        { id: 'median-artery', label: 'Median Artery', points: P([[0.1, -1.3, 0.0], [0.1, -1.7, 0.05], [0.1, -2.0, 0.05]]), radius: 0.06 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'cephalic-vein', label: 'Cephalic Vein', points: P([[0.35, -1.3, 0.4], [0.35, -1.7, 0.4], [0.35, -2.0, 0.4]]), radius: 0.075 * s, color: VEIN },
        { id: 'median-nerve', label: 'Median Nerve', points: P([[0.0, -1.3, 0.1], [0.0, -1.7, 0.1], [0.0, -2.0, 0.1]]), radius: 0.045 * s, color: NERVE, systemId: 'median-ulnar-nerves' },
      )
      break
    case 'metacarpus':
      structures.push(
        { id: 'medial-palmar-artery', label: 'Medial Palmar Artery', points: P([[0.12, -2.1, -0.2], [0.12, -2.8, -0.18], [0.12, -3.3, -0.15]]), radius: 0.06 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'medial-palmar-vein', label: 'Medial Palmar Vein', points: P([[-0.12, -2.1, -0.25], [-0.12, -2.8, -0.22], [-0.12, -3.3, -0.2]]), radius: 0.075 * s, color: VEIN },
        { id: 'dorsal-metacarpal-artery', label: 'Dorsal Metacarpal Artery', points: P([[0, -2.1, 0.35], [0, -2.8, 0.35], [0, -3.3, 0.3]]), radius: 0.05 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'medial-palmar-nerve', label: 'Medial Palmar Nerve', points: P([[0.05, -2.1, -0.05], [0.05, -2.8, -0.02], [0.05, -3.3, 0.0]]), radius: 0.045 * s, color: NERVE, systemId: 'median-ulnar-nerves' },
      )
      break
    case 'digits':
      structures.push(
        { id: 'palmar-digital-artery', label: 'Palmar Digital Artery', points: P([[0.1, -3.5, -0.18], [0.1, -4.4, -0.15], [0.1, -5.2, -0.1]]), radius: 0.055 * s, color: ARTERY, systemId: 'arterial-tree' },
        { id: 'palmar-digital-vein', label: 'Palmar Digital Vein', points: P([[-0.1, -3.5, -0.22], [-0.1, -4.4, -0.2], [-0.1, -5.2, -0.15]]), radius: 0.07 * s, color: VEIN },
        { id: 'palmar-digital-nerve', label: 'Palmar Digital Nerve', points: P([[0.0, -3.5, -0.05], [0.0, -4.4, 0.0], [0.0, -5.2, 0.05]]), radius: 0.045 * s, color: NERVE, systemId: 'median-ulnar-nerves' },
      )
      break
  }

  return structures
}

// --- Joint: a real articulation, not a dot ---------------------------------
// Translucent joint capsule around the articulation, a bone-coloured
// articular head inside it, and a ligament ring around the capsule.
function JointMesh({
  position,
  scale,
  selected,
  transparent,
  isolated,
  label,
  onClick,
}: {
  position: number[]
  scale: number
  selected: boolean
  transparent: boolean
  isolated: boolean
  label?: string
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const isActive = selected || hovered
  const opacity = transparent || isolated ? 0.15 : 1

  const capsuleMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#f39c12'),
        transparent: true,
        opacity: 0.35 * opacity,
        roughness: 0.4,
        metalness: 0.1,
        depthWrite: false,
        emissive: isActive ? new THREE.Color('#f39c12') : new THREE.Color(0),
        emissiveIntensity: isActive ? 0.4 : 0,
      }),
    [opacity, isActive],
  )
  const headMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#f5f0e8'),
        transparent: opacity < 1,
        opacity,
        roughness: 0.6,
        metalness: 0.1,
        emissive: isActive ? new THREE.Color('#f5f0e8') : new THREE.Color(0),
        emissiveIntensity: isActive ? 0.25 : 0,
      }),
    [opacity, isActive],
  )
  const ligamentMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#e67e22'),
        transparent: opacity < 1,
        opacity,
        roughness: 0.55,
        metalness: 0.1,
      }),
    [opacity],
  )
  const capsuleGeometry = React.useMemo(() => new THREE.SphereGeometry(0.5, 24, 18), [])
  const headGeometry = React.useMemo(() => new THREE.SphereGeometry(0.28, 18, 14), [])
  const ringGeometry = React.useMemo(() => new THREE.TorusGeometry(0.48, 0.055, 8, 28), [])

  return (
    <group
      position={position as [number, number, number]}
      scale={[scale, scale, scale]}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false) }}
    >
      {/* Translucent capsule, slightly flattened */}
      <mesh geometry={capsuleGeometry} material={capsuleMaterial} scale={[1, 0.85, 1]} />
      {/* Articular head inside the capsule */}
      <mesh geometry={headGeometry} material={headMaterial} />
      {/* Ligament ring around the capsule equator */}
      <mesh geometry={ringGeometry} material={ligamentMaterial} rotation={[Math.PI / 2, 0, 0]} />
      {label && (
        <>
          <Line
            points={[[0, 0.5, 0], [0, 0.85, 0]]}
            color="#ffffff"
            lineWidth={1}
            transparent
            opacity={0.55}
          />
          <Html
            position={[0, 0.9, 0]}
            zIndexRange={[100, 0]}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#fff',
              background: 'rgba(0,0,0,0.6)',
              padding: '1px 6px',
              borderRadius: '4px',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </Html>
        </>
      )}
    </group>
  )
}

// Anatomical structure mesh component
interface StructureMeshProps {
  structureId: string
  type: 'bone' | 'muscle' | 'landmark'
  position: number[]
  rotation?: number[]
  scale: number[]
  color?: string
  selected?: boolean
  highlighted?: boolean
  transparent?: boolean
  isolated?: boolean
  label?: string
  onClick: () => void
  onHover?: (hovered: boolean) => void
}

function StructureMesh({
  structureId,
  type,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  color,
  selected = false,
  highlighted = false,
  transparent = false,
  isolated = false,
  label,
  onClick,
  onHover,
}: StructureMeshProps) {
  const meshRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)
  // In "Find it" quiz mode the label is the most obvious thing to click.
  const findMode = useAppStore((s) => s.viewer.quiz3D.mode === 'find')

  // Determine material properties
  const isActive = selected || highlighted || hovered
  const opacity = transparent || (isolated && !selected && !highlighted) ? 0.15 : 1
  const baseColor = color || (type === 'bone' ? '#f5f0e8' : type === 'muscle' ? '#c0392b' : '#27ae60')

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle pulse for the selected structure — scales AROUND the base
      // scale. (Previously setScalar(1) replaced the non-uniform base
      // scale, so a selected long bone collapsed to a short fat spool.)
      const k = selected ? 1 + Math.sin(state.clock.getElapsedTime() * 3) * 0.02 : 1
      meshRef.current.scale.set(scale[0] * k, scale[1] * k, scale[2] * k)
    }
  })

  // Procedural anatomical shapes (see buildStructureParts above) — the
  // scapula is a flat triangular blade with a spine ridge, long bones have
  // flared ends, muscles are fusiform bellies with tendon ends.
  const parts = React.useMemo(
    () => buildStructureParts(structureId, type),
    [structureId, type],
  )

  // Per-type materials (anatomy-app look): bone is smooth matte, muscle
  // is a soft physical material with a sheen, landmarks stay flat green.
  const material = React.useMemo(() => {
    const common = {
      color: new THREE.Color(baseColor),
      transparent: opacity < 1,
      opacity,
      metalness: 0.1,
      emissive: isActive ? new THREE.Color(baseColor) : new THREE.Color(0),
      emissiveIntensity: isActive ? 0.3 : 0,
    }
    if (type === 'muscle') {
      return new THREE.MeshPhysicalMaterial({
        ...common,
        roughness: 0.75,
        sheen: 1,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color('#ff8a80'),
      })
    }
    return new THREE.MeshStandardMaterial({
      ...common,
      roughness: type === 'bone' ? 0.55 : 0.5,
    })
  }, [baseColor, opacity, isActive, type])

  return (
    <group
      ref={meshRef}
      position={position as [number, number, number]}
      rotation={rotation as [number, number, number]}
      scale={scale as [number, number, number]}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover?.(true) }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false); onHover?.(false) }}
    >
      {parts.map((part, i) => (
        <mesh
          key={i}
          geometry={part.geometry}
          material={material}
          position={part.position as [number, number, number] | undefined}
          rotation={part.rotation as [number, number, number] | undefined}
          scale={part.scale as [number, number, number] | undefined}
          castShadow
          receiveShadow
        />
      ))}
      {label && (
        <>
          <Line
            points={[[0, 1.5, 0], [0, 2.45, 0]]}
            color="#ffffff"
            lineWidth={1}
            transparent
            opacity={0.55}
          />
          <Html
            position={[0, 2.5, 0]}
            zIndexRange={[100, 0]}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#fff',
              background: 'rgba(0,0,0,0.6)',
              padding: '1px 6px',
              borderRadius: '4px',
              // In "Find it" mode the label answers with this structure
              // instead of letting the click fall through to whatever mesh
              // sits behind it. Otherwise labels stay click-through so
              // dragging the scene still works from anywhere.
              pointerEvents: findMode ? 'auto' : 'none',
              cursor: findMode ? 'pointer' : 'default',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              onClick={(e) => {
                if (!findMode) return
                e.stopPropagation()
                onClick()
              }}
            >
              {label}
            </span>
          </Html>
        </>
      )}
    </group>
  )
}

// --- Real scanned models -------------------------------------------------
// When a real scanned GLB exists for a (species, structure) pair (see
// src/data/realModels.ts), RealModelMesh loads it and renders the scan in
// the exact slot the procedural shape occupied. Otherwise — while it loads,
// if the file is missing, or if it fails to parse — it renders the
// procedural StructureMesh, so the viewer never goes blank and every
// region works with or without real models.
//
// Real scans arrive in millimetres (a dog scapula is 123 mm long), so the
// loaded scene is normalised: it is scaled so its longest dimension
// matches the procedural geometry's longest dimension, then the same
// position / rotation / scale the procedural mesh used are applied. That
// way a real bone drops into the existing layout with no table changes.

/** Longest dimension of the procedural geometry for a structure, in local
 *  geometry units (before the mesh scale). Matches buildStructureParts. */
function getProceduralLongestDim(
  structureId: string,
  type: 'bone' | 'muscle' | 'landmark',
): number {
  if (type === 'landmark') return 0.6
  if (type === 'bone') {
    if (structureId === 'scapula') return 2.6
    if (
      structureId.startsWith('carpal-') ||
      structureId === 'radial-carpal' ||
      structureId === 'intermediate-carpal' ||
      structureId === 'ulnar-carpal' ||
      structureId === 'accessory-carpal'
    ) {
      return 1.0
    }
    if (structureId.includes('sesamoid')) return 0.6
    return 3.0 // long bones: humerus, radius, ulna, metacarpals, phalanges
  }
  // muscle
  if (structureId === 'subscapularis') return 2.25
  return 2.3
}

interface RealModelMeshProps extends StructureMeshProps {
  species: SpeciesCategory
}

function RealModelMesh(props: RealModelMeshProps) {
  const { species, structureId, type } = props
  const asset = React.useMemo(
    () => getRealModelAsset(species, structureId),
    [species, structureId],
  )
  // The hook is safe to call with a null asset (reports "No asset").
  const { model, loading, error } = useAnatomicalModel(asset)
  const [hovered, setHovered] = useState(false)

  // No real model for this structure, still loading, or the file failed:
  // render the procedural shape (the fallback). The scene never goes blank.
  if (!asset || loading || error || !model) {
    return <StructureMesh {...props} />
  }

  const isActive = props.selected || props.highlighted || hovered
  const opacity =
    props.transparent || (props.isolated && !props.selected && !props.highlighted)
      ? 0.15
      : 1
  const baseColor =
    props.color ||
    (type === 'bone' ? '#f5f0e8' : type === 'muscle' ? '#c0392b' : '#27ae60')

  return (
    <RealModelScene
      scene={model.scene}
      structureId={structureId}
      type={type}
      position={props.position}
      rotation={props.rotation}
      scale={props.scale}
      baseColor={baseColor}
      opacity={opacity}
      isActive={isActive}
      label={props.label}
      onClick={props.onClick}
      onHover={(h) => {
        setHovered(h)
        props.onHover?.(h)
      }}
    />
  )
}

// The loaded-scan renderer, split out so the hooks above stay unconditional
// (RealModelMesh returns early for the procedural fallback).
function RealModelScene({
  scene,
  structureId,
  type,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  baseColor,
  opacity,
  isActive,
  label,
  onClick,
  onHover,
}: {
  scene: THREE.Group
  structureId: string
  type: 'bone' | 'muscle' | 'landmark'
  position: number[]
  rotation?: number[]
  scale: number[]
  baseColor: string
  opacity: number
  isActive: boolean
  label?: string
  onClick: () => void
  onHover?: (hovered: boolean) => void
}) {
  // Normalise the scan to the procedural slot: scale it so its longest
  // dimension matches the procedural geometry's longest dimension. The
  // loader already centred the scene at the origin, so scaling the wrapper
  // group scales it about its own centre.
  const normScale = React.useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const longest = Math.max(size.x, size.y, size.z)
    if (!longest || longest <= 0) return 1
    return getProceduralLongestDim(structureId, type) / longest
  }, [scene, structureId, type])

  // Re-orient a long bone's scan so its longest axis points along Z, the
  // axis the humerus/scapula scans already use and that renders correctly
  // with the procedural rotation/scale. Scans arrive in whatever axis the
  // source used: the radius/ulna scans are longest along Y, so the
  // procedural [PI/2, 0, 0] rotation swings them onto the depth axis and
  // the non-uniform procedural scale squashes them into a sliver. The
  // scapula (a flat blade, not a long bone) is left alone.
  const axisAlignRotation = React.useMemo((): [number, number, number] => {
    if (type !== 'bone') return [0, 0, 0]
    if (getProceduralLongestDim(structureId, type) !== 3.0) return [0, 0, 0]
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const longest = Math.max(size.x, size.y, size.z)
    if (!longest || longest <= 0) return [0, 0, 0]
    if (size.y === longest) return [Math.PI / 2, 0, 0] // Y -> Z
    if (size.x === longest) return [0, -Math.PI / 2, 0] // X -> Z
    return [0, 0, 0] // already longest along Z
  }, [scene, structureId, type])

  // For a real long-bone scan, ignore the procedural non-uniform scale.
  // That scale (e.g. [0.4, 2, 0.4]) is shaped for the procedural lathe:
  // it stretches the lathe's Y axis and squashes X/Z. Applied to a real
  // scan it distorts the true proportions — after the axis alignment the
  // bone's long axis sits on Z, so the 0.4 squash shortens it and the 2x
  // stretch fattens a short axis, leaving a short fat spool. A real scan
  // already has correct anatomy; it only needs the uniform normScale.
  const isLongBone = type === 'bone' && getProceduralLongestDim(structureId, type) === 3.0
  const effectiveScale: [number, number, number] = isLongBone
    ? [1, 1, 1]
    : (scale as [number, number, number])

  // A real long-bone scan must NOT get the procedural rotation. The
  // procedural rotation ([PI/2, 0, 0]) lays the lathe's Y axis onto Z, but
  // the axis alignment above already puts the scan's long axis on Z — so
  // applying the procedural rotation as well swings the scan onto the Y
  // axis: the humerus/radius/ulna rendered standing vertically, overlapping
  // the neighbouring regions, instead of lying along Z in their slot (at
  // default zoom a vertical scan reads as a smooth white cylinder). The
  // scapula is not a long bone, so its rotation is untouched.
  const effectiveRotation: [number, number, number] = isLongBone
    ? [0, 0, 0]
    : (rotation as [number, number, number])

  // In "Find it" quiz mode the label is the most obvious thing to click.
  const findMode = useAppStore((s) => s.viewer.quiz3D.mode === 'find')

  // Colour the scan like the procedural shape (bone / muscle colour, plus
  // the selection highlight and the transparent / isolated dimming). The
  // cached scene is rendered once per bone, so mutating its materials in
  // place is safe and idempotent.
  React.useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material as THREE.MeshStandardMaterial
        if (mat && 'color' in mat) {
          mat.color = new THREE.Color(baseColor)
          mat.transparent = opacity < 1
          mat.opacity = opacity
          mat.roughness = type === 'bone' ? 0.55 : type === 'muscle' ? 0.75 : 0.5
          mat.emissive = new THREE.Color(isActive ? baseColor : 0)
          mat.emissiveIntensity = isActive ? 0.3 : 0
        }
      }
    })
  }, [scene, baseColor, opacity, isActive])

  return (
    <group
      position={position as [number, number, number]}
      rotation={effectiveRotation}
      scale={effectiveScale}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover?.(true)
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        onHover?.(false)
      }}
    >
      <group scale={normScale} rotation={axisAlignRotation}>
        <primitive object={scene} />
      </group>
      {label && (
        <>
          <Line
            points={[[0, 1.5, 0], [0, 2.45, 0]]}
            color="#ffffff"
            lineWidth={1}
            transparent
            opacity={0.55}
          />
          <Html
            position={[0, 2.5, 0]}
            zIndexRange={[100, 0]}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#fff',
              background: 'rgba(0,0,0,0.6)',
              padding: '1px 6px',
              borderRadius: '4px',
              // In "Find it" mode the label answers with this structure
              // instead of letting the click fall through to whatever mesh
              // sits behind it. Otherwise labels stay click-through so
              // dragging the scene still works from anywhere.
              pointerEvents: findMode ? 'auto' : 'none',
              cursor: findMode ? 'pointer' : 'default',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              onClick={(e) => {
                if (!findMode) return
                e.stopPropagation()
                onClick()
              }}
            >
              {label}
            </span>
          </Html>
        </>
      )}
    </group>
  )
}

// Muscle origin / insertion markers. The muscle JSONs carry origin and
// insertion as text (no 3D coordinates), so the markers sit at the two
// ends of each fusiform belly in world space: amber = origin (proximal
// end), teal = insertion (distal end).
function AttachmentMarkers({
  muscles,
  explodeFactor,
  hiddenStructures,
}: {
  muscles: { id: string; position: number[]; rotation: number[]; scale: number[] }[]
  explodeFactor: number
  hiddenStructures: string[]
}) {
  // Unit spheres: each marker is scaled to its own muscle below, so a
  // marker never dwarfs a small muscle (the old fixed 0.09 radius was ~90%
  // of a small belly's width).
  const originGeo = React.useMemo(() => new THREE.SphereGeometry(1, 12, 12), [])
  const insertionGeo = React.useMemo(() => new THREE.SphereGeometry(1, 12, 12), [])
  const originMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f39c12', emissive: '#f39c12', emissiveIntensity: 0.4, roughness: 0.4 }),
    [],
  )
  const insertionMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1abc9c', emissive: '#1abc9c', emissiveIntensity: 0.4, roughness: 0.4 }),
    [],
  )

  const markers = React.useMemo(() => {
    const out: { position: [number, number, number]; kind: 'origin' | 'insertion'; radius: number }[] = []
    for (const m of muscles) {
      if (hiddenStructures.includes(m.id)) continue
      const pos = new THREE.Vector3(m.position[0], m.position[1], m.position[2])
      const e = new THREE.Euler(m.rotation[0], m.rotation[1], m.rotation[2])
      const off = explodeOffset(m.position as [number, number, number], explodeFactor)
      const offV = new THREE.Vector3(off[0], off[1], off[2])
      // ~30% of the belly radius (the fusiform belly is 0.4 * scale[0] at
      // its widest), floored so the smallest muscles still get a dot.
      const radius = Math.max(0.035, 0.3 * 0.4 * m.scale[0])
      for (const [kind, y] of [['origin', 1.15], ['insertion', -1.15]] as const) {
        const v = new THREE.Vector3(0, y * m.scale[1], 0).applyEuler(e).add(pos).add(offV)
        out.push({ position: [v.x, v.y, v.z], kind, radius })
      }
    }
    return out
  }, [muscles, explodeFactor, hiddenStructures])

  return (
    <group name="attachments">
      {markers.map((mk, i) => (
        <mesh
          key={i}
          geometry={mk.kind === 'origin' ? originGeo : insertionGeo}
          material={mk.kind === 'origin' ? originMat : insertionMat}
          position={mk.position}
          scale={mk.radius}
        />
      ))}
    </group>
  )
}

// Thoracic Limb Model Component
function ThoracicLimbModel({
  species,
  region,
  selectedStructure,
  highlightedStructure = null,
  isolatedStructure,
  transparentStructures,
  hiddenStructures,
  activeLayers,
  labelsVisible,
  xrayMode,
  explodeFactor,
  dissectTool,
  quiz3D,
  showAttachments,
}: {
  species: SpeciesCategory | null
  region: string | null
  selectedStructure: string | null
  highlightedStructure?: string | null
  isolatedStructure: string | null
  transparentStructures: string[]
  hiddenStructures: string[]
  activeLayers: LayerType[]
  labelsVisible: boolean
  xrayMode: boolean
  explodeFactor: number
  dissectTool: 'select' | 'hide' | 'fade'
  quiz3D: { mode: 'find' | 'identify' | null; targetId: string | null }
  showAttachments: boolean
}) {
  if (!species || !region) return null

  // Define bone structures for the selected region (simplified - in production load from GLB)
  const boneStructures = getBoneStructures(species, region)
  const muscleStructures = getMuscleStructures(species, region)
  // Memoize the tube lists so TubeMesh geometries are built once per
  // species/region instead of on every parent render.
  const tendonStructures = React.useMemo(() => getTendonStructures(species, region), [species, region])
  const vesselStructures = React.useMemo(() => getVesselStructures(species, region), [species, region])

  // X-ray mode: everything except the selected structure fades to 0.15
  // (reuses the isolation dimming path). Without a selection it is a no-op.
  const dimmed = (id: string) =>
    (!!isolatedStructure && isolatedStructure !== id) ||
    (!!xrayMode && !!selectedStructure && selectedStructure !== id)

  // One click path for every structure in the scene. In "Find it" quiz
  // mode a click is an answer, not a selection. In dissect mode a click
  // hides / fades instead of selecting. Otherwise it selects as before.
  const handleStructureClick = (id: string, type: 'bone' | 'muscle') => {
    const store = useAppStore.getState()
    if (quiz3D.mode === 'find') {
      store.answerQuiz3D(id)
      return
    }
    if (dissectTool === 'hide') {
      store.toggleHiddenStructure(id)
      return
    }
    if (dissectTool === 'fade') {
      store.toggleTransparentStructure(id)
      return
    }
    store.selectStructure(id, type)
  }

  // In "Find it" mode a click answers with answerId when given (a tendon
  // is part of its muscle, so clicking it answers with the muscle).
  const handleTubeClick = (id: string, fallback: () => void, answerId?: string) => {
    const store = useAppStore.getState()
    if (quiz3D.mode === 'find') {
      store.answerQuiz3D(answerId ?? id)
      return
    }
    if (dissectTool === 'hide') {
      store.toggleHiddenStructure(id)
      return
    }
    if (dissectTool === 'fade') {
      store.toggleTransparentStructure(id)
      return
    }
    fallback()
  }

  const addExplode = (pos: number[]): [number, number, number] => {
    const off = explodeOffset(pos as [number, number, number], explodeFactor)
    return [pos[0] + off[0], pos[1] + off[1], pos[2] + off[2]]
  }

  return (
    <group name="thoracic-limb">
      {/* Bones Layer — real scanned GLB when one exists for this
          species/bone (see src/data/realModels.ts), otherwise the
          procedural shape. RealModelMesh falls back automatically. */}
      {activeLayers.includes('bones') && (
        <group name="bones">
          {boneStructures.filter((b) => !hiddenStructures.includes(b.id)).map((bone) => (
            <RealModelMesh
              key={bone.id}
              species={species}
              structureId={bone.id}
              type="bone"
              position={addExplode(bone.position)}
              rotation={bone.rotation}
              scale={bone.scale}
              color={bone.color}
              selected={selectedStructure === bone.id && !highlightedStructure}
              highlighted={highlightedStructure === bone.id}
              transparent={transparentStructures.includes(bone.id)}
              isolated={dimmed(bone.id)}
              label={labelsVisible ? bone.label : undefined}
              onClick={() => handleStructureClick(bone.id, 'bone')}
            />
          ))}
        </group>
      )}

      {/* Muscles Layer */}
      {activeLayers.includes('muscles') && (
        <group name="muscles">
          {muscleStructures.filter((m) => !hiddenStructures.includes(m.id)).map((muscle) => (
            <RealModelMesh
              key={muscle.id}
              species={species}
              structureId={muscle.id}
              type="muscle"
              position={addExplode(muscle.position)}
              rotation={muscle.rotation}
              scale={muscle.scale}
              color={muscle.color}
              selected={selectedStructure === muscle.id && !highlightedStructure}
              highlighted={highlightedStructure === muscle.id}
              transparent={transparentStructures.includes(muscle.id)}
              isolated={dimmed(muscle.id)}
              label={labelsVisible ? muscle.label : undefined}
              onClick={() => handleStructureClick(muscle.id, 'muscle')}
            />
          ))}
          {showAttachments && (
            <AttachmentMarkers
              muscles={muscleStructures}
              explodeFactor={explodeFactor}
              hiddenStructures={hiddenStructures}
            />
          )}
        </group>
      )}

      {/* Tendons Layer */}
      {activeLayers.includes('tendons') && (
        <group name="tendons">
          {tendonStructures.filter((t) => !hiddenStructures.includes(t.id)).map((tendon, i) => (
            <group key={`${region}-${tendon.id}`} position={addExplode(tendon.points[Math.floor(tendon.points.length / 2)])}>
              <TubeMesh
                structure={tendon}
                index={i}
                selected={selectedStructure === tendon.id && !highlightedStructure}
                transparent={transparentStructures.includes(tendon.id)}
                isolated={dimmed(tendon.id)}
                labelsVisible={labelsVisible}
                onClick={() =>
                  handleTubeClick(
                    tendon.id,
                    () => {
                      // A tendon opens its parent muscle's detail panel.
                      if (tendon.muscleId) {
                        useAppStore.getState().selectStructure(tendon.muscleId, 'muscle')
                      }
                    },
                    tendon.muscleId,
                  )
                }
              />
            </group>
          ))}
        </group>
      )}

      {/* Nerves & Vessels Layer */}
      {activeLayers.includes('neurovascular') && (
        <group name="neurovascular">
          {vesselStructures.filter((v) => !hiddenStructures.includes(v.id)).map((vessel, i) => (
            <group key={`${region}-${vessel.id}`} position={addExplode(vessel.points[Math.floor(vessel.points.length / 2)])}>
              <TubeMesh
                structure={vessel}
                // +10 so vessel labels use different stagger bands than the
                // tendon labels (the two lists have separate indices).
                index={i + 10}
                selected={selectedStructure === vessel.id && !highlightedStructure}
                transparent={transparentStructures.includes(vessel.id)}
                isolated={dimmed(vessel.id)}
                labelsVisible={labelsVisible}
                onClick={() =>
                  handleTubeClick(vessel.id, () => {
                    // Arteries/nerves open the matching textbook system item.
                    if (vessel.systemId) {
                      useAppStore.getState().selectSystemItem(vessel.systemId)
                    }
                  })
                }
              />
            </group>
          ))}
        </group>
      )}

      {/* Joints Layer — real articulations: translucent capsule + articular
          head + ligament ring, not marker dots. */}
      {activeLayers.includes('joints') && (
        <group name="joints">
          {getJointStructures(species, region).filter((j) => !hiddenStructures.includes(j.id)).map((joint) => (
            <JointMesh
              key={joint.id}
              position={addExplode(joint.position)}
              scale={getSpeciesScale(species)}
              selected={selectedStructure === joint.id && !highlightedStructure}
              transparent={transparentStructures.includes(joint.id)}
              isolated={dimmed(joint.id)}
              label={labelsVisible ? joint.label : undefined}
              onClick={() =>
                handleTubeClick(joint.id, () => {
                  // Open the textbook joint detail (systems.ts) for this joint.
                  const systemId = JOINT_SYSTEM_MAP[joint.id]
                  if (systemId) {
                    useAppStore.getState().selectSystemItem(systemId)
                  } else {
                    useAppStore.getState().setSelectedLandmark(joint.id)
                  }
                })
              }
            />
          ))}
        </group>
      )}
    </group>
  )
}

// Mock data generators - in production these would come from loaded GLB models
function getBoneStructures(species: SpeciesCategory, region: string) {
  const structures = []

  // Species-specific positioning and scaling
  const speciesScale = getSpeciesScale(species)

  switch (region) {
    case 'shoulder':
      structures.push(
        { id: 'scapula', position: [0, 1.5, 0], rotation: [0, Math.PI / 4, 0], scale: [1.3 * speciesScale, 1.2 * speciesScale, 1.2 * speciesScale], color: '#f5f0e8', label: 'Scapula' },
      )
      break
    case 'brachium':
      structures.push(
        { id: 'humerus', position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0], scale: [0.6 * speciesScale, 2.5 * speciesScale, 0.6 * speciesScale], color: '#f5f0e8', label: 'Humerus' },
      )
      break
    case 'antebrachium':
      structures.push(
        { id: 'radius', position: [0.3 * speciesScale, -0.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [0.4 * speciesScale, 2 * speciesScale, 0.4 * speciesScale], color: '#f5f0e8', label: 'Radius' },
        { id: 'ulna', position: [-0.3 * speciesScale, -0.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [0.35 * speciesScale, 2.2 * speciesScale, 0.35 * speciesScale], color: '#e8e0d8', label: 'Ulna' },
      )
      break
    case 'carpus':
      // Carpal bones in two rows
      const carpalPositions = [
        { id: 'radial-carpal', pos: [0.4 * speciesScale, -1.5, 0.2 * speciesScale], label: 'Radial Carpal' },
        { id: 'intermediate-carpal', pos: [0, -1.5, 0.3 * speciesScale], label: 'Intermediate Carpal' },
        { id: 'ulnar-carpal', pos: [-0.4 * speciesScale, -1.5, 0.2 * speciesScale], label: 'Ulnar Carpal' },
        { id: 'accessory-carpal', pos: [-0.6 * speciesScale, -1.3, -0.2 * speciesScale], label: 'Accessory Carpal' },
        { id: 'carpal-1', pos: [0.5 * speciesScale, -1.8, 0], label: 'Carpal I' },
        { id: 'carpal-2', pos: [0.2 * speciesScale, -1.8, 0.1 * speciesScale], label: 'Carpal II' },
        { id: 'carpal-3', pos: [-0.1 * speciesScale, -1.8, 0.1 * speciesScale], label: 'Carpal III' },
        { id: 'carpal-4', pos: [-0.4 * speciesScale, -1.8, 0], label: 'Carpal IV' },
      ]
      carpalPositions.forEach(c => {
        structures.push({ ...c, position: c.pos, rotation: [0, 0, 0], scale: [0.3 * speciesScale, 0.3 * speciesScale, 0.3 * speciesScale], color: '#f5f0e8' })
      })
      break
    case 'metacarpus':
      const mcPositions = [
        { id: 'metacarpal-3', pos: [0, -2.5, 0], scale: [0.5 * speciesScale, 3 * speciesScale, 0.5 * speciesScale], label: 'MC III' },
        { id: 'metacarpal-4', pos: [0.6 * speciesScale, -2.5, 0], scale: [0.4 * speciesScale, 2.8 * speciesScale, 0.4 * speciesScale], label: 'MC IV' },
        { id: 'metacarpal-2', pos: [-0.8 * speciesScale, -2.2, 0], scale: [0.2 * speciesScale, 1.5 * speciesScale, 0.2 * speciesScale], label: 'MC II' },
        { id: 'metacarpal-5', pos: [1.0 * speciesScale, -2.2, 0], scale: [0.2 * speciesScale, 1.5 * speciesScale, 0.2 * speciesScale], label: 'MC V' },
      ]
      mcPositions.forEach(m => {
        structures.push({ ...m, position: m.pos, rotation: [Math.PI / 2, 0, 0], color: '#f5f0e8' })
      })
      break
    case 'digits':
      const phalanxPositions = [
        { id: 'proximal-phalanx-3', pos: [0, -3.8, 0], scale: [0.4 * speciesScale, 1.2 * speciesScale, 0.4 * speciesScale], label: 'Proximal Phalanx' },
        { id: 'middle-phalanx-3', pos: [0, -4.7, 0], scale: [0.35 * speciesScale, 0.9 * speciesScale, 0.35 * speciesScale], label: 'Middle Phalanx' },
        { id: 'distal-phalanx-3', pos: [0, -5.3, 0], scale: [0.4 * speciesScale, 0.7 * speciesScale, 0.3 * speciesScale], label: 'Distal Phalanx' },
        { id: 'proximal-sesamoids', pos: [0.3 * speciesScale, -3.5, -0.2 * speciesScale], scale: [0.15 * speciesScale, 0.15 * speciesScale, 0.15 * speciesScale], label: 'Prox. Sesamoid' },
        { id: 'distal-sesamoids', pos: [0, -5.5, 0], scale: [0.12 * speciesScale, 0.12 * speciesScale, 0.12 * speciesScale], label: 'Dist. Sesamoid' },
      ]
      phalanxPositions.forEach(p => {
        structures.push({ ...p, position: p.pos, rotation: [Math.PI / 2, 0, 0], color: '#f5f0e8' })
      })
      break
  }

  return structures
}

function getMuscleStructures(species: SpeciesCategory, region: string) {
  const structures = []
  const speciesScale = getSpeciesScale(species)

  switch (region) {
    case 'shoulder':
      structures.push(
        { id: 'supraspinatus', position: [-0.5 * speciesScale, 2, 0.5 * speciesScale], rotation: [0, -Math.PI / 6, 0], scale: [0.6 * speciesScale, 0.8 * speciesScale, 0.4 * speciesScale], color: '#c0392b', label: 'Supraspinatus' },
        { id: 'infraspinatus', position: [0.5 * speciesScale, 2, 0.5 * speciesScale], rotation: [0, Math.PI / 6, 0], scale: [0.7 * speciesScale, 1 * speciesScale, 0.4 * speciesScale], color: '#c0392b', label: 'Infraspinatus' },
        { id: 'subscapularis', position: [0, 2, -0.5 * speciesScale], rotation: [0, 0, 0], scale: [1 * speciesScale, 0.8 * speciesScale, 1 * speciesScale], color: '#c0392b', label: 'Subscapularis' },
        { id: 'deltoideus', position: [0.8 * speciesScale, 1.5, 0], rotation: [Math.PI / 4, 0, 0], scale: [0.5 * speciesScale, 1.2 * speciesScale, 0.4 * speciesScale], color: '#c0392b', label: 'Deltoideus' },
      )
      break
    case 'brachium':
      structures.push(
        { id: 'biceps-brachii', position: [0.2 * speciesScale, 0.5, 0], rotation: [Math.PI / 2, 0, 0], scale: [0.3 * speciesScale, 1.5 * speciesScale, 0.3 * speciesScale], color: '#c0392b', label: 'Biceps Brachii' },
        { id: 'triceps-brachii', position: [-0.3 * speciesScale, 0, 0], rotation: [Math.PI / 2, 0, 0], scale: [0.5 * speciesScale, 2 * speciesScale, 0.4 * speciesScale], color: '#c0392b', label: 'Triceps Brachii' },
        { id: 'brachialis', position: [0, 0, 0.3 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.3 * speciesScale, 1.3 * speciesScale, 0.3 * speciesScale], color: '#c0392b', label: 'Brachialis' },
      )
      break
    case 'antebrachium':
      structures.push(
        { id: 'extensor-carpi-radialis', position: [0.4 * speciesScale, -0.5, 0.2 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.25 * speciesScale, 1.5 * speciesScale, 0.25 * speciesScale], color: '#c0392b', label: 'Ext. Carpi Radialis' },
        { id: 'common-digital-extensor', position: [0, -0.5, 0.3 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.2 * speciesScale, 1.8 * speciesScale, 0.2 * speciesScale], color: '#c0392b', label: 'Common Dig. Ext.' },
        { id: 'flexor-carpi-radialis', position: [0.3 * speciesScale, -0.5, -0.2 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.2 * speciesScale, 1.5 * speciesScale, 0.2 * speciesScale], color: '#c0392b', label: 'Flex. Carpi Radialis' },
        { id: 'superficial-digital-flexor', position: [-0.2 * speciesScale, -0.5, -0.3 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.25 * speciesScale, 1.8 * speciesScale, 0.25 * speciesScale], color: '#c0392b', label: 'Sup. Dig. Flexor' },
        { id: 'deep-digital-flexor', position: [-0.4 * speciesScale, -0.5, -0.1 * speciesScale], rotation: [Math.PI / 2, 0, 0], scale: [0.2 * speciesScale, 2 * speciesScale, 0.2 * speciesScale], color: '#c0392b', label: 'Deep Dig. Flexor' },
      )
      break
  }

  return structures
}

function getJointStructures(_species: SpeciesCategory, region: string) {
  const structures = []

  switch (region) {
    case 'shoulder':
      structures.push(
        { id: 'shoulder-joint', position: [0, 0.5, 0], label: 'Shoulder Joint' },
      )
      break
    case 'brachium':
      structures.push(
        { id: 'elbow-joint', position: [0, -1.2, 0], label: 'Elbow Joint' },
      )
      break
    case 'antebrachium':
      // No joint spheres here: the proximal/distal radioulnar articulations
      // have no systems.ts entry (the elbow-joint entry covers the
      // radioulnar articulations in the textbook).
      break
    case 'carpus':
      structures.push(
        { id: 'radiocarpal', position: [0, -1.2, 0], label: 'Radiocarpal Joint' },
        { id: 'intercarpal', position: [0, -1.65, 0], label: 'Intercarpal Joints' },
      )
      break
    case 'metacarpus':
      structures.push(
        { id: 'carpometacarpal', position: [0, -2.1, 0], label: 'Carpometacarpal' },
      )
      break
    case 'digits':
      structures.push(
        { id: 'fetlock', position: [0, -3.5, 0], label: 'Fetlock (MCP)' },
        { id: 'pastern', position: [0, -4.3, 0], label: 'Pastern (PIP)' },
        { id: 'coffin', position: [0, -5.1, 0], label: 'Coffin (DIP)' },
      )
      break
  }

  return structures
}

function getSpeciesScale(species: SpeciesCategory): number {
  const scales: Record<SpeciesCategory, number> = {
    equine: 1.0,
    bovine: 0.9,
    buffalo: 0.95,
    ovine: 0.5,
    caprine: 0.5,
    camelid: 0.85,
    canine: 0.4,
    porcine: 0.45,
  }
  return scales[species] || 1
}

// Camera Controller — anatomy-app behaviour: every camera move is ONE
// eased tween (view preset, fly-to a structure, or home). Between moves
// the camera is fully free: OrbitControls owns it and this controller does
// not touch it, so orbiting is never fought. Any user drag cancels a
// running tween.
type OrbitControlsLike = {
  target: THREE.Vector3
  update: () => void
  addEventListener: (type: string, cb: () => void) => void
  removeEventListener: (type: string, cb: () => void) => void
}

function CameraController() {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsLike | null
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)
  const cameraCommand = useAppStore((s) => s.viewer.cameraCommand)
  const tweenRef = useRef<{
    fromPos: THREE.Vector3
    toPos: THREE.Vector3
    fromTarget: THREE.Vector3
    toTarget: THREE.Vector3
    fromFov: number
    toFov: number
    start: number
    dur: number
  } | null>(null)
  const lastNonceRef = useRef(0)

  // A user drag cancels any running tween.
  useEffect(() => {
    if (!controls) return
    const cancel = () => {
      tweenRef.current = null
    }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [controls])

  // Start a tween when a new camera command arrives.
  useEffect(() => {
    if (!cameraCommand || cameraCommand.nonce === lastNonceRef.current) return
    lastNonceRef.current = cameraCommand.nonce
    const state = useAppStore.getState().viewer
    const startTween = (toPos: THREE.Vector3, toTarget: THREE.Vector3, toFov: number) => {
      tweenRef.current = {
        fromPos: camera.position.clone(),
        toPos,
        fromTarget: controls ? controls.target.clone() : new THREE.Vector3(0, 0.3, 0),
        toTarget,
        fromFov: 'fov' in camera ? (camera as THREE.PerspectiveCamera).fov : 35,
        toFov,
        start: performance.now(),
        dur: 900,
      }
    }
    // For a 'focus' command, fly toward the requested structure — looked
    // up in ANY region, not just the current one. The sidebar lists every
    // region, so a click usually targets a structure from another region;
    // the old lookup returned null and the camera silently fell through to
    // the region view preset, so fly-to looked like it never happened.
    if (cameraCommand.kind === 'focus' && cameraCommand.structureId && state.selectedSpecies) {
      const info = findStructureWorldInfo(state.selectedSpecies, cameraCommand.structureId)
      if (info) {
        const target = new THREE.Vector3(info.position[0], info.position[1], info.position[2])
        const anchor = controls ? controls.target.clone() : target
        const dir = camera.position.clone().sub(anchor)
        if (dir.lengthSq() < 0.01) dir.set(1, 0.25, 0.6)
        dir.normalize()
        // Frame the whole structure with margin. The old size*1.7 at fov 32
        // filled the viewport with the bone (scapula/phalanx close-ups).
        const dist = THREE.MathUtils.clamp(info.size * 2.6, 3.5, 9)
        startTween(target.clone().add(dir.multiplyScalar(dist)), target, 35)
        return
      }
    }
    // 'home' fits the camera to the content actually rendered right now
    // (the selected region only — the old fixed whole-limb framing left a
    // single region ~200 px tall, and Reset just repeated it). Falls back
    // to the fixed whole-limb view when nothing is rendered yet.
    if (cameraCommand.kind === 'home') {
      const fit = fitContent(camera, controls, scene, size)
      if (fit) {
        startTween(fit.position, fit.target, fit.fov)
        return
      }
      startTween(
        new THREE.Vector3(...HOME_VIEW.position),
        new THREE.Vector3(...HOME_VIEW.target),
        HOME_VIEW.fov,
      )
      return
    }
    // View preset / home: use the requested view when the region supports
    // it, else the region's first view.
    const regionViews = state.selectedRegion ? REGION_VIEWS[state.selectedRegion] : undefined
    const want = cameraCommand.kind === 'view' && cameraCommand.view ? cameraCommand.view : 'lateral'
    const targetView = regionViews ? (regionViews.includes(want) ? want : regionViews[0] || want) : want
    const cfg = ANATOMICAL_VIEWS[targetView]
    if (cfg) {
      startTween(new THREE.Vector3(...cfg.position), new THREE.Vector3(...cfg.target), cfg.fov)
    }
  }, [cameraCommand, camera, controls, scene, size])

  useFrame(() => {
    // Self-healing camera: if a bad command ever leaves the camera with a
    // non-finite position/target, or pointing far away from the limb, snap
    // back to the home view instead of staying on a blank black viewer.
    // (Reset/Fly To could not recover the blank viewer because they went
    // through the same broken cross-region path; this guard repairs any bad
    // state within one frame, whatever caused it.)
    if (
      !Number.isFinite(camera.position.x) ||
      !Number.isFinite(camera.position.y) ||
      !Number.isFinite(camera.position.z)
    ) {
      camera.position.set(...HOME_VIEW.position)
      if (controls) {
        controls.target.set(...HOME_VIEW.target)
        controls.update()
      }
      tweenRef.current = null
      return
    }
    if (controls) {
      const t = controls.target
      if (!Number.isFinite(t.x) || !Number.isFinite(t.y) || !Number.isFinite(t.z)) {
        controls.target.set(...HOME_VIEW.target)
        controls.update()
        tweenRef.current = null
        return
      }
      // The limb spans y +3.2..-5.5 and x/z within ~±4. A target far outside
      // that means the camera is looking at empty space.
      if (Math.abs(t.x) > 12 || t.y > 8 || t.y < -10 || Math.abs(t.z) > 12) {
        tweenRef.current = null
        camera.position.set(...HOME_VIEW.position)
        controls.target.set(...HOME_VIEW.target)
        if ('fov' in camera) {
          ;(camera as THREE.PerspectiveCamera).fov = HOME_VIEW.fov
          camera.updateProjectionMatrix()
        }
        controls.update()
        return
      }
    }
    const tween = tweenRef.current
    if (!tween) return
    const t = Math.min(1, (performance.now() - tween.start) / tween.dur)
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    camera.position.lerpVectors(tween.fromPos, tween.toPos, e)
    if (controls) {
      controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e)
      controls.update()
    } else {
      camera.lookAt(tween.toTarget)
    }
    if ('fov' in camera) {
      const persp = camera as THREE.PerspectiveCamera
      persp.fov = THREE.MathUtils.lerp(tween.fromFov, tween.toFov, e)
      persp.updateProjectionMatrix()
    }
    if (t >= 1) tweenRef.current = null
  })

  return null
}

// Applies guided-tour steps: each step sets species, region and view, then
// flies to its structure and opens the detail panel.
function TourApplier() {
  const activeTour = useAppStore((s) => s.viewer.activeTour)
  const tourStep = useAppStore((s) => s.viewer.tourStep)

  useEffect(() => {
    if (!activeTour) return
    const tour = TOURS.find((t) => t.id === activeTour)
    if (!tour) return
    const step = tour.steps[tourStep]
    if (!step) {
      useAppStore.getState().exitTour()
      return
    }
    const store = useAppStore.getState()
    // A tour step does not own a species: follow the species the user
    // already picked (default equine). Steps used to hardcode 'equine', so
    // every tour step said "Horse" even with Dog selected.
    store.setSelectedSpecies(step.species ?? store.viewer.selectedSpecies ?? 'equine')
    store.setSelectedRegion(step.region)
    store.setCurrentView(step.view)
    if (step.structureId) {
      if (step.structureType === 'joint') {
        const systemId = JOINT_SYSTEM_MAP[step.structureId] ?? step.structureId
        store.selectSystemItem(systemId)
      } else {
        store.selectStructure(step.structureId, step.structureType ?? 'bone')
      }
    }
  }, [activeTour, tourStep])

  return null
}

export function ViewerArea() {
  const {
    viewer,
    setCurrentView,
    nextTourStep,
    prevTourStep,
    exitTour,
    clearQuiz3D,
  } = useAppStore()

  const { activeLayers, labelsVisible } = viewer
  const activeTour = viewer.activeTour ? TOURS.find((t) => t.id === viewer.activeTour) : undefined
  const tourStep = activeTour?.steps[viewer.tourStep]

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="viewer-area">
        <LoadingOverlay message="Initializing 3D viewer..." />
      </div>
    )
  }

  if (!viewer.selectedSpecies) {
    return (
      <div className="viewer-area">
        <div className="empty-state">
          <div className="empty-state-icon">🦴</div>
          <h2 className="empty-state-title">Select a Species</h2>
          <p className="empty-state-text">
            Choose a species from the sidebar to begin exploring the thoracic limb anatomy.
            Each species has unique anatomical features and variations.
          </p>
        </div>
      </div>
    )
  }

  const availableViews = viewer.selectedRegion
    ? REGION_VIEWS[viewer.selectedRegion] || REGION_VIEWS.default
    : REGION_VIEWS.default

  // Quiz / tour banners live in a normal-flow strip above the canvas, never
  // as absolute overlays: the overlay banners never rendered live, and the
  // overlay ViewerControls sat below the fold.
  const showTopStrip = viewer.quiz3D.mode === 'find' || !!(activeTour && tourStep)

  return (
    <div className="viewer-area">
      {showTopStrip && (
        <div className="viewer-top-strip">
          {viewer.quiz3D.mode === 'find' && (
            <div className="quiz3d-banner" role="status">
              <span>
                Find it in 3D: <strong>{viewer.quiz3D.targetLabel ?? viewer.quiz3D.targetId ?? '…'}</strong> — click it in the viewer
              </span>
              {viewer.quiz3D.lastAnswer && (
                <span style={{ color: viewer.quiz3D.lastAnswer.correct ? '#2ecc71' : '#e74c3c', fontWeight: 700 }}>
                  {viewer.quiz3D.lastAnswer.correct ? 'Correct!' : 'Not that one — try again'}
                </span>
              )}
              <button className="btn btn-ghost btn-sm" onClick={clearQuiz3D}>Exit</button>
            </div>
          )}
          {activeTour && tourStep && (
            <div className="tour-bar" role="status">
              <div style={{ flex: 1 }}>
                <strong>{activeTour.title}</strong>
                <span style={{ marginLeft: '8px', color: 'var(--color-text-muted)' }}>
                  Step {viewer.tourStep + 1} of {activeTour.steps.length}
                </span>
                <div style={{ marginTop: '4px' }}>{tourStep.note}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={prevTourStep} disabled={viewer.tourStep === 0}>
                Previous
              </button>
              <button className="btn btn-primary btn-sm" onClick={nextTourStep}>
                {viewer.tourStep === activeTour.steps.length - 1 ? 'Finish' : 'Next'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={exitTour}>Exit tour</button>
            </div>
          )}
        </div>
      )}
      <div className="viewer-canvas-wrap">
      <Canvas
        camera={{ position: [0, 1.2, 9], fov: 40 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }}
        shadows={true}
        performance={{ min: 0.5, max: 2 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x0d0d1a, 1)
        }}
      >
        <color attach="background" args={[0x0d0d1a]} />
        <fog attach="fog" args={[0x0d0d1a, 10, 50]} />

        {/* Image-based lighting from a studio environment, with plain
            lights as the fallback (the preset fetches an HDR from a CDN —
            see EnvErrorBoundary). */}
        <EnvErrorBoundary>
          <Suspense fallback={null}>
            <Environment preset="city" />
          </Suspense>
        </EnvErrorBoundary>
        <ambientLight intensity={0.3} />
        <hemisphereLight args={['#ffffff', '#1a1a2e', 0.4]} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={50}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        <directionalLight position={[-5, 5, -5]} intensity={0.8} />

        {/* Ground disc + grid */}
        <mesh position={[0, -6.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[12, 48]} />
          <meshStandardMaterial color="#141428" roughness={0.9} metalness={0} />
        </mesh>
        <primitive object={new THREE.GridHelper(20, 1, 0x333344, 0x222233)} position={[0, -6, 0] as const} />
        <ContactShadows position={[0, -6, 0]} opacity={0.3} scale={20} blur={2} />

        <ThoracicLimbModel
          species={viewer.selectedSpecies}
          region={viewer.selectedRegion}
          selectedStructure={viewer.selectedStructure}
          isolatedStructure={viewer.isolatedStructure}
          transparentStructures={viewer.transparentStructures}
          hiddenStructures={viewer.hiddenStructures}
          activeLayers={activeLayers}
          labelsVisible={labelsVisible}
          xrayMode={viewer.xrayMode}
          explodeFactor={viewer.explodeFactor}
          dissectTool={viewer.dissectTool}
          quiz3D={viewer.quiz3D}
          showAttachments={viewer.showAttachments}
        />

        <CameraController />
        <TourApplier />
        <OrbitControls
          makeDefault
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={30}
          target={[0, 1.2, 0]}
        />
      </Canvas>

      {/* Species picked but no region: the scene is empty (ThoracicLimbModel
          renders nothing without a region), so say so instead of showing a
          blank dark viewer that looks like broken 3D. */}
      {!viewer.selectedRegion && (
        <div
          className="empty-state"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            background: 'transparent',
          }}
        >
          <div className="empty-state-icon">🦴</div>
          <h2 className="empty-state-title">Select a Region</h2>
          <p className="empty-state-text">
            Pick a region in the sidebar (Shoulder, Brachium, Carpus…) to see its bones in 3D.
          </p>
        </div>
      )}

      <LayerControls activeLayers={activeLayers} />
      </div>

      <ViewerControls
        currentView={viewer.currentView}
        onViewChange={setCurrentView}
        availableViews={availableViews}
      />
    </div>
  )
}