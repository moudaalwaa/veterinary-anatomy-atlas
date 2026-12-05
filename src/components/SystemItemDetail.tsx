import { BookOpen } from 'lucide-react'
import type { AnatomicalSystemItem } from '../data/systems'

const REGION_LABELS: Record<string, string> = {
  shoulder: 'Shoulder Region',
  brachium: 'Brachium (Arm)',
  antebrachium: 'Antebrachium (Forearm)',
  carpus: 'Carpus (Wrist)',
  metacarpus: 'Metacarpus',
  digits: 'Digits & Phalanges',
}

/**
 * Detail view for a system item (joint, ligament, nerve, artery, lymph
 * node, hoof) from systems.ts — the Assiut University textbook content.
 * Shown in the info panel when a joint sphere is clicked in the 3D view
 * or a system item is picked from search.
 */
export function SystemItemDetail({ item }: { item: AnatomicalSystemItem }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="info-card">
        <div className="info-card-header">
          <div>
            <h2 className="info-card-title" style={{ margin: 0, fontSize: 'var(--font-size-xl)' }}>
              {item.scientificName}
            </h2>
            <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              {item.name} • {REGION_LABELS[item.region] || item.region}
            </p>
          </div>
          <span className="info-card-badge" style={{ textTransform: 'capitalize' }}>{item.category}</span>
        </div>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Summary</h3>
        <p className="info-card-content" style={{ whiteSpace: 'pre-wrap' }}>{item.summary}</p>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {item.details.map((detail) => (
            <div key={detail.label}>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-1)' }}>
                {detail.label}
              </div>
              <p className="info-card-content" style={{ margin: 0 }}>{detail.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="info-card">
        <h3 className="panel-section-title" style={{ marginBottom: 'var(--space-3)' }}>Clinical Notes</h3>
        <p className="info-card-content" style={{ whiteSpace: 'pre-wrap' }}>{item.clinicalNotes}</p>
      </div>

      <div className="info-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <BookOpen size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
          Assiut University Thoracic Limb textbook, pp. {item.textbookPages}
        </span>
      </div>
    </div>
  )
}
