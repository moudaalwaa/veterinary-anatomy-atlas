import React from 'react'
import { CheckCircle, AlertCircle, Bone } from 'lucide-react'
import { SpeciesInfo } from '../types/anatomy'

interface AnimalCardProps {
  species: SpeciesInfo
  selected: boolean
  onSelect: (speciesId: string) => void
}

const SPECIES_ICONS: Record<string, React.ReactNode> = {
  equine: <Bone size={24} />,
  bovine: <Bone size={24} />,
  buffalo: <Bone size={24} />,
  ovine: <Bone size={24} />,
  caprine: <Bone size={24} />,
  camelid: <Bone size={24} />,
  canine: <Bone size={24} />,
  porcine: <Bone size={24} />,
}

const SPECIES_COLORS: Record<string, string> = {
  equine: 'var(--color-equine)',
  bovine: 'var(--color-bovine)',
  buffalo: 'var(--color-buffalo)',
  ovine: 'var(--color-ovine)',
  caprine: 'var(--color-caprine)',
  camelid: 'var(--color-camelid)',
  canine: 'var(--color-canine)',
  porcine: 'var(--color-porcine)',
}

export function AnimalCard({ species, selected, onSelect }: AnimalCardProps) {
  const color = SPECIES_COLORS[species.id] || 'var(--color-accent-primary)'
  const Icon = SPECIES_ICONS[species.id] || <Bone size={24} />

  return (
    <article
      className={`animal-card ${selected ? 'selected' : ''}`}
      role="listitem"
      onClick={() => onSelect(species.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(species.id)
        }
      }}
      tabIndex={0}
      aria-selected={selected}
      aria-label={`${species.commonName} - ${species.description}`}
      style={{ '--species-color': color } as React.CSSProperties}
    >
      <div
        className="animal-card-icon"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {Icon}
      </div>
      <div className="animal-card-name">{species.commonName}</div>
      <div className="animal-card-group">{species.group.replace('_', ' ')}</div>
      <div className={`animal-card-verified ${species.verified ? '' : 'pending'}`} title={species.verified ? 'Anatomically verified' : 'Pending verification'}>
        {species.verified ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
      </div>
    </article>
  )
}