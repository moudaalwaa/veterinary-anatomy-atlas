import React, { useState, useRef, useEffect } from 'react'
import { Search, X, Bone, Dumbbell, Landmark, Globe, Layers } from 'lucide-react'
import { useAppStore } from '../store/appStore'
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
      // In a real implementation, this would search the anatomical database
      // For now, we'll show mock results
      const mockResults = generateMockResults(query, selectedSpecies)
      setSearchResults(mockResults)
      setShowResults(true)
    } else {
      setSearchResults([])
      setShowResults(false)
    }
  }

  const handleResultClick = (result: SearchResult) => {
    // Navigate to the result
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

// Mock search results generator - in production this would query the anatomical database
function generateMockResults(query: string, species: SpeciesCategory | null): SearchResult[] {
  const lowerQuery = query.toLowerCase()
  const results: SearchResult[] = []

  // Mock bone data
  const bones = [
    { id: 'scapula', name: 'Scapula', scientificName: 'Scapula', region: 'shoulder' as AnatomicalRegion },
    { id: 'humerus', name: 'Humerus', scientificName: 'Humerus', region: 'brachium' as AnatomicalRegion },
    { id: 'radius', name: 'Radius', scientificName: 'Radius', region: 'antebrachium' as AnatomicalRegion },
    { id: 'ulna', name: 'Ulna', scientificName: 'Ulna', region: 'antebrachium' as AnatomicalRegion },
    { id: 'radial-carpal', name: 'Radial Carpal', scientificName: 'Os carpi radiale', region: 'carpus' as AnatomicalRegion },
    { id: 'intermediate-carpal', name: 'Intermediate Carpal', scientificName: 'Os carpi intermedium', region: 'carpus' as AnatomicalRegion },
    { id: 'ulnar-carpal', name: 'Ulnar Carpal', scientificName: 'Os carpi ulnare', region: 'carpus' as AnatomicalRegion },
    { id: 'accessory-carpal', name: 'Accessory Carpal', scientificName: 'Os carpi accessorium', region: 'carpus' as AnatomicalRegion },
    { id: 'mc3', name: 'Third Metacarpal', scientificName: 'Os metacarpale III', region: 'metacarpus' as AnatomicalRegion },
    { id: 'mc4', name: 'Fourth Metacarpal', scientificName: 'Os metacarpale IV', region: 'metacarpus' as AnatomicalRegion },
    { id: 'proximal-phalanx', name: 'Proximal Phalanx', scientificName: 'Phalanx proximalis', region: 'digits' as AnatomicalRegion },
    { id: 'middle-phalanx', name: 'Middle Phalanx', scientificName: 'Phalanx media', region: 'digits' as AnatomicalRegion },
    { id: 'distal-phalanx', name: 'Distal Phalanx', scientificName: 'Phalanx distalis', region: 'digits' as AnatomicalRegion },
  ]

  // Mock muscle data
  const muscles = [
    { id: 'supraspinatus', name: 'Supraspinatus', scientificName: 'Musculus supraspinatus', region: 'shoulder' as AnatomicalRegion },
    { id: 'infraspinatus', name: 'Infraspinatus', scientificName: 'Musculus infraspinatus', region: 'shoulder' as AnatomicalRegion },
    { id: 'subscapularis', name: 'Subscapularis', scientificName: 'Musculus subscapularis', region: 'shoulder' as AnatomicalRegion },
    { id: 'deltoideus', name: 'Deltoideus', scientificName: 'Musculus deltoideus', region: 'shoulder' as AnatomicalRegion },
    { id: 'biceps-brachii', name: 'Biceps Brachii', scientificName: 'Musculus biceps brachii', region: 'brachium' as AnatomicalRegion },
    { id: 'triceps-brachii', name: 'Triceps Brachii', scientificName: 'Musculus triceps brachii', region: 'brachium' as AnatomicalRegion },
    { id: 'brachialis', name: 'Brachialis', scientificName: 'Musculus brachialis', region: 'brachium' as AnatomicalRegion },
    { id: 'extensor-carpi-radialis', name: 'Extensor Carpi Radialis', scientificName: 'Musculus extensor carpi radialis', region: 'antebrachium' as AnatomicalRegion },
    { id: 'common-digital-extensor', name: 'Common Digital Extensor', scientificName: 'Musculus extensor digitorum communis', region: 'antebrachium' as AnatomicalRegion },
    { id: 'flexor-carpi-radialis', name: 'Flexor Carpi Radialis', scientificName: 'Musculus flexor carpi radialis', region: 'antebrachium' as AnatomicalRegion },
    { id: 'superficial-digital-flexor', name: 'Superficial Digital Flexor', scientificName: 'Musculus flexor digitorum superficialis', region: 'antebrachium' as AnatomicalRegion },
    { id: 'deep-digital-flexor', name: 'Deep Digital Flexor', scientificName: 'Musculus flexor digitorum profundus', region: 'antebrachium' as AnatomicalRegion },
  ]

  // Mock landmarks
  const landmarks = [
    { id: 'scapular-spine', name: 'Scapular Spine', scientificName: 'Spina scapulae', parentId: 'scapula' },
    { id: 'supraspinous-fossa', name: 'Supraspinous Fossa', scientificName: 'Fossa supraspinata', parentId: 'scapula' },
    { id: 'infraspinous-fossa', name: 'Infraspinous Fossa', scientificName: 'Fossa infraspinata', parentId: 'scapula' },
    { id: 'glenoid-cavity', name: 'Glenoid Cavity', scientificName: 'Cavitas glenoidalis', parentId: 'scapula' },
    { id: 'acromion', name: 'Acromion', scientificName: 'Acromion', parentId: 'scapula' },
    { id: 'greater-tubercle', name: 'Greater Tubercle', scientificName: 'Tuberculum majus', parentId: 'humerus' },
    { id: 'lesser-tubercle', name: 'Lesser Tubercle', scientificName: 'Tuberculum minus', parentId: 'humerus' },
    { id: 'intertubercular-groove', name: 'Intertubercular Groove', scientificName: 'Sulcus intertubercularis', parentId: 'humerus' },
    { id: 'deltoid-tuberosity', name: 'Deltoid Tuberosity', scientificName: 'Tuberositas deltoidea', parentId: 'humerus' },
    { id: 'radial-groove', name: 'Radial Groove', scientificName: 'Sulcus radialis', parentId: 'humerus' },
    { id: 'olecranon', name: 'Olecranon', scientificName: 'Olecranon', parentId: 'ulna' },
    { id: 'trochlear-notch', name: 'Trochlear Notch', scientificName: 'Incisura trochlearis', parentId: 'ulna' },
    { id: 'radial-head', name: 'Radial Head', scientificName: 'Caput radii', parentId: 'radius' },
    { id: 'styloid-process-radius', name: 'Styloid Process (Radius)', scientificName: 'Processus styloideus radii', parentId: 'radius' },
    { id: 'styloid-process-ulna', name: 'Styloid Process (Ulna)', scientificName: 'Processus styloideus ulnae', parentId: 'ulna' },
  ]

  const targetSpecies = species || 'equine'

  // Search bones
  bones.forEach((bone) => {
    const matchedTerms: string[] = []
    if (bone.name.toLowerCase().includes(lowerQuery)) matchedTerms.push(bone.name)
    if (bone.scientificName.toLowerCase().includes(lowerQuery)) matchedTerms.push(bone.scientificName)
    if (matchedTerms.length > 0) {
      results.push({
        id: `search-bone-${bone.id}`,
        type: 'bone',
        name: bone.name,
        scientificName: bone.scientificName,
        species: targetSpecies,
        region: bone.region,
        description: `${bone.name} of the ${SPECIES_LABELS[targetSpecies].toLowerCase()}`,
        matchedTerms,
        relevanceScore: 100,
        dataId: bone.id,
      })
    }
  })

  // Search muscles
  muscles.forEach((muscle) => {
    const matchedTerms: string[] = []
    if (muscle.name.toLowerCase().includes(lowerQuery)) matchedTerms.push(muscle.name)
    if (muscle.scientificName.toLowerCase().includes(lowerQuery)) matchedTerms.push(muscle.scientificName)
    if (matchedTerms.length > 0) {
      results.push({
        id: `search-muscle-${muscle.id}`,
        type: 'muscle',
        name: muscle.name,
        scientificName: muscle.scientificName,
        species: targetSpecies,
        region: muscle.region,
        description: `${muscle.name} of the ${SPECIES_LABELS[targetSpecies].toLowerCase()}`,
        matchedTerms,
        relevanceScore: 90,
        dataId: muscle.id,
      })
    }
  })

  // Search landmarks
  landmarks.forEach((landmark) => {
    const matchedTerms: string[] = []
    if (landmark.name.toLowerCase().includes(lowerQuery)) matchedTerms.push(landmark.name)
    if (landmark.scientificName.toLowerCase().includes(lowerQuery)) matchedTerms.push(landmark.scientificName)
    if (matchedTerms.length > 0) {
      results.push({
        id: `search-landmark-${landmark.id}`,
        type: 'landmark',
        name: landmark.name,
        scientificName: landmark.scientificName,
        species: targetSpecies,
        region: 'shoulder' as AnatomicalRegion, // Would be derived from parent bone
        description: `${landmark.name} on the ${SPECIES_LABELS[targetSpecies].toLowerCase()}`,
        matchedTerms,
        relevanceScore: 80,
        dataId: landmark.id,
      })
    }
  })

  // Sort by relevance and limit
  return results
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 10)
}