import React from 'react'
import { Bone, Dumbbell, ChevronRight, Eye, EyeOff, Layers, Maximize2, Minimize2 } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { SpeciesCategory, AnatomicalRegion } from '../types/anatomy'

const REGIONS: { id: AnatomicalRegion; label: string; icon: React.ReactNode; bones: string[]; muscles: string[] }[] = [
  {
    id: 'shoulder',
    label: 'Shoulder Region',
    icon: <Bone size={16} />,
    bones: ['scapula'],
    muscles: ['supraspinatus', 'infraspinatus', 'subscapularis', 'deltoideus', 'teres-major', 'teres-minor'],
  },
  {
    id: 'brachium',
    label: 'Brachium (Arm)',
    icon: <Bone size={16} />,
    bones: ['humerus'],
    muscles: ['biceps-brachii', 'brachialis', 'triceps-brachii', 'coracobrachialis', 'tensor-fasciae-antebrachii'],
  },
  {
    id: 'antebrachium',
    label: 'Antebrachium (Forearm)',
    icon: <Bone size={16} />,
    bones: ['radius', 'ulna'],
    muscles: [
      'extensor-carpi-radialis', 'common-digital-extensor', 'lateral-digital-extensor', 'ulnaris-lateralis',
      'flexor-carpi-radialis', 'superficial-digital-flexor', 'deep-digital-flexor',
    ],
  },
  {
    id: 'carpus',
    label: 'Carpus (Wrist)',
    icon: <Bone size={16} />,
    bones: ['radial-carpal', 'intermediate-carpal', 'ulnar-carpal', 'accessory-carpal', 'carpal-1', 'carpal-2', 'carpal-3', 'carpal-4'],
    muscles: [],
  },
  {
    id: 'metacarpus',
    label: 'Metacarpus',
    icon: <Bone size={16} />,
    bones: ['mc3', 'mc4', 'mc2', 'mc5', 'mc1'],
    muscles: [],
  },
  {
    id: 'digits',
    label: 'Digits & Phalanges',
    icon: <Bone size={16} />,
    bones: ['proximal-phalanx', 'middle-phalanx', 'distal-phalanx', 'proximal-sesamoid', 'distal-sesamoid'],
    muscles: [],
  },
]

const BONE_LABELS: Record<string, string> = {
  scapula: 'Scapula',
  humerus: 'Humerus',
  radius: 'Radius',
  ulna: 'Ulna',
  'radial-carpal': 'Radial Carpal',
  'intermediate-carpal': 'Intermediate Carpal',
  'ulnar-carpal': 'Ulnar Carpal',
  'accessory-carpal': 'Accessory Carpal',
  'carpal-1': 'First Carpal',
  'carpal-2': 'Second Carpal',
  'carpal-3': 'Third Carpal',
  'carpal-4': 'Fourth Carpal',
  mc3: 'Third Metacarpal (Cannon)',
  mc4: 'Fourth Metacarpal',
  mc2: 'Second Metacarpal (Splint)',
  mc5: 'Fifth Metacarpal (Splint)',
  mc1: 'First Metacarpal (Dewclaw)',
  'proximal-phalanx': 'Proximal Phalanx',
  'middle-phalanx': 'Middle Phalanx',
  'distal-phalanx': 'Distal Phalanx (Coffin Bone)',
  'proximal-sesamoid': 'Proximal Sesamoid',
  'distal-sesamoid': 'Distal Sesamoid (Navicular)',
}

const MUSCLE_LABELS: Record<string, string> = {
  'supraspinatus': 'Supraspinatus',
  'infraspinatus': 'Infraspinatus',
  'subscapularis': 'Subscapularis',
  'deltoideus': 'Deltoideus',
  'teres-major': 'Teres Major',
  'teres-minor': 'Teres Minor',
  'biceps-brachii': 'Biceps Brachii',
  'brachialis': 'Brachialis',
  'triceps-brachii': 'Triceps Brachii',
  'coracobrachialis': 'Coracobrachialis',
  'tensor-fasciae-antebrachii': 'Tensor Fasciae Antebrachii',
  'extensor-carpi-radialis': 'Extensor Carpi Radialis',
  'common-digital-extensor': 'Common Digital Extensor',
  'lateral-digital-extensor': 'Lateral Digital Extensor',
  'ulnaris-lateralis': 'Ulnaris Lateralis',
  'flexor-carpi-radialis': 'Flexor Carpi Radialis',
  'superficial-digital-flexor': 'Superficial Digital Flexor',
  'deep-digital-flexor': 'Deep Digital Flexor',
}

export function StructureList({ species: _species }: { species: SpeciesCategory }) {
  const {
    viewer,
    setSelectedRegion,
    selectStructure,
    toggleLayer,
    toggleLabels,
  } = useAppStore()

  const { activeLayers, transparentStructures, labelsVisible, isolatedStructure } = viewer

  const [expandedRegions, setExpandedRegions] = React.useState<string[]>(['shoulder', 'brachium'])
  const [showMuscles, setShowMuscles] = React.useState(false)

  const toggleRegion = (regionId: string) => {
    setExpandedRegions(prev =>
      prev.includes(regionId)
        ? prev.filter(id => id !== regionId)
        : [...prev, regionId]
    )
  }

  const handleStructureClick = (structureId: string, type: 'bone' | 'muscle') => {
    // Resolves the full bone/muscle record and opens the info panel,
    // so the Info / Landmarks / Left-Right tabs have data to render.
    selectStructure(structureId, type)
  }

  const isStructureVisible = (structureId: string) => {
    if (isolatedStructure) return isolatedStructure === structureId
    return !transparentStructures.includes(structureId)
  }

  return (
    <div className="structure-list-container">
      {/* Layer Toggles */}
      <div style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
          <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>Layers</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={toggleLabels}
            aria-pressed={labelsVisible}
          >
            {labelsVisible ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <label className="checkbox">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={activeLayers.includes('bones')}
              onChange={() => toggleLayer('bones')}
            />
            <span className="checkbox-label">
              <Bone size={14} style={{ marginRight: 'var(--space-2)' }} />
              Bones
            </span>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={activeLayers.includes('muscles')}
              onChange={() => toggleLayer('muscles')}
            />
            <span className="checkbox-label">
              <Dumbbell size={14} style={{ marginRight: 'var(--space-2)' }} />
              Muscles
            </span>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={activeLayers.includes('joints')}
              onChange={() => toggleLayer('joints')}
            />
            <span className="checkbox-label">
              <Layers size={14} style={{ marginRight: 'var(--space-2)' }} />
              Joints & Ligaments
            </span>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              className="checkbox-input"
              checked={activeLayers.includes('tendons')}
              onChange={() => toggleLayer('tendons')}
            />
            <span className="checkbox-label">Tendons</span>
          </label>
        </div>
      </div>

      {/* Regions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {REGIONS.map((region) => {
          const isExpanded = expandedRegions.includes(region.id)
          const isSelected = viewer.selectedRegion === region.id
          const hasStructures = region.bones.length > 0 || (showMuscles && region.muscles.length > 0)

          return (
            <div key={region.id} className={`region-item ${isSelected ? 'selected' : ''}`}>
              <button
                className="region-header"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  width: '100%',
                  padding: 'var(--space-2) var(--space-3)',
                  background: isSelected ? 'var(--color-accent-primary-light)' : 'transparent',
                  border: isSelected ? '1px solid var(--color-accent-primary)' : '1px solid var(--color-border-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 500,
                  color: isSelected ? 'var(--color-accent-primary)' : 'var(--color-text-primary)',
                  transition: 'all var(--transition-fast)',
                }}
                onClick={() => {
                  setSelectedRegion(region.id)
                  toggleRegion(region.id)
                }}
                aria-expanded={isExpanded}
              >
                <span style={{ color: isSelected ? 'var(--color-accent-primary)' : 'var(--color-text-secondary)' }}>
                  {isExpanded ? <ChevronRight size={16} style={{ transform: 'rotate(90deg)' }} /> : <ChevronRight size={16} />}
                </span>
                {region.icon}
                <span style={{ flex: 1 }}>{region.label}</span>
                {hasStructures && (
                  <span style={{
                    fontSize: 'var(--font-size-xs)',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-bg-tertiary)',
                    color: 'var(--color-text-muted)',
                  }}>
                    {region.bones.length + (showMuscles ? region.muscles.length : 0)}
                  </span>
                )}
              </button>

              {isExpanded && hasStructures && (
                <div style={{ marginTop: 'var(--space-2)', marginLeft: 'var(--space-6)' }}>
                  {/* Bones */}
                  {region.bones.length > 0 && (
                    <div style={{ marginBottom: 'var(--space-3)' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--color-text-muted)',
                        marginBottom: 'var(--space-2)',
                      }}>
                        <Bone size={12} /> Bones
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                        {region.bones.map((boneId) => (
                          <StructureItem
                            key={boneId}
                            id={boneId}
                            label={BONE_LABELS[boneId] || boneId}
                            type="bone"
                            selected={viewer.selectedStructure === boneId}
                            visible={isStructureVisible(boneId)}
                            onClick={() => handleStructureClick(boneId, 'bone')}
                            onToggleVisibility={() => {
                              if (isStructureVisible(boneId)) {
                                useAppStore.getState().toggleTransparentStructure(boneId)
                              } else {
                                useAppStore.getState().setIsolatedStructure(boneId)
                              }
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Muscles */}
                  {showMuscles && region.muscles.length > 0 && (
                    <div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--color-text-muted)',
                        marginBottom: 'var(--space-2)',
                      }}>
                        <Dumbbell size={12} /> Muscles
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                        {region.muscles.map((muscleId) => (
                          <StructureItem
                            key={muscleId}
                            id={muscleId}
                            label={MUSCLE_LABELS[muscleId] || muscleId}
                            type="muscle"
                            selected={viewer.selectedStructure === muscleId}
                            visible={isStructureVisible(muscleId)}
                            onClick={() => handleStructureClick(muscleId, 'muscle')}
                            onToggleVisibility={() => {
                              if (isStructureVisible(muscleId)) {
                                useAppStore.getState().toggleTransparentStructure(muscleId)
                              } else {
                                useAppStore.getState().setIsolatedStructure(muscleId)
                              }
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {region.muscles.length > 0 && !showMuscles && (
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', marginTop: 'var(--space-2)' }}
                      onClick={() => setShowMuscles(true)}
                    >
                      <ChevronRight size={14} /> Show {region.muscles.length} muscles
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {/* Toggle muscles view */}
        <button
          className="btn btn-ghost btn-sm"
          style={{ marginTop: 'var(--space-2)', justifyContent: 'center' }}
          onClick={() => setShowMuscles(!showMuscles)}
        >
          {showMuscles ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          {showMuscles ? 'Hide Muscles' : 'Show All Muscles'}
        </button>
      </div>
    </div>
  )
}

interface StructureItemProps {
  id: string
  label: string
  type: 'bone' | 'muscle'
  selected: boolean
  visible: boolean
  onClick: () => void
  onToggleVisibility: () => void
}

function StructureItem({ label, type, selected, visible, onClick, onToggleVisibility }: StructureItemProps) {
  const Icon = type === 'bone' ? Bone : Dumbbell

  return (
    <button
      className={`structure-item ${selected ? 'selected' : ''} ${!visible ? 'hidden' : ''}`}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        padding: 'var(--space-2) var(--space-3)',
        background: selected ? 'var(--color-accent-primary-light)' : 'var(--color-bg-primary)',
        border: selected
          ? '1px solid var(--color-accent-primary)'
          : visible
            ? '1px solid var(--color-border-light)'
            : '1px dashed var(--color-border-medium)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        opacity: visible ? 1 : 0.5,
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        onToggleVisibility()
      }}
      title={visible ? 'Right-click to isolate/hide' : 'Right-click to show'}
    >
      <Icon size={14} style={{ color: selected ? 'var(--color-accent-primary)' : 'var(--color-text-muted)' }} />
      <span style={{
        flex: 1,
        fontSize: 'var(--font-size-sm)',
        fontWeight: selected ? 600 : 400,
        color: selected ? 'var(--color-accent-primary)' : visible ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {label}
      </span>
      {!visible && (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
          <EyeOff size={12} />
        </span>
      )}
    </button>
  )
}