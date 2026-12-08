import { Bone, Dumbbell, Layers, Compass, HelpCircle, EyeOff, Eye, Droplet, Focus, LocateFixed, RotateCcw } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { InfoTab } from './InfoTab'
import { LandmarksTab } from './LandmarksTab'
import { ComparisonTab } from './ComparisonTab'
import { IdentificationTab } from './IdentificationTab'
import { QuizTab } from './QuizTab'
import { SystemItemDetail } from './SystemItemDetail'

const PANEL_TABS = [
  { id: 'info', label: 'Information', icon: <Bone size={16} /> },
  { id: 'landmarks', label: 'Landmarks', icon: <Compass size={16} /> },
  { id: 'comparison', label: 'Compare', icon: <Layers size={16} /> },
  { id: 'identification', label: 'Left/Right ID', icon: <HelpCircle size={16} /> },
  { id: 'quiz', label: 'Practical Exam', icon: <Dumbbell size={16} /> },
] as const

type PanelTabId = typeof PANEL_TABS[number]['id']

// Action bar for the selected structure — the anatomy-app way to work on
// one structure: hide it, fade it, isolate it, or fly the camera to it.
function StructureActionBar() {
  const {
    viewer,
    currentBone,
    currentMuscle,
    toggleHiddenStructure,
    clearHiddenStructures,
    toggleTransparentStructure,
    setIsolatedStructure,
    requestFocus,
  } = useAppStore()

  const selectedId = viewer.selectedStructure
  if (!selectedId || (!currentBone && !currentMuscle)) return null

  const name = currentBone?.commonName || currentMuscle?.commonName || selectedId
  const isHidden = viewer.hiddenStructures.includes(selectedId)
  const isFaded = viewer.transparentStructures.includes(selectedId)
  const isIsolated = viewer.isolatedStructure === selectedId

  return (
    <div className="structure-action-bar" role="group" aria-label={`Actions for ${name}`}>
      <span className="action-bar-name" title={name}>{name}</span>
      <button
        className={`action-bar-btn ${isHidden ? 'active' : ''}`}
        onClick={() => toggleHiddenStructure(selectedId)}
        title={isHidden ? 'Show this structure again' : 'Hide this structure'}
        aria-pressed={isHidden}
      >
        {isHidden ? <Eye size={15} /> : <EyeOff size={15} />}
        <span>{isHidden ? 'Show' : 'Hide'}</span>
      </button>
      <button
        className={`action-bar-btn ${isFaded ? 'active' : ''}`}
        onClick={() => toggleTransparentStructure(selectedId)}
        title="Fade this structure to a ghost"
        aria-pressed={isFaded}
      >
        <Droplet size={15} />
        <span>Fade</span>
      </button>
      <button
        className={`action-bar-btn ${isIsolated ? 'active' : ''}`}
        onClick={() => setIsolatedStructure(isIsolated ? null : selectedId)}
        title="Isolate: fade everything else"
        aria-pressed={isIsolated}
      >
        <Focus size={15} />
        <span>Isolate</span>
      </button>
      <button
        className="action-bar-btn"
        onClick={() => requestFocus(selectedId)}
        title="Fly the camera to this structure"
      >
        <LocateFixed size={15} />
        <span>Fly To</span>
      </button>
      {viewer.hiddenStructures.length > 0 && (
        <button
          className="action-bar-btn"
          onClick={() => {
            clearHiddenStructures()
            setIsolatedStructure(null)
          }}
          title="Show all hidden structures"
        >
          <RotateCcw size={15} />
          <span>Show all</span>
        </button>
      )}
    </div>
  )
}

export function RightPanel() {
  const {
    ui,
    viewer,
    currentBone,
    currentMuscle,
    currentSystemItem,
    openPanel,
    comparison,
  } = useAppStore()

  if (!ui.panelOpen || !ui.panelType) return null

  const activeTab = ui.panelType

  return (
    <aside className="right-panel" role="complementary" aria-label="Structure details">
      <div className="panel-tabs" role="tablist">
        {PANEL_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`panel-tab ${activeTab === tab.id ? 'active' : ''}`}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => openPanel(tab.id as PanelTabId)}
            disabled={!viewer.selectedStructure && (tab.id === 'landmarks' || tab.id === 'comparison' || tab.id === 'identification')}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <StructureActionBar />

      <div className="panel-content">
        {activeTab === 'info' && (currentSystemItem
          ? <SystemItemDetail item={currentSystemItem} />
          : <InfoTab structure={currentBone || currentMuscle} type={currentBone ? 'bone' : 'muscle'} />)}
        {activeTab === 'landmarks' && <LandmarksTab structure={currentBone} />}
        {activeTab === 'comparison' && <ComparisonTab structureId={comparison.structureId} structureType={comparison.structureType} />}
        {activeTab === 'identification' && <IdentificationTab structure={currentBone} />}
        {activeTab === 'quiz' && <QuizTab />}
      </div>
    </aside>
  )
}
