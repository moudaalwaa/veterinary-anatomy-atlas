import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { ViewerArea } from './components/ViewerArea'
import { RightPanel } from './components/RightPanel'
import { useAppStore } from './store/appStore'

function App() {
  const { ui } = useAppStore()

  return (
    <div className={`app ${ui.sidebarOpen ? '' : 'sidebar-collapsed'} ${ui.panelOpen ? 'panel-open' : ''}`} data-theme={ui.theme}>
      <Header />
      <Sidebar />
      <ViewerArea />
      <RightPanel />
    </div>
  )
}

export default App
