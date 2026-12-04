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
          <button
            className="btn btn-ghost btn-icon"
            aria-label="Help and documentation"
            title="Help"
          >
            <HelpCircle size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}