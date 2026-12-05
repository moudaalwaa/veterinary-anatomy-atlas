import { Bone, Dumbbell, Layers, Compass, HelpCircle } from 'lucide-react'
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