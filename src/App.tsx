import { useEffect } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { ViewerArea } from './components/ViewerArea'
import { RightPanel } from './components/RightPanel'
import { useAppStore } from './store/appStore'

function App() {
  const { ui } = useAppStore()

  // Theme the whole document, not just the .app div: <body> shows through
  // the empty grid track when the right panel is closed, and it only sees
  // the dark variables when data-theme is set on <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = ui.theme
  }, [ui.theme])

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
