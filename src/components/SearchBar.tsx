import React, { useState, useRef, useEffect } from 'react'
import { Search, X, Bone, Dumbbell, Landmark, Globe, Layers } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { anatomicalDatabase } from '../data/database'
import { SearchResult, SpeciesCategory, AnatomicalRegion, BreadcrumbItem } from '../types/anatomy'

const SPECIES_LABELS: Record<SpeciesCategory, string> = {
  equine: 'Horse',
  bovine: 'Cattle',
  buffalo: 'Buffalo',
  ovine: 'Sheep',
  caprine: 'Goat',
  camelid: 'Camel',
  canine: 'Dog',
  porcine: 'Pig',
}

const REGION_LABELS: Record<AnatomicalRegion, string> = {
  shoulder: 'Shoulder',
  brachium: 'Brachium (Arm)',
  antebrachium: 'Antebrachium (Forearm)',
  carpus: 'Carpus (Wrist)',
  metacarpus: 'Metacarpus',
  digits: 'Digits',
}

const TYPE_ICONS = {
  bone: Bone,
  muscle: Dumbbell,
  landmark: Landmark,
  species: Globe,
  region: Layers,
  comparison: Layers,
}

export function SearchBar() {
  const {
    searchQuery,
    searchResults,
    setSearchQuery,
    setSearchResults,
    clearSearch,
    pushBreadcrumb,
    selectStructure,
    selectSystemItem,
    setSelectedLandmark,
    setSelectedSpecies,
    setSelectedRegion,
    viewer: { selectedSpecies },
  } = useAppStore()

  const [showResults, setShowResults] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim().length >= 2) {
      // Search the anatomical database (bones, landmarks, muscles, system items)
      const results = anatomicalDatabase.search(query, selectedSpecies ?? undefined)
      setSearchResults(results)
      setShowResults(true)
    } else {
      setSearchResults([])
      setShowResults(false)
    }
  }

  const handleResultClick = (result: SearchResult) => {
    // Resolve the result against the database and open its detail view.
    // Search ran against the currently selected species (or equine), so
    // switch the viewer to the result's species/region as well.
    setSelectedSpecies(result.species)
    setSelectedRegion(result.region)
    if (result.type === 'bone' || result.type === 'muscle') {
      selectStructure(result.dataId, result.type)
    } else if (result.type === 'landmark' && result.parentBoneId) {
      // Landmarks live on a bone: select the parent bone, then highlight
      // the landmark itself.
      selectStructure(result.parentBoneId, 'bone')
      setSelectedLandmark(result.dataId)
    } else if (result.type === 'comparison') {
      // System items (joints, nerves, arteries, hoof) from systems.ts.
      selectSystemItem(result.dataId)
    }
    pushBreadcrumb({
      label: result.name,
      path: `/${result.species}/${result.region}/${result.dataId}`,
      type: result.type as unknown as BreadcrumbItem['type'],
      dataId: result.dataId,
    })
    clearSearch()
    setShowResults(false)
    if (inputRef.current) inputRef.current.blur()
  }

  const handleClear = () => {
    clearSearch()
    setShowResults(false)
    if (inputRef.current) inputRef.current.focus()
  }

  const getTypeIcon = (type: SearchResult['type']) => {
    const Icon = TYPE_ICONS[type] || Search
    return <Icon size={14} />
  }

  return (
    <div className="search-container" ref={containerRef}>
      <div className="search-input-wrapper" style={{ position: 'relative' }}>
        <Search className="search-icon" size={18} />
        <input
          ref={inputRef}
          type="text"
          className="input search-input"
          placeholder="Search bones, muscles, landmarks..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => {
            if (searchQuery.trim().length >= 2) setShowResults(true)
          }}
          onBlur={() => {
            // Delay to allow click on results
            setTimeout(() => setShowResults(false), 200)
          }}
          autoComplete="off"
          aria-label="Search anatomical structures"
          aria-expanded={showResults && searchResults.length > 0}
          aria-controls="search-results"
        />
        {searchQuery && (
          <button
            className="btn btn-ghost btn-icon"
            style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)' }}
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {showResults && searchResults.length > 0 && (
        <div id="search-results" className="search-results" role="listbox">
          {searchResults.map((result) => (
            <button
              key={result.id}
              className="search-result-item"
              role="option"
              onClick={() => handleResultClick(result)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleResultClick(result)
                }
              }}
            >
              <div className="search-result-name">
                {getTypeIcon(result.type)}
                {result.name}
                {result.matchedTerms.length > 0 && (
                  <React.Fragment>
                    {' '}
                    {result.matchedTerms.map((term, i) => (
                      <span key={i} className="search-result-highlight">{term}</span>
                    ))}
                  </React.Fragment>
                )}
              </div>
              <div className="search-result-meta">
                <span>{SPECIES_LABELS[result.species] || result.species}</span>
                <span>•</span>
                <span>{REGION_LABELS[result.region] || result.region}</span>
                <span>•</span>
                <span>{result.type}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {showResults && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
        <div className="search-results empty-state" style={{ padding: 'var(--space-4)' }}>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)' }}>
            No results found for &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      )}
    </div>
  )
}
