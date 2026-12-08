import React, { useState } from 'react'
import { RotateCcw, Target, Maximize2, Bookmark, BookmarkPlus, Trash2, Map } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { AnatomicalView, AnatomicalRegion, SpeciesCategory } from '../types/anatomy'
import { TOURS } from '../data/tours'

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

interface SavedView {
  name: string
  species: string
  region: string
  view: AnatomicalView
  structureId: string | null
}

const SAVED_VIEWS_KEY = 'vet-atlas-saved-views-v1'

function loadSavedViews(): SavedView[] {
  try {
    const raw = localStorage.getItem(SAVED_VIEWS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SavedView[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function ViewerControls({ currentView, onViewChange, availableViews }: ViewerControlsProps) {
  const { setIsolatedStructure, resetViewer, viewer, setSelectedSpecies, setSelectedRegion, startTour, requestFocus } = useAppStore()
  const [savedViews, setSavedViews] = useState<SavedView[]>(loadSavedViews)
  const [showSaved, setShowSaved] = useState(false)
  const [showTours, setShowTours] = useState(false)

  const saveCurrentView = () => {
    if (!viewer.selectedSpecies || !viewer.selectedRegion) return
    const view: SavedView = {
      name: `${viewer.selectedRegion} · ${VIEW_LABELS[currentView]}${viewer.selectedStructure ? ` · ${viewer.selectedStructure}` : ''}`,
      species: viewer.selectedSpecies,
      region: viewer.selectedRegion,
      view: currentView,
      structureId: viewer.selectedStructure,
    }
    const next = [...savedViews, view]
    setSavedViews(next)
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next))
  }

  const restoreView = (saved: SavedView) => {
    setSelectedSpecies(saved.species as SpeciesCategory)
    setSelectedRegion(saved.region as AnatomicalRegion)
    onViewChange(saved.view)
    if (saved.structureId) requestFocus(saved.structureId)
    setShowSaved(false)
  }

  const deleteView = (index: number) => {
    const next = savedViews.filter((_, i) => i !== index)
    setSavedViews(next)
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next))
  }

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
        <button
          className="view-control-btn"
          onClick={() => { setShowTours(!showTours); setShowSaved(false) }}
          title="Guided tours"
          aria-label="Guided tours"
          aria-pressed={showTours}
        >
          <Map size={18} />
        </button>
        <button
          className="view-control-btn"
          onClick={() => { setShowSaved(!showSaved); setShowTours(false) }}
          title="Saved views"
          aria-label="Saved views"
          aria-pressed={showSaved}
        >
          <Bookmark size={18} />
        </button>
        <button
          className="view-control-btn"
          onClick={saveCurrentView}
          title="Save this view"
          aria-label="Save this view"
          disabled={!viewer.selectedSpecies || !viewer.selectedRegion}
        >
          <BookmarkPlus size={18} />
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

      {showTours && (
        <div className="viewer-popover" role="group" aria-label="Guided tours">
          {TOURS.map((tour) => (
            <button
              key={tour.id}
              className="popover-item"
              onClick={() => { startTour(tour.id); setShowTours(false) }}
            >
              <strong>{tour.title}</strong>
              <span>{tour.description}</span>
            </button>
          ))}
        </div>
      )}

      {showSaved && (
        <div className="viewer-popover" role="group" aria-label="Saved views">
          {savedViews.length === 0 && (
            <div className="popover-empty">No saved views yet — use the bookmark+ button to save this one.</div>
          )}
          {savedViews.map((saved, i) => (
            <div key={`${saved.name}-${i}`} className="popover-item-row">
              <button className="popover-item" onClick={() => restoreView(saved)}>
                <strong>{saved.name}</strong>
                <span>{saved.species} · {saved.region}</span>
              </button>
              <button
                className="view-control-btn"
                onClick={() => deleteView(i)}
                title="Delete saved view"
                aria-label="Delete saved view"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
