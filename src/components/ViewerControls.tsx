import React from 'react'
import { RotateCcw, Target, Maximize2 } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { AnatomicalView } from '../types/anatomy'

interface ViewerControlsProps {
  currentView: AnatomicalView
  onViewChange: (view: AnatomicalView) => void
  availableViews: AnatomicalView[]
}

const VIEW_LABELS: Record<AnatomicalView, string> = {
  cranial: 'Cranial',
  caudal: 'Caudal',
  medial: 'Medial',
  lateral: 'Lateral',
  dorsal: 'Dorsal',
  palmar: 'Palmar',
  proximal: 'Proximal',
  distal: 'Distal',
  threeQuarter: '3/4 View',
}

const VIEW_ICONS: Record<AnatomicalView, React.ReactNode> = {
  cranial: <Target size={14} />,
  caudal: <Target size={14} />,
  medial: <Target size={14} />,
  lateral: <Target size={14} />,
  dorsal: <Target size={14} />,
  palmar: <Target size={14} />,
  proximal: <Target size={14} />,
  distal: <Target size={14} />,
  threeQuarter: <Maximize2 size={14} />,
}

export function ViewerControls({ currentView, onViewChange, availableViews }: ViewerControlsProps) {
  const { setIsolatedStructure, resetViewer } = useAppStore()

  return (
    <div className="viewer-controls" role="group" aria-label="Viewer controls">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
        <button
          className="view-control-btn"
          onClick={() => setIsolatedStructure(null)}
          title="Clear isolation"
          aria-label="Clear isolation"
        >
          <RotateCcw size={18} />
        </button>
        <button
          className="view-control-btn"
          onClick={resetViewer}
          title="Reset camera"
          aria-label="Reset camera"
        >
          <Target size={18} />
        </button>
        <div className="view-control-divider" />

        <div className="view-presets" role="group" aria-label="Anatomical view presets">
          {availableViews.map((view) => (
            <button
              key={view}
              className={`view-preset-btn ${currentView === view ? 'active' : ''}`}
              onClick={() => onViewChange(view)}
              title={VIEW_LABELS[view]}
              aria-pressed={currentView === view}
            >
              {VIEW_ICONS[view]}
              <span style={{ display: 'none' }}>{VIEW_LABELS[view]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}