import { CheckCircle, AlertCircle } from 'lucide-react'
import { BoneData, MuscleData } from '../types/anatomy'

interface InfoTabProps {
  structure: BoneData | MuscleData | null
  type: 'bone' | 'muscle' | null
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

const REGION_LABELS: Record<string, string> = {
  shoulder: 'Shoulder Region',
  brachium: 'Brachium (Arm)',
  antebrachium: 'Antebrachium (Forearm)',
  carpus: 'Carpus (Wrist)',
  metacarpus: 'Metacarpus',
  digits: 'Digits & Phalanges',
}

export function InfoTab({ structure, type }: InfoTabProps) {
  if (!structure || !type) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📋</div>
        <h3 className="empty-state-title">Select a Structure</h3>
        <p className="empty-state-text">
          Click on a bone or muscle in the viewer to see detailed anatomical information,
          landmarks, identification guides, and species comparisons.
        </p>
      </div>
    )
  }

  const isBone = type === 'bone'
  const boneData = structure as BoneData
  const muscleData = structure as MuscleData

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Structure Header */}
      <div className="info-card">
        <div className="info-card-header">
          <div>
            <h2 className="info-card-title" style={{ margin: 0, fontSize: 'var(--font-size-xl)' }}>
              {boneData.scientificName}
            </h2>
            <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              {boneData.commonName} • {SPECIES_LABELS[boneData.species] || boneData.species} • {REGION_LABELS[boneData.region] || boneData.region}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <span className="info-card-badge">{isBone ? 'Bone' : 'Muscle'}</span>
            <span className={`info-card-badge ${structure.verificationStatus === 'verified' ? '' : 'pending'}`}>
              {structure.verificationStatus === 'verified' ? (
                <>
                  <CheckCircle size={12} /> Verified
                </>
              ) : (
                <>
                  <AlertCircle size={12} /> {structure.verificationStatus}
                </>
              )}
            </span>
          </div>
        </div>

        {/* Synonyms */}
        {structure.synonyms && structure.synonyms.length > 0 && (
          <div style={{ marginTop: 'var(--space-3)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--color-border-light)' }}>
            <strong style={{ fontSize: 'var(--font-size-sm)' }}>Synonyms:</strong>
            <ul style={{ margin: 'var(--space-2) 0 0', paddingLeft: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              {structure.synonyms.map((syn, i) => <li key={i}>{syn}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* Description Section */}
      {isBone && (
        <>
          <section className="panel-section">
            <h3 className="panel-section-title">Anatomical Description</h3>
            <div className="info-card-content">
              <p><strong>General Shape:</strong> {boneData.description.generalShape}</p>
              <p><strong>Orientation:</strong> {boneData.description.orientation}</p>
              <p><strong>Proximal End:</strong> {boneData.description.proximalEnd}</p>
              <p><strong>Distal End:</strong> {boneData.description.distalEnd}</p>
              <p><strong>Surfaces:</strong></p>
              <ul style={{ marginLeft: 'var(--space-4)', marginTop: 'var(--space-1)' }}>
                {Object.entries(boneData.description.surfaces).map(([dir, desc]) => (
                  <li key={dir}><strong>{dir.charAt(0).toUpperCase() + dir.slice(1)}:</strong> {desc}</li>
                ))}
              </ul>
              <p><strong>Borders:</strong> {boneData.description.borders.join(', ')}</p>
            </div>
          </section>
        </>
      )}

      {!isBone && (
        <>
          <section className="panel-section">
            <h3 className="panel-section-title">Muscle Details</h3>
            <div className="info-card-content">
              <p><strong>Muscle Group:</strong> {muscleData.group}</p>
              <p><strong>Action:</strong> {muscleData.action.join('; ')}</p>
              <p><strong>Innervation:</strong> {muscleData.innervation}</p>
              <p><strong>Blood Supply:</strong> {muscleData.bloodSupply}</p>
            </div>
          </section>

          <section className="panel-section">
            <h3 className="panel-section-title">Attachments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Origins</h4>
                <ul className="info-card-list">
                  {muscleData.origin.map((att, i) => (
                    <li key={i}><strong>{att.boneName} - {att.landmarkName}:</strong> {att.description}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Insertions</h4>
                <ul className="info-card-list">
                  {muscleData.insertion.map((att, i) => (
                    <li key={i}><strong>{att.boneName} - {att.landmarkName}:</strong> {att.description}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="panel-section">
            <h3 className="panel-section-title">Relationships</h3>
            <div className="info-card-content">
              <p><strong>Superficial to:</strong> {muscleData.relationships.superficialTo.join(', ') || 'None'}</p>
              <p><strong>Deep to:</strong> {muscleData.relationships.deepTo.join(', ') || 'None'}</p>
              <p><strong>Medial to:</strong> {muscleData.relationships.medialTo.join(', ') || 'None'}</p>
              <p><strong>Lateral to:</strong> {muscleData.relationships.lateralTo.join(', ') || 'None'}</p>
              <p><strong>Synergists:</strong> {muscleData.relationships.synergists.join(', ') || 'None'}</p>
              <p><strong>Antagonists:</strong> {muscleData.relationships.antagonists.join(', ') || 'None'}</p>
            </div>
          </section>
        </>
      )}

      {/* Species Variations for Muscles */}
      {!isBone && (
        <section className="panel-section">
          <h3 className="panel-section-title">Species Variations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {Object.entries(muscleData.speciesVariations).map(([species, variation]) => (
              variation.present && (
                <div key={species} className="info-card" style={{ borderLeft: '3px solid var(--color-accent-primary)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 'var(--space-1)' }}>{SPECIES_LABELS[species] || species}</div>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{variation.description}</div>
                  {variation.originVariations && <div style={{ fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-1)' }}><strong>Origin:</strong> {variation.originVariations}</div>}
                  {variation.insertionVariations && <div style={{ fontSize: 'var(--font-size-xs)' }}><strong>Insertion:</strong> {variation.insertionVariations}</div>}
                  {variation.actionVariations && <div style={{ fontSize: 'var(--font-size-xs)' }}><strong>Action:</strong> {variation.actionVariations}</div>}
                </div>
              )
            ))}
          </div>
        </section>
      )}

      {/* Articular Surfaces for Bones */}
      {isBone && boneData.articularSurfaces && boneData.articularSurfaces.length > 0 && (
        <section className="panel-section">
          <h3 className="panel-section-title">Articular Surfaces</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {boneData.articularSurfaces.map((surface) => (
              <div key={surface.id} className="info-card">
                <div className="info-card-header">
                  <span className="info-card-title">{surface.name}</span>
                  <span className="info-card-badge">{surface.direction}</span>
                </div>
                <div className="info-card-content">
                  <p>{surface.description}</p>
                  <p><strong>Articulates with:</strong> {surface.articulatesWith}</p>
                  <p><strong>Shape:</strong> {surface.shape}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Relationships for Bones */}
      {isBone && (
        <section className="panel-section">
          <h3 className="panel-section-title">Anatomical Relationships</h3>
          <div className="info-card-content">
            <p><strong>Proximal articulations:</strong> {boneData.relationships.proximal.join(', ') || 'None'}</p>
            <p><strong>Distal articulations:</strong> {boneData.relationships.distal.join(', ') || 'None'}</p>
            <p><strong>Medial relationships:</strong> {boneData.relationships.medial.join(', ') || 'None'}</p>
            <p><strong>Lateral relationships:</strong> {boneData.relationships.lateral.join(', ') || 'None'}</p>
            <p><strong>Muscle attachments:</strong> {boneData.relationships.muscular.join(', ') || 'None'}</p>
            <p><strong>Neurovascular:</strong> {boneData.relationships.neurovascular.join(', ') || 'None'}</p>
          </div>
        </section>
      )}

      {/* Source References */}
      {structure.sourceReferences && structure.sourceReferences.length > 0 && (
        <section className="panel-section">
          <h3 className="panel-section-title">Source References</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {structure.sourceReferences.map((ref, i) => (
              <div key={i} className="info-card" style={{ fontSize: 'var(--font-size-sm)' }}>
                <p style={{ margin: 0, fontWeight: 500 }}>{ref.title}</p>
                <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)' }}>
                  {ref.authors.join(', ')} ({ref.year})
                  {ref.edition && <span>, {ref.edition}</span>}
                  {ref.chapter && <span>, Ch. {ref.chapter}</span>}
                  {ref.pages && <span>, pp. {ref.pages}</span>}
                </p>
                {ref.doi && <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 'var(--font-size-xs)' }}>DOI: {ref.doi}</a>}
                {ref.url && <a href={ref.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 'var(--font-size-xs)', display: 'block', marginTop: 'var(--space-1)' }}>{ref.url}</a>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
