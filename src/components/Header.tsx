import React from 'react'
import { Sun, Moon, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { SearchBar } from './SearchBar'

export function Header() {
  const {
    ui,
    breadcrumbs,
    toggleSidebar,
    setTheme,
    clearBreadcrumbs,
  } = useAppStore()

  const [showHelp, setShowHelp] = React.useState(false)

  const handleBreadcrumbClick = (_index: number) => {
    // This would trigger navigation - for now just update breadcrumbs
    // In a full implementation, this would navigate to the selected breadcrumb
  }

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <button
          className="btn btn-ghost btn-icon"
          onClick={toggleSidebar}
          aria-label={ui.sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={ui.sidebarOpen}
        >
          {ui.sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
        <h1 className="header-title">
          Veterinary <span>Thoracic Limb Atlas</span>
        </h1>
      </div>

      <div className="header-center">
        <nav className="breadcrumbs" aria-label="Breadcrumb navigation" role="navigation">
          {breadcrumbs.length === 0 ? (
            <span className="breadcrumb-current">Select a species to begin</span>
          ) : (
            <React.Fragment>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.path}>
                  {index > 0 && <span className="breadcrumb-separator" aria-hidden="true">/</span>}
                  <button
                    className={`breadcrumb-item ${index === breadcrumbs.length - 1 ? 'breadcrumb-current' : ''}`}
                    onClick={() => handleBreadcrumbClick(index)}
                    disabled={index === breadcrumbs.length - 1}
                    aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}
                  >
                    {crumb.label}
                  </button>
                </React.Fragment>
              ))}
              {breadcrumbs.length > 0 && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={clearBreadcrumbs}
                  aria-label="Clear navigation history"
                >
                  <ChevronLeft size={14} />
                </button>
              )}
            </React.Fragment>
          )}
        </nav>
      </div>

      <div className="header-right">
        <SearchBar />
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setTheme(ui.theme === 'light' ? 'dark' : 'light')}
            aria-label={ui.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={ui.theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {ui.theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <div style={{ position: 'relative' }}>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setShowHelp((prev) => !prev)}
              aria-label="Help and documentation"
              aria-expanded={showHelp}
              title="Help"
            >
              <HelpCircle size={20} />
            </button>
            {showHelp && (
              <div
                className="info-card"
                role="dialog"
                aria-label="About this atlas"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '320px',
                  maxWidth: '90vw',
                  zIndex: 50,
                  padding: 'var(--space-4)',
                  boxShadow: 'var(--shadow-lg, 0 8px 24px rgba(0,0,0,0.2))',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                  <h3 style={{ margin: 0, fontSize: 'var(--font-size-base)' }}>About this atlas</h3>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setShowHelp(false)}
                    aria-label="Close help"
                  >
                    ✕
                  </button>
                </div>
                <p style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
                  Interactive atlas of the thoracic limb for 8 domestic species, based on the
                  Assiut University veterinary anatomy textbook.
                </p>
                <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <li>Pick a species in the sidebar, then a region to see its bones and muscles.</li>
                  <li>Click a structure in the list or the 3D viewer for details, landmarks and left/right identification.</li>
                  <li>Use the search box to find bones, muscles, landmarks and joints.</li>
                  <li>Compare species and take the practical exam from the right-hand panel.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}