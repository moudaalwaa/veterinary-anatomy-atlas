import React from 'react'
import { ChevronRight, Layers, RotateCcw, HelpCircle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { anatomicalDatabase } from '../data/database'
import { SpeciesInfo, SpeciesCategory, SpeciesGroup } from '../types/anatomy'
import { AnimalCard } from './AnimalCard'
import { StructureList } from './StructureList'

// Species data - will be populated from database
const SPECIES_DATA: SpeciesInfo[] = [
  {
    id: 'equine',
    name: 'Equine',
    commonName: 'Horse',
    group: 'equine',
    scientificName: 'Equus ferus caballus',
    description: 'The horse thoracic limb features a single principal functional digit (digit III) with highly reduced metacarpals II and IV (splint bones). The ulna is fused to the radius, limiting pronation/supination.',
    thoracicLimbCharacteristics: 'Single weight-bearing digit; fused radius/ulna; reduced splint bones; no acromion',
    digitFormula: 'I 0, II 0, III 1, IV 0, V 0',
    weightBearingDigits: [3],
    accessoryDigits: [],
    hasAcromion: false,
    ulnaComplete: false,
    radiusUlnaFused: true,
    metacarpalFusion: 'MC III principal, MC II & IV reduced (splint bones)',
    carpalBoneCount: 7,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
  {
    id: 'bovine',
    name: 'Bovine',
    commonName: 'Cattle (Ox/Cow)',
    group: 'greater_ruminant',
    scientificName: 'Bos taurus',
    description: 'Cattle have two principal weight-bearing digits (III and IV) with fused third and fourth metacarpals forming the cannon bone. Two accessory digits (II and V) are present as dewclaws.',
    thoracicLimbCharacteristics: 'Two weight-bearing digits; fused MC III+IV; accessory dewclaws; complete ulna; prominent acromion',
    digitFormula: 'I 0, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [3, 4],
    accessoryDigits: [2, 5],
    hasAcromion: true,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'MC III + IV fused (cannon bone); MC II & V as dewclaws',
    carpalBoneCount: 6,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
  {
    id: 'buffalo',
    name: 'Buffalo',
    commonName: 'Buffalo',
    group: 'greater_ruminant',
    scientificName: 'Bubalus bubalis',
    description: 'Buffalo share the typical ruminant pattern with fused MC III+IV but have distinct carpal and metacarpal morphology compared to cattle.',
    thoracicLimbCharacteristics: 'Similar to cattle but with species-specific carpal arrangement and more robust metacarpals',
    digitFormula: 'I 0, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [3, 4],
    accessoryDigits: [2, 5],
    hasAcromion: true,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'MC III + IV fused; MC II & V as dewclaws',
    carpalBoneCount: 6,
    verified: true,
    referenceSources: ['König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
  {
    id: 'ovine',
    name: 'Ovine',
    commonName: 'Sheep',
    group: 'small_ruminant',
    scientificName: 'Ovis aries',
    description: 'Sheep have two principal weight-bearing digits (III and IV) with fused metacarpals. The accessory digits (II and V) are small dewclaws.',
    thoracicLimbCharacteristics: 'Two weight-bearing digits; fused MC III+IV; small dewclaws; complete ulna',
    digitFormula: 'I 0, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [3, 4],
    accessoryDigits: [2, 5],
    hasAcromion: true,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'MC III + IV fused; MC II & V as small dewclaws',
    carpalBoneCount: 6,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
  {
    id: 'caprine',
    name: 'Caprine',
    commonName: 'Goat',
    group: 'small_ruminant',
    scientificName: 'Capra hircus',
    description: 'Goats share the small ruminant pattern but have more gracile metapodials and distinct carpal morphology compared to sheep.',
    thoracicLimbCharacteristics: 'Two weight-bearing digits; fused MC III+IV; more gracile than sheep; complete ulna',
    digitFormula: 'I 0, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [3, 4],
    accessoryDigits: [2, 5],
    hasAcromion: true,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'MC III + IV fused; MC II & V as dewclaws',
    carpalBoneCount: 6,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
  {
    id: 'camelid',
    name: 'Camelid',
    commonName: 'Camel',
    group: 'camelid',
    scientificName: 'Camelus dromedarius',
    description: 'Camels have two principal digits (III and IV) with partially fused metacarpals and a specialized padded foot. The ulna is reduced and fused to the radius.',
    thoracicLimbCharacteristics: 'Two weight-bearing digits; partially fused metacarpals; padded foot; reduced ulna; pointed acromion',
    digitFormula: 'I 0, II 0, III 1, IV 1, V 0',
    weightBearingDigits: [3, 4],
    accessoryDigits: [],
    hasAcromion: true,
    ulnaComplete: false,
    radiusUlnaFused: true,
    metacarpalFusion: 'MC III + IV partially fused; distinct distal articulation',
    carpalBoneCount: 7,
    verified: true,
    referenceSources: ['König & Liebich Veterinary Anatomy of Domestic Mammals', 'Camelid Anatomy References'],
  },
  {
    id: 'canine',
    name: 'Canine',
    commonName: 'Dog',
    group: 'canine',
    scientificName: 'Canis lupus familiaris',
    description: 'Dogs have four principal digits on the thoracic limb with a vestigial dewclaw (digit I). The radius and ulna are separate allowing pronation/supination. Distinct acromion present.',
    thoracicLimbCharacteristics: 'Four principal digits + dewclaw; separate radius/ulna; mobile antebrachium; prominent acromion',
    digitFormula: 'I 1, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [2, 3, 4, 5],
    accessoryDigits: [1],
    hasAcromion: true,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'Five separate metacarpals (MC I reduced/dewclaw)',
    carpalBoneCount: 7,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'Evans & de Lahunta Miller\'s Anatomy of the Dog'],
  },
  {
    id: 'porcine',
    name: 'Porcine',
    commonName: 'Pig',
    group: 'porcine',
    scientificName: 'Sus scrofa domesticus',
    description: 'Pigs have four digits (II-V) with digits III and IV as principal weight-bearing digits. Digits II and V are accessory. Metacarpals are separate but MC III and IV are largest.',
    thoracicLimbCharacteristics: 'Four digits (II-V); III & IV weight-bearing; II & V accessory; separate metacarpals; complete ulna',
    digitFormula: 'I 0, II 1, III 1, IV 1, V 1',
    weightBearingDigits: [3, 4],
    accessoryDigits: [2, 5],
    hasAcromion: false,
    ulnaComplete: true,
    radiusUlnaFused: false,
    metacarpalFusion: 'Four separate metacarpals; MC III & IV largest',
    carpalBoneCount: 8,
    verified: true,
    referenceSources: ['Dyce et al. Textbook of Veterinary Anatomy', 'König & Liebich Veterinary Anatomy of Domestic Mammals'],
  },
]

const GROUP_LABELS: Record<SpeciesGroup, string> = {
  equine: 'Equine',
  greater_ruminant: 'Greater Ruminants',
  small_ruminant: 'Small Ruminants',
  camelid: 'Camelids',
  canine: 'Canine',
  porcine: 'Porcine',
}

const GROUP_SPECIES: Record<SpeciesGroup, SpeciesCategory[]> = {
  equine: ['equine'],
  greater_ruminant: ['bovine', 'buffalo'],
  small_ruminant: ['ovine', 'caprine'],
  camelid: ['camelid'],
  canine: ['canine'],
  porcine: ['porcine'],
}

export function Sidebar() {
  const {
    viewer,
    setSelectedSpecies,
    ui: { sidebarOpen },
    toggleSidebar,
  } = useAppStore()

  const groupedSpecies = Object.entries(GROUP_SPECIES).map(([groupId, speciesIds]) => ({
    group: groupId as SpeciesGroup,
    label: GROUP_LABELS[groupId as SpeciesGroup],
    species: speciesIds.map(id => SPECIES_DATA.find(s => s.id === id)!).filter(Boolean),
  }))

  return (
    <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''}`} role="navigation" aria-label="Species and structure navigation">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Species & Structures</h2>
        <button
          className="btn btn-ghost btn-icon btn-sm"
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="sidebar-content">
        {/* Species Selection */}
        <section className="sidebar-section" aria-labelledby="species-heading">
          <h3 id="species-heading" className="sidebar-section-title">Select Species</h3>
          <div className="animal-cards" role="list">
            {groupedSpecies.map(({ group, label, species }) => (
              <React.Fragment key={group}>
                <div className="sidebar-section-title" style={{ marginTop: 'var(--space-4)' }}>{label}</div>
                {species.map((spec) => (
                  <AnimalCard
                    key={spec.id}
                    species={spec}
                    selected={viewer.selectedSpecies === spec.id}
                    onSelect={(speciesId: string) => setSelectedSpecies(speciesId as SpeciesCategory)}
                  />
                ))}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Anatomical Regions */}
        {viewer.selectedSpecies && (
          <section className="sidebar-section" aria-labelledby="regions-heading">
            <h3 id="regions-heading" className="sidebar-section-title">Anatomical Regions</h3>
            <StructureList species={viewer.selectedSpecies} />
          </section>
        )}

        {/* Quick Actions */}
        {viewer.selectedSpecies && (
          <section className="sidebar-section" aria-labelledby="actions-heading">
            <h3 id="actions-heading" className="sidebar-section-title">Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  const state = useAppStore.getState()
                  // Seed the comparison with the currently selected structure
                  // (if any) so the Compare tab has real data to render.
                  const { selectedStructure } = state.viewer
                  if (selectedStructure) {
                    const structureType = state.currentBone
                      ? 'bone'
                      : state.currentMuscle
                        ? 'muscle'
                        : anatomicalDatabase.getBone(selectedStructure, state.viewer.selectedSpecies ?? 'equine')
                          ? 'bone'
                          : 'muscle'
                    state.setComparisonStructure(selectedStructure, structureType)
                  }
                  state.openPanel('comparison')
                }}
              >
                <Layers size={16} /> Compare Species
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => useAppStore.getState().openPanel('quiz')}
              >
                <HelpCircle size={16} /> Practical Exam
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => useAppStore.getState().resetViewer()}
              >
                <RotateCcw size={16} /> Reset View
              </button>
            </div>
          </section>
        )}

        {/* Verification Status */}
        <section className="sidebar-section" aria-labelledby="verification-heading">
          <h3 id="verification-heading" className="sidebar-section-title">Data Verification</h3>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', lineHeight: 'var(--line-height-relaxed)' }}>
            <p><strong>Verified:</strong> Based on Dyce, Sack & Wensing; König & Liebich; NAV terminology.</p>
            <p><strong>Status:</strong> Core structures verified. Some species-specific variations pending expert review.</p>
            <p style={{ marginTop: 'var(--space-3)' }}>
              <a href="#" style={{ color: 'var(--color-accent-primary)' }}>View Source References</a>
            </p>
          </div>
        </section>
      </div>
    </aside>
  )
}