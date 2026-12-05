import React, { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { useAppStore } from '../store/appStore'
import { AnatomicalView, LayerType, SpeciesCategory } from '../types/anatomy'
import { ViewerControls } from './ViewerControls'
import { LayerControls } from './LayerControls'
import { LoadingOverlay } from './LoadingOverlay'

// Predefined camera positions for anatomical views
const ANATOMICAL_VIEWS: Record<AnatomicalView, { position: [number, number, number]; target: [number, number, number]; fov: number }> = {
  cranial: { position: [0, 0, 8] as const, target: [0, 0, 0] as const, fov: 35 },
  caudal: { position: [0, 0, -8] as const, target: [0, 0, 0] as const, fov: 35 },
  medial: { position: [-8, 0, 0] as const, target: [0, 0, 0] as const, fov: 35 },
  lateral: { position: [8, 0, 0] as const, target: [0, 0, 0] as const, fov: 35 },
  dorsal: { position: [0, 8, 0] as const, target: [0, 0, 0] as const, fov: 35 },
  palmar: { position: [0, -8, 0] as const, target: [0, 0, 0] as const, fov: 35 },
  proximal: { position: [0, 0, 10] as const, target: [0, 0, 0] as const, fov: 30 },
  distal: { position: [0, 0, -10] as const, target: [0, 0, 0] as const, fov: 30 },
  threeQuarter: { position: [5, 5, 5] as const, target: [0, 0, 0] as const, fov: 40 },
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

  // Determine material properties
  const isActive = selected || highlighted || hovered
  const opacity = transparent || (isolated && !selected && !highlighted) ? 0.15 : 1
  const baseColor = color || (type === 'bone' ? '#f5f0e8' : type === 'muscle' ? '#c0392b' : '#27ae60')

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle animation for selected structure
      if (selected) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.getElapsedTime() * 3) * 0.02)
      }
    }
  })

  // Procedural anatomical shapes (see buildStructureParts above) — the
  // scapula is a flat triangular blade with a spine ridge, long bones have
  // flared ends, muscles are fusiform bellies with tendon ends.
  const parts = React.useMemo(
    () => buildStructureParts(structureId, type),
    [structureId, type],
  )

  const material = React.useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(baseColor),
      transparent: opacity < 1,
      opacity,
      metalness: 0.1,
      roughness: 0.7,
      emissive: isActive ? new THREE.Color(baseColor) : new THREE.Color(0),
      emissiveIntensity: isActive ? 0.3 : 0,
    })
    return mat
  }, [baseColor, opacity, isActive])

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
        <Html
          position={[0, 2.5, 0]}
          style={{
            fontSize: '12px',
            fontWeight: 500,
            color: '#fff',
            textShadow: '0 0 4px #000',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </Html>
      )}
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
  activeLayers,
  labelsVisible,
}: {
  species: SpeciesCategory | null
  region: string | null
  selectedStructure: string | null
  highlightedStructure?: string | null
  isolatedStructure: string | null
  transparentStructures: string[]
  activeLayers: LayerType[]
  labelsVisible: boolean
}) {
  if (!species || !region) return null

  // Define bone structures for the selected region (simplified - in production load from GLB)
  const boneStructures = getBoneStructures(species, region)
  const muscleStructures = getMuscleStructures(species, region)

  return (
    <group name="thoracic-limb">
      {/* Bones Layer */}
      {activeLayers.includes('bones') && (
        <group name="bones">
          {boneStructures.map((bone) => (
            <StructureMesh
              key={bone.id}
              structureId={bone.id}
              type="bone"
              position={bone.position}
              rotation={bone.rotation}
              scale={bone.scale}
              color={bone.color}
              selected={selectedStructure === bone.id && !highlightedStructure}
              highlighted={highlightedStructure === bone.id}
              transparent={transparentStructures.includes(bone.id)}
              isolated={!!isolatedStructure && isolatedStructure !== bone.id}
              label={labelsVisible ? bone.label : undefined}
              onClick={() => useAppStore.getState().selectStructure(bone.id, 'bone')}
            />
          ))}
        </group>
      )}

      {/* Muscles Layer */}
      {activeLayers.includes('muscles') && (
        <group name="muscles">
          {muscleStructures.map((muscle) => (
            <StructureMesh
              key={muscle.id}
              structureId={muscle.id}
              type="muscle"
              position={muscle.position}
              rotation={muscle.rotation}
              scale={muscle.scale}
              color={muscle.color}
              selected={selectedStructure === muscle.id && !highlightedStructure}
              highlighted={highlightedStructure === muscle.id}
              transparent={transparentStructures.includes(muscle.id)}
              isolated={!!isolatedStructure && isolatedStructure !== muscle.id}
              label={labelsVisible ? muscle.label : undefined}
              onClick={() => useAppStore.getState().selectStructure(muscle.id, 'muscle')}
            />
          ))}
        </group>
      )}

      {/* Joints Layer */}
      {activeLayers.includes('joints') && (
        <group name="joints">
          {getJointStructures(species, region).map((joint) => (
            <StructureMesh
              key={joint.id}
              structureId={joint.id}
              type="landmark"
              position={joint.position}
              scale={[0.3, 0.3, 0.3]}
              color="#f39c12"
              transparent={transparentStructures.includes(joint.id)}
              isolated={!!isolatedStructure && isolatedStructure !== joint.id}
              label={labelsVisible ? joint.label : undefined}
              onClick={() => {
                // Open the textbook joint detail (systems.ts) for this joint.
                const systemId = JOINT_SYSTEM_MAP[joint.id]
                if (systemId) {
                  useAppStore.getState().selectSystemItem(systemId)
                } else {
                  useAppStore.getState().setSelectedLandmark(joint.id)
                }
              }}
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

// Camera Controller for smooth view transitions
function CameraController({ currentView, region }: { currentView: AnatomicalView; region: string | null }) {
  const { camera } = useThree()
  // Use the requested view when the region supports it; otherwise fall back
  // to the region's first view (previously the region's first view always
  // won, so view presets did nothing while a region was selected).
  const regionViews = region ? REGION_VIEWS[region] : undefined
  const targetView = regionViews
    ? (regionViews.includes(currentView) ? currentView : regionViews[0] || currentView)
    : currentView
  const viewConfig = ANATOMICAL_VIEWS[targetView]

  useFrame(() => {
    if (!viewConfig) return

    // Smooth camera transition
    camera.position.lerp(new THREE.Vector3(...viewConfig.position), 0.05)
    camera.lookAt(new THREE.Vector3(...viewConfig.target))

    // Only set fov for PerspectiveCamera (OrthographicCamera doesn't have fov)
    if ('fov' in camera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, viewConfig.fov, 0.05)
      camera.updateProjectionMatrix()
    }
  })

  return null
}

export function ViewerArea() {
  const {
    viewer,
    setCurrentView,
  } = useAppStore()

  const { activeLayers, labelsVisible } = viewer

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

  return (
    <div className="viewer-area">
      <Canvas
        camera={{ position: [0, 0, 5] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }}
        shadows={true}
        performance={{ min: 0.5, max: 2 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x0d0d1a, 1)
        }}
      >
        <color attach="background" args={[0x0d0d1a]} />
        <fog attach="fog" args={[0x0d0d1a, 10, 50]} />

        <ambientLight intensity={0.8} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={2}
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
        <directionalLight position={[-5, 5, -5]} intensity={1} />

        {/* Ground plane with grid */}
        <primitive object={new THREE.GridHelper(20, 1, 0x333344, 0x222233)} position={[0, -6, 0] as const} />
        <ContactShadows position={[0, -6, 0]} opacity={0.3} scale={20} blur={2} />

        <ThoracicLimbModel
          species={viewer.selectedSpecies}
          region={viewer.selectedRegion}
          selectedStructure={viewer.selectedStructure}
          isolatedStructure={viewer.isolatedStructure}
          transparentStructures={viewer.transparentStructures}
          activeLayers={activeLayers}
          labelsVisible={labelsVisible}
        />

        <CameraController currentView={viewer.currentView} region={viewer.selectedRegion} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={30}
          target={[0, -1, 0]}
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

      <ViewerControls
        currentView={viewer.currentView}
        onViewChange={setCurrentView}
        availableViews={availableViews}
      />

      <LayerControls activeLayers={activeLayers} />
    </div>
  )
}