import React, { useState } from 'react'
import { Layers, ChevronRight, Globe, BookOpen, AlertCircle, CheckCircle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { anatomicalDatabase } from '../data/database'
import { SpeciesCategory, SpeciesComparison, SpeciesInfo } from '../types/anatomy'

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
  { id: 'camelid', name: 'Camelid', commonName: 'Camel', group: 'camelid', scientificName: 'Camelus dromedarius', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: false, radiusUlnaFused: true, metacarpalFusion: '', carpalBoneCount: 7, verified: true, referenceSources: [] },
  { id: 'canine', name: 'Canine', commonName: 'Dog', group: 'canine', scientificName: 'Canis lupus familiaris', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: true, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 7, verified: true, referenceSources: [] },
  { id: 'porcine', name: 'Porcine', commonName: 'Pig', group: 'porcine', scientificName: 'Sus scrofa domesticus', description: '', thoracicLimbCharacteristics: '', digitFormula: '', weightBearingDigits: [], accessoryDigits: [], hasAcromion: false, ulnaComplete: true, radiusUlnaFused: false, metacarpalFusion: '', carpalBoneCount: 8, verified: true, referenceSources: [] },
]

export function ComparisonTab({ structureId, structureType }: ComparisonTabProps) {
  const { comparison, toggleComparisonSpecies, setComparisonView, setSynchronizedViews } = useAppStore()
  const [viewMode, setViewMode] = useState<'table' | 'cards' | 'summary'>('table')
  const [expandedFeatures, setExpandedFeatures] = useState<string[]>([])

  const comparisonData = React.useMemo(
    () => anatomicalDatabase.getComparison(structureId, structureType),
    [structureId, structureType],
  )
  const selectedSpecies = (comparison.selectedSpecies.length > 0 ? comparison.selectedSpecies : ['equine', 'bovine', 'canine']) as SpeciesCategory[]

  const toggleSpecies = (speciesId: SpeciesCategory) => {
    toggleComparisonSpecies(speciesId)
  }

  const isSpeciesSelected = (speciesId: SpeciesCategory) => selectedSpecies.includes(speciesId)

  if (!comparisonData) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <h3 className="empty-state-title">No Comparison Data</h3>
        <p className="empty-state-text">
          {structureId
            ? `There is no species comparison available for “${structureId}” yet. Select a bone or muscle from the sidebar or the 3D viewer first.`
            : 'Select a bone or muscle from the sidebar or the 3D viewer to compare it across species.'}
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Header Controls */}
      <div className="info-card" style={{ padding: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>
            Compare {structureType === 'bone' ? 'Bone' : 'Muscle'}: {comparisonData.structureName}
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

      {(comparison.sourceReferences?.length > 0 || comparison.pages) && (
        <div className="info-card">
          <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Source References</h3>
          {comparison.sourceReferences?.length > 0 ? (
            <ul className="info-card-list">
              {comparison.sourceReferences.map((ref) => (
                <li key={ref.id}>
                  {ref.authors?.length > 0 ? `${ref.authors.join(', ')} (${ref.year}). ` : ''}{ref.title}
                  {ref.pages ? `, pp. ${ref.pages}` : ''}
                  {ref.edition ? ` (${ref.edition})` : ''}
                </li>
              ))}
            </ul>
          ) : (
            <p className="info-card-content" style={{ margin: 0 }}>
              Assiut University Thoracic Limb textbook, pp. {comparison.pages}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
