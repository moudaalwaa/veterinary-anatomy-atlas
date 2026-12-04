import React from 'react'
import { MapPin, Search } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { BoneData, BoneLandmark, SpeciesCategory } from '../types/anatomy'

interface LandmarksTabProps {
  structure: BoneData | null
}

const SPECIES_LABELS: Record<string, string> = {
  equine: 'Horse',
  bovine: 'Cattle',
  buffalo: 'Buffalo',
  ovine: 'Sheep',
  caprine: 'Goat',
  camelid: 'Camel',
  canine: 'Dog',
  porcine: 'Pig',
}

const VERIFICATION_COLORS: Record<string, string> = {
  verified: 'var(--color-success)',
  pending: 'var(--color-warning)',
  disputed: 'var(--color-error)',
  absent: 'var(--color-text-muted)',
}

export function LandmarksTab({ structure }: LandmarksTabProps) {
  const { viewer, setSelectedLandmark } = useAppStore()
  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterVerification, setFilterVerification] = React.useState<string>('all')
  const [sortBy, setSortBy] = React.useState<'position' | 'name'>('position')

  if (!structure) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📍</div>
        <h3 className="empty-state-title">Select a Bone</h3>
        <p className="empty-state-text">
          Click on a bone in the viewer or sidebar to explore its anatomical landmarks.
          Each landmark includes position, attachments, species variations, and clinical significance.
        </p>
      </div>
    )
  }

  const landmarks = structure.landmarks || []
  const species = structure.species

  // Filter landmarks
  const filteredLandmarks = landmarks
    .filter((lm) => {
      if (searchQuery && !lm.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !lm.officialName.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      if (filterVerification !== 'all') {
        const variation = lm.speciesVariations[species as SpeciesCategory]
        if (variation && variation.development !== filterVerification) return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      // Sort by anatomical position: proximal->distal, cranial->caudal, medial->lateral
      const posOrder: Record<string, number> = {
        proximal: 1, cranial: 2, medial: 3, dorsal: 4,
        lateral: 5, caudal: 6, palmar: 7, distal: 8,
      }
      return (posOrder[a.position] || 9) - (posOrder[b.position] || 9)
    })

  // Group by position
  const groupedLandmarks = filteredLandmarks.reduce((acc, lm) => {
    const pos = lm.position
    if (!acc[pos]) acc[pos] = []
    acc[pos].push(lm)
    return acc
  }, {} as Record<string, BoneLandmark[]>)

  const positionLabels: Record<string, string> = {
    proximal: 'Proximal End',
    distal: 'Distal End',
    cranial: 'Cranial Surface',
    caudal: 'Caudal Surface',
    medial: 'Medial Surface',
    lateral: 'Lateral Surface',
    dorsal: 'Dorsal Surface',
    palmar: 'Palmar Surface',
  }

  const handleLandmarkClick = (landmark: BoneLandmark) => {
    setSelectedLandmark(landmark.id)
    useAppStore.getState().openPanel('landmarks')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Search & Filter */}
      <div className="info-card" style={{ padding: 'var(--space-3)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ position: 'relative' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="input search-input"
              placeholder="Search landmarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search landmarks"
            />
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ flex: 1, minWidth: '140px' }}
              value={filterVerification}
              onChange={(e) => setFilterVerification(e.target.value)}
            >
              <option value="all">All Verification Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending Review</option>
              <option value="disputed">Disputed</option>
              <option value="absent">Absent in Species</option>
            </select>
            <select
              className="select"
              style={{ flex: 1, minWidth: '140px' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'position' | 'name')}
            >
              <option value="position">Sort by Position</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
          Showing {filteredLandmarks.length} of {landmarks.length} landmarks for {SPECIES_LABELS[species] || species} {structure.commonName}
        </div>
      </div>

      {/* Landmarks List */}
      {Object.keys(groupedLandmarks).length === 0 ? (
        <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
          <Search size={32} style={{ color: 'var(--color-text-muted)' }} />
          <p style={{ marginTop: 'var(--space-2)' }}>No landmarks match your filters</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {Object.entries(groupedLandmarks).map(([position, landmarksInGroup]) => (
            <div key={position} className="info-card">
              <div className="info-card-header">
                <h3 className="info-card-title" style={{ fontSize: 'var(--font-size-sm)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {positionLabels[position] || position}
                </h3>
                <span className="info-card-badge" style={{ fontSize: 'var(--font-size-xs)' }}>
                  {landmarksInGroup.length}
                </span>
              </div>
              <div className="landmark-cards">
                {landmarksInGroup.map((landmark) => (
                  <LandmarkCard
                    key={landmark.id}
                    landmark={landmark}
                    species={species}
                    selected={viewer.selectedLandmark === landmark.id}
                    onSelect={handleLandmarkClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="info-card" style={{ padding: 'var(--space-3)' }}>
        <div style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-2)', textTransform: 'uppercase' }}>
          Verification Status
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', fontSize: 'var(--font-size-xs)' }}>
          {Object.entries(VERIFICATION_COLORS).map(([status, color]) => (
            <span key={status} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

interface LandmarkCardProps {
  landmark: BoneLandmark
  species: string
  selected: boolean
  onSelect: (landmark: BoneLandmark) => void
}

function LandmarkCard({ landmark, species, selected, onSelect }: LandmarkCardProps) {
  const variation = landmark.speciesVariations[species as SpeciesCategory]
  const isPresent = variation?.present ?? true
  const development = variation?.development || 'normal'
  const devLabels: Record<string, string> = {
    normal: '',
    reduced: ' (reduced)',
    enlarged: ' (enlarged)',
    absent: ' (absent)',
    fused: ' (fused)',
  }

  return (
    <button
      className={`landmark-card ${selected ? 'selected' : ''} ${!isPresent ? 'absent' : ''}`}
      onClick={() => onSelect(landmark)}
      style={{ opacity: isPresent ? 1 : 0.5 }}
    >
      <div
        className="landmark-card-icon"
        style={{
          backgroundColor: isPresent
            ? `hsl(${getPositionHue(landmark.position)}, 60%, 90%)`
            : 'var(--color-bg-tertiary)',
          color: isPresent
            ? `hsl(${getPositionHue(landmark.position)}, 60%, 40%)`
            : 'var(--color-text-muted)',
        }}
      >
        <MapPin size={18} />
      </div>
      <div className="landmark-card-info">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div className="landmark-card-name">
            {landmark.name}
            {devLabels[development]}
          </div>
          <span
            style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: VERIFICATION_COLORS[landmark.verificationStatus],
            }}
            title={landmark.verificationStatus}
          />
        </div>
        <div className="landmark-card-description">
          {landmark.description}
          {!isPresent && <span style={{ color: 'var(--color-text-muted)' }}> — Not present in this species</span>}
        </div>
        {variation && variation.notes && (
          <div style={{ marginTop: 'var(--space-1)', fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-secondary)' }}>
            Species note: {variation.notes}
          </div>
        )}
      </div>
    </button>
  )
}

function getPositionHue(position: string): number {
  const hues: Record<string, number> = {
    proximal: 200, distal: 200,
    cranial: 120, caudal: 120,
    medial: 300, lateral: 300,
    dorsal: 60, palmar: 60,
  }
  return hues[position] || 0
}