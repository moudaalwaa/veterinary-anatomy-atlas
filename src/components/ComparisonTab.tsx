import React, { useState } from 'react'
import { Layers, ChevronRight, Globe, BookOpen, AlertCircle, CheckCircle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { SpeciesCategory, SpeciesComparison, ComparisonFeatureData, ComparisonFeatureEntry, SpeciesInfo } from '../types/anatomy'

interface ComparisonTabProps {
  structureId: string
  structureType: 'bone' | 'muscle'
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

const SPECIES_GROUPS: Record<string, SpeciesCategory[]> = {
  equine: ['equine'],
  greater_ruminant: ['bovine', 'buffalo'],
  small_ruminant: ['ovine', 'caprine'],
  camelid: ['camelid'],
  canine: ['canine'],
  porcine: ['porcine'],
}

const SPECIES_INFO: SpeciesInfo[] = [
  { id: 'equine', name: 'Equine', commonName: 'Horse', group: 'equine', scientificName: 'Equus ferus caballus', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: false, ulnaComplete: false, radiusUlnaFused: true, metacarpalFusion: '', carpalBoneCount: 7, verified: true, referenceSources: [] },
  { id: 'bovine', name: 'Bovine', commonName: 'Cattle', group: 'greater_ruminant', scientificName: 'Bos taurus', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 6, verified: true, referenceSources: [] },
  { id: 'buffalo', name: 'Buffalo', commonName: 'Buffalo', group: 'greater_ruminant', scientificName: 'Bubalus bubalis', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 6, verified: true, referenceSources: [] },
  { id: 'ovine', name: 'Ovine', commonName: 'Sheep', group: 'small_ruminant', scientificName: 'Ovis aries', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 6, verified: true, referenceSources: [] },
  { id: 'caprine', name: 'Caprine', commonName: 'Goat', group: 'small_ruminant', scientificName: 'Capra hircus', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 6, verified: true, referenceSources: [] },
  { id: 'camelid', name: 'Camelid', commonName: 'Camel', group: 'camelid', scientificName: 'Camelus dromedarius', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: false, ulnaComplete: false, radiusUlnaFused: true, metacarpalFusion: '', carpalBoneCount: 7, verified: true, referenceSources: [] },
  { id: 'canine', name: 'Canine', commonName: 'Dog', group: 'canine', scientificName: 'Canis lupus familiaris', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 7, verified: true, referenceSources: [] },
  { id: 'porcine', name: 'Porcine', commonName: 'Pig', group: 'porcine', scientificName: 'Sus scrofa domesticus', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 8, verified: true, referenceSources: [] },
]

const ALL_SPECIES: SpeciesCategory[] = ['equine', 'bovine', 'buffalo', 'ovine', 'caprine', 'camelid', 'canine', 'porcine']

function createDefaultSpeciesData(): Record<SpeciesCategory, ComparisonFeatureData> {
  const speciesData: Record<SpeciesCategory, ComparisonFeatureData> = {} as Record<SpeciesCategory, ComparisonFeatureData>
  for (const species of ALL_SPECIES) {
    speciesData[species] = {
      value: 'Present',
      present: true,
      development: 'normal',
      morphology: '',
      notes: '',
    }
  }
  return speciesData
}

function generateMockComparison(structureId: string, structureType: 'bone' | 'muscle'): SpeciesComparison {
  const features: Record<string, ComparisonFeatureEntry> = {}

  if (structureType === 'bone') {
    const boneFeatures = getBoneComparisonFeatures(structureId)
    Object.assign(features, boneFeatures)
  } else {
    const muscleFeatures = getMuscleComparisonFeatures()
    Object.assign(features, muscleFeatures)
  }

  return {
    id: `comp-${structureId}`,
    structureId,
    structureName: structureId,
    structureType,
    species: ALL_SPECIES,
    features,
    summary: generateComparisonSummary(features),
    distinguishingLandmarks: getDistinguishingLandmarks(structureId),
    practicalExamGuide: generatePracticalGuide(structureId),
    functionalSignificance: generateFunctionalSignificance(structureId),
    sourceReferences: [],
    verificationStatus: 'pending',
  }
}

function getBoneComparisonFeatures(structureId: string): Record<string, ComparisonFeatureEntry> {
  const featureMap: Record<string, Array<{feature: string, category: 'morphology' | 'development' | 'fusion' | 'presence' | 'orientation' | 'function', significance: 'major' | 'moderate' | 'minor' | 'diagnostic'}>> = {
    scapula: [
      { feature: 'Overall Shape', category: 'morphology', significance: 'major' },
      { feature: 'Scapular Spine', category: 'morphology', significance: 'major' },
      { feature: 'Acromion', category: 'presence', significance: 'diagnostic' },
      { feature: 'Supraspinous Fossa', category: 'morphology', significance: 'major' },
      { feature: 'Infraspinous Fossa', category: 'morphology', significance: 'major' },
      { feature: 'Subscapular Fossa', category: 'morphology', significance: 'moderate' },
      { feature: 'Glenoid Cavity Shape', category: 'morphology', significance: 'major' },
      { feature: 'Borders & Angles', category: 'morphology', significance: 'moderate' },
    ],
    humerus: [
      { feature: 'Head Shape', category: 'morphology', significance: 'major' },
      { feature: 'Greater Tubercle', category: 'morphology', significance: 'diagnostic' },
      { feature: 'Lesser Tubercle', category: 'morphology', significance: 'major' },
      { feature: 'Intertubercular Groove', category: 'morphology', significance: 'major' },
      { feature: 'Deltoid Tuberosity', category: 'morphology', significance: 'major' },
      { feature: 'Radial Groove', category: 'morphology', significance: 'moderate' },
      { feature: 'Distal Condyles', category: 'morphology', significance: 'major' },
      { feature: 'Epicondyles', category: 'morphology', significance: 'moderate' },
    ],
    radius: [
      { feature: 'Proximal Articulation', category: 'morphology', significance: 'major' },
      { feature: 'Shaft Curvature', category: 'morphology', significance: 'moderate' },
      { feature: 'Styloid Process', category: 'morphology', significance: 'diagnostic' },
      { feature: 'Interosseous Border', category: 'morphology', significance: 'moderate' },
    ],
    ulna: [
      { feature: 'Completeness', category: 'development', significance: 'diagnostic' },
      { feature: 'Olecranon Size', category: 'morphology', significance: 'major' },
      { feature: 'Trochlear Notch', category: 'morphology', significance: 'major' },
      { feature: 'Anconeal Process', category: 'presence', significance: 'diagnostic' },
      { feature: 'Fusion to Radius', category: 'fusion', significance: 'diagnostic' },
    ],
    'radial-carpal': [
      { feature: 'Size & Shape', category: 'morphology', significance: 'major' },
      { feature: 'Fusion with Intermediate', category: 'fusion', significance: 'diagnostic' },
    ],
    'intermediate-carpal': [
      { feature: 'Size & Shape', category: 'morphology', significance: 'moderate' },
      { feature: 'Fusion Patterns', category: 'fusion', significance: 'diagnostic' },
    ],
    'ulnar-carpal': [
      { feature: 'Size & Shape', category: 'morphology', significance: 'moderate' },
      { feature: 'Fusion with Accessory', category: 'fusion', significance: 'diagnostic' },
    ],
    'accessory-carpal': [
      { feature: 'Presence', category: 'presence', significance: 'diagnostic' },
      { feature: 'Size', category: 'morphology', significance: 'moderate' },
    ],
    mc3: [
      { feature: 'Principal Weight-Bearing', category: 'function', significance: 'diagnostic' },
      { feature: 'Fusion with MC4', category: 'fusion', significance: 'diagnostic' },
      { feature: 'Splint Bones (MC2/4)', category: 'development', significance: 'diagnostic' },
      { feature: 'Distal Articular Surface', category: 'morphology', significance: 'major' },
    ],
    mc4: [
      { feature: 'Weight-Bearing Role', category: 'function', significance: 'diagnostic' },
      { feature: 'Fusion with MC3', category: 'fusion', significance: 'diagnostic' },
    ],
    'proximal-phalanx': [
      { feature: 'Length/Width Ratio', category: 'morphology', significance: 'major' },
      { feature: 'Articular Surface Shape', category: 'morphology', significance: 'moderate' },
    ],
    'distal-phalanx': [
      { feature: 'Coffin Bone Shape', category: 'morphology', significance: 'diagnostic' },
      { feature: 'Solar Surface', category: 'morphology', significance: 'major' },
      { feature: 'Ungual Crest', category: 'morphology', significance: 'moderate' },
    ],
  }

  const defaultFeatures = [
    { feature: 'Overall Morphology', category: 'morphology', significance: 'major' },
    { feature: 'Size', category: 'development', significance: 'moderate' },
    { feature: 'Articular Surfaces', category: 'morphology', significance: 'major' },
    { feature: 'Muscle Attachments', category: 'morphology', significance: 'moderate' },
  ]

  const featureList = featureMap[structureId] || defaultFeatures

  const result: Record<string, ComparisonFeatureEntry> = {}
  for (const f of featureList) {
    result[f.feature] = {
      category: f.category,
      significance: f.significance,
      data: createDefaultSpeciesData(),
    }
  }
  return result
}

function getMuscleComparisonFeatures(): Record<string, ComparisonFeatureEntry> {
  const featureList = [
    { feature: 'Origin Pattern', category: 'morphology', significance: 'major' },
    { feature: 'Insertion Pattern', category: 'morphology', significance: 'major' },
    { feature: 'Fiber Architecture', category: 'morphology', significance: 'moderate' },
    { feature: 'Innervation', category: 'function', significance: 'moderate' },
    { feature: 'Action', category: 'function', significance: 'major' },
    { feature: 'Presence/Development', category: 'development', significance: 'diagnostic' },
  ] as const

  const result: Record<string, ComparisonFeatureEntry> = {}
  for (const f of featureList) {
    result[f.feature] = {
      category: f.category,
      significance: f.significance,
      data: createDefaultSpeciesData(),
    }
  }
  return result
}

function generateComparisonSummary(features: Record<string, ComparisonFeatureEntry>): string {
  const featureNames = Object.keys(features).slice(0, 3)
  return `The structure shows significant interspecies variation reflecting locomotor adaptations. Key differences include ${featureNames.join(', ')}. These variations are diagnostically important for species identification in veterinary anatomy examinations.`
}

function getDistinguishingLandmarks(structureId: string): string[] {
  const landmarks: Record<string, string[]> = {
    scapula: ['Acromion presence/absence', 'Scapular spine orientation', 'Glenoid cavity shape'],
    humerus: ['Greater tubercle prominence', 'Intertubercular groove depth', 'Deltoid tuberosity position'],
    radius: ['Styloid process development', 'Proximal articular shape'],
    ulna: ['Olecranon size', 'Anconeal process', 'Degree of fusion to radius'],
    mc3: ['Fusion with MC4', 'Splint bone development', 'Distal trochlea shape'],
    'distal-phalanx': ['Coffin bone symmetry', 'Solar margin shape', 'Ungual process'],
  }
  return landmarks[structureId] || ['Overall size and proportions', 'Articular surface morphology']
}

function generatePracticalGuide(structureId: string): string {
  return `To identify the species of an unknown ${structureId}: 1) Assess ${getDistinguishingLandmarks(structureId)[0].toLowerCase()}. 2) Evaluate ${getDistinguishingLandmarks(structureId)[1]?.toLowerCase() || 'overall proportions'}. 3) Confirm with ${getDistinguishingLandmarks(structureId)[2]?.toLowerCase() || 'articular relationships'}. Key: Equine = reduced ulna/no acromion; Ruminants = fused MC III+IV; Carnivores = complete ulna/separate metacarpals; Camelids = padded foot/specialized metacarpals.`
}

function generateFunctionalSignificance(structureId: string): string {
  return `Structural differences in the ${structureId} reflect species-specific locomotor demands: cursorial adaptation in equines (reduced digits, fused radius/ulna), weight-bearing specialization in ruminants (fused metacarpals), manipulative ability in carnivores (mobile antebrachium), and desert adaptation in camelids (padded feet).`
}

export function ComparisonTab({ structureId, structureType }: ComparisonTabProps) {
  const { comparison, toggleComparisonSpecies, setComparisonView, setSynchronizedViews } = useAppStore()
  const [viewMode, setViewMode] = useState<'table' | 'cards' | 'summary'>('table')
  const [expandedFeatures, setExpandedFeatures] = useState<string[]>([])

  const comparisonData = React.useMemo(() => generateMockComparison(structureId, structureType), [structureId, structureType])
  const selectedSpecies = (comparison.selectedSpecies.length > 0 ? comparison.selectedSpecies : ['equine', 'bovine', 'canine']) as SpeciesCategory[]

  const toggleSpecies = (speciesId: SpeciesCategory) => {
    toggleComparisonSpecies(speciesId)
  }

  const isSpeciesSelected = (speciesId: SpeciesCategory) => selectedSpecies.includes(speciesId)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Header Controls */}
      <div className="info-card" style={{ padding: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>
            Compare {structureType === 'bone' ? 'Bone' : 'Muscle'}: {structureId}
          </h3>
          <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
            <button className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('table')}>
              <Layers size={14} />
            </button>
            <button className={`btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('cards')}>
              <Globe size={14} />
            </button>
            <button className={`btn btn-sm ${viewMode === 'summary' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('summary')}>
              <BookOpen size={14} />
            </button>
          </div>
        </div>

        {/* Species Selector */}
        <div>
          <label style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)', display: 'block' }}>
            Select Species to Compare
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {Object.entries(SPECIES_GROUPS).map(([group, speciesList]) => (
              <div key={group} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)', flex: 1, minWidth: '200px' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', padding: 'var(--space-1) var(--space-2)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-full)' }}>
                  {group.replace('_', ' ')}
                </span>
                {speciesList.map(species => (
                  <button
                    key={species}
                    className={`btn btn-sm ${isSpeciesSelected(species) ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleSpecies(species)}
                    style={{ flex: 1, minWidth: '70px' }}
                  >
                    {SPECIES_LABELS[species]}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' && (
        <ComparisonTable comparison={comparisonData} species={selectedSpecies as SpeciesCategory[]} expandedFeatures={expandedFeatures} setExpandedFeatures={setExpandedFeatures} />
      )}

      {viewMode === 'cards' && (
        <ComparisonCards comparison={comparisonData} species={selectedSpecies as SpeciesCategory[]} />
      )}

      {viewMode === 'summary' && (
        <ComparisonSummary comparison={comparisonData} />
      )}

      {/* Synchronized View Controls */}
      {selectedSpecies.length > 1 && (
        <div className="info-card" style={{ padding: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <label className="checkbox">
              <input type="checkbox" checked={comparison.synchronizedViews} onChange={(e) => setSynchronizedViews(e.target.checked)} className="checkbox-input" />
              <span className="checkbox-label">Synchronize camera views</span>
            </label>
            <div style={{ display: 'flex', gap: 'var(--space-1)', marginLeft: 'auto' }}>
              {['cranial', 'caudal', 'lateral', 'medial', 'dorsal', 'palmar', 'threeQuarter'].map(view => (
                <button key={view} className="view-preset-btn" onClick={() => setComparisonView(view as any)}>
                  {view.slice(0,3).toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ComparisonTable({ comparison, species, expandedFeatures, setExpandedFeatures }: { comparison: SpeciesComparison; species: SpeciesCategory[]; expandedFeatures: string[]; setExpandedFeatures: React.Dispatch<React.SetStateAction<string[]>> }) {
  const features = Object.entries(comparison.features)

  return (
    <div className="info-card" style={{ overflow: 'auto' }}>
      <table className="comparison-table">
        <thead>
          <tr>
            <th style={{ width: '30%', minWidth: '200px' }}>Anatomical Feature</th>
            {species.map(s => (
              <th key={s} style={{ minWidth: '140px' }}>
                {SPECIES_LABELS[s]}
                <span style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 400, color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                  {comparison.verificationStatus === 'verified' ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map(([featureName, featureData]) => (
            <React.Fragment key={featureName}>
              <tr style={{ cursor: expandedFeatures.includes(featureName) ? 'default' : 'pointer' }} onClick={() => setExpandedFeatures(prev => prev.includes(featureName) ? prev.filter(f => f !== featureName) : [...prev, featureName])}>
                <td className="feature-name">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    {expandedFeatures.includes(featureName) ? <ChevronRight size={16} style={{ transform: 'rotate(90deg)' }} /> : <ChevronRight size={16} />}
                    {featureName}
                    <span style={{ fontSize: 'var(--font-size-xs)', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>
                      {featureData.category}
                    </span>
                  </span>
                </td>
                {species.map(s => {
                  const data = featureData.data[s] || { value: '—', present: true, development: 'normal', morphology: '', notes: '' }
                  return (
                    <td key={s} style={{ position: 'relative' }}>
                      <div style={{
                        fontSize: 'var(--font-size-sm)',
                        opacity: data.present ? 1 : 0.5,
                        fontStyle: data.present ? 'normal' : 'italic',
                      }}>
                        {data.value || (data.present ? 'Present' : 'Absent')}
                      </div>
                      {!data.present && (
                        <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, background: 'var(--color-text-primary)', color: 'var(--color-text-inverse)', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap', zIndex: 10 }}>
                          Absent in this species
                        </div>
                      )}
                    </td>
                  )
                })}
              </tr>
              {expandedFeatures.includes(featureName) && (
                <tr>
                  <td colSpan={species.length + 1} style={{ padding: 'var(--space-4)', background: 'var(--color-bg-tertiary)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: `1fr repeat(${species.length}, 1fr)`, gap: 'var(--space-3)' }}>
                      <div><strong>Detail</strong></div>
                      {species.map(s => <div key={s}><strong>{SPECIES_LABELS[s]}</strong></div>)}
                      <div><strong>Category</strong></div>
                      {species.map(() => <div>{comparison.features[featureName].category}</div>)}
                      <div><strong>Significance</strong></div>
                      {species.map(() => <div><span className="info-card-badge">{comparison.features[featureName].significance}</span></div>)}
                      <div><strong>Notes</strong></div>
                      {species.map(s => {
                        const data = comparison.features[featureName].data[s] || {}
                        return <div key={s}>{data.notes || data.morphology || '—'}</div>
                      })}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ComparisonCards({ comparison, species }: { comparison: SpeciesComparison; species: SpeciesCategory[] }) {
  return (
    <div className="comparison-grid">
      {species.map(s => {
        const spec = SPECIES_INFO.find(sp => sp.id === s)
        return (
          <div key={s} className="comparison-card">
            <div className="comparison-card-header">
              <span className="comparison-card-species">{SPECIES_LABELS[s]}</span>
              {spec?.verified ? <CheckCircle size={16} style={{ color: 'var(--color-success)' }} /> : <AlertCircle size={16} style={{ color: 'var(--color-warning)' }} />}
            </div>
            <div className="comparison-card-viewer">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                <span>3D View: {comparison.structureName}</span>
              </div>
            </div>
            <div className="comparison-card-content">
              <h4 style={{ marginBottom: 'var(--space-3)' }}>Key Features</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {Object.entries(comparison.features).slice(0, 5).map(([featureName, featureData]) => {
                  const data = featureData.data[s] || { value: '—', present: true, development: 'normal' }
                  return (
                    <div key={featureName} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                      <span>{featureName}</span>
                      <span style={{
                        fontWeight: 500,
                        opacity: data.present ? 1 : 0.5,
                        color: data.present ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                      }}>
                        {data.value || (data.present ? 'Present' : 'Absent')}
                        {data.development !== 'normal' && <span style={{ marginLeft: 'var(--space-1)', fontSize: '10px' }}>({data.development})</span>}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )})}
    </div>
  )
}

function ComparisonSummary({ comparison }: { comparison: SpeciesComparison }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Comparative Summary</h3>
        <p className="info-card-content" style={{ whiteSpace: 'pre-wrap' }}>{comparison.summary}</p>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Distinguishing Landmarks</h3>
        <ul className="info-card-list">
          {comparison.distinguishingLandmarks.map((lm, i) => (
            <li key={i}>{lm}</li>
          ))}
        </ul>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Practical Examination Guide</h3>
        <p className="info-card-content" style={{ whiteSpace: 'pre-wrap' }}>{comparison.practicalExamGuide}</p>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Functional Significance</h3>
        <p className="info-card-content" style={{ whiteSpace: 'pre-wrap' }}>{comparison.functionalSignificance}</p>
      </div>
    </div>
  )
}
