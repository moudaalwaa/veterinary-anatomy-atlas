# Veterinary Thoracic Limb Anatomy Atlas

An interactive, scientifically accurate web application for studying the thoracic limb (forelimb) anatomy of eight domestic animal species.

## Features

### Species Coverage
- **Equine** - Horse (*Equus ferus caballus*)
- **Bovine** - Cattle/Ox/Cow (*Bos taurus*)
- **Buffalo** - Water Buffalo (*Bubalus bubalis*)
- **Ovine** - Sheep (*Ovis aries*)
- **Caprine** - Goat (*Capra hircus*)
- **Camelid** - Dromedary Camel (*Camelus dromedarius*)
- **Canine** - Dog (*Canis lupus familiaris*)
- **Porcine** - Pig (*Sus scrofa domesticus*)

### Core Functionality
- **Interactive 3D Viewer** - Rotate, zoom, pan, anatomical view presets (9 views)
- **Bone Atlas** - Complete thoracic limb bones with clickable landmarks
- **Muscle Atlas** - Muscles organized by region with origin/insertion/action/innervation
- **Left/Right Identification** - Systematic procedure with test-yourself mode
- **Cross-Species Comparison** - Side-by-side comparison tables with distinguishing features
- **Practical Examination Mode** - 8 quiz types, 3 difficulty levels, scoring
- **Global Search** - Search by bone, muscle, landmark, species, region, synonyms
- **Anatomical Layers** - Toggle bones, muscles, joints, tendons independently
- **Verification Status** - All data tracked with source references

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone/navigate to project
cd veterinary-anatomy-atlas

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The development server will start at `http://localhost:3000`

## Project Structure

```
veterinary-anatomy-atlas/
├── index.html                 # Entry HTML
├── package.json               # Dependencies & scripts
├── tsconfig.json              # TypeScript config
├── vite.config.ts             # Vite config
├── README.md                  # This file
├── public/                    # Static assets
│   ├── models/               # GLB/gltf 3D models (to be added)
│   └── illustrations/        # SVG fallback illustrations (to be added)
└── src/
    ├── main.tsx              # React entry point
    ├── App.tsx               # Main app component
    ├── styles/
    │   └── index.css         # Complete design system
    ├── types/
    │   └── anatomy.ts        # 400+ lines of TypeScript interfaces
    ├── store/
    │   └── appStore.ts       # Zustand state management
    ├── components/
    │   ├── Header.tsx        # Top navigation bar
    │   ├── Sidebar.tsx       # Species selection & structure list
    │   ├── AnimalCard.tsx    # Species selection cards
    │   ├── StructureList.tsx # Anatomical region navigator
    │   ├── ViewerArea.tsx    # Three.js 3D canvas
    │   ├── ViewerControls.tsx # Camera/view controls
    │   ├── LayerControls.tsx # Anatomical layer toggles
    │   ├── LoadingOverlay.tsx # Loading states
    │   ├── RightPanel.tsx    # Detail panel with tabs
    │   ├── InfoTab.tsx       # Detailed anatomical info
    │   ├── LandmarksTab.tsx  # Clickable landmarks
    │   ├── ComparisonTab.tsx # Species comparison
    │   ├── IdentificationTab.tsx # Left/right ID guide
    │   └── QuizTab.tsx       # Practical examination
    ├── data/
    │   ├── database.ts       # Database loader & API
    │   ├── bones/
    │   │   ├── scapula.json  # Complete scapula data (all 8 species)
    │   │   └── humerus.json  # Complete humerus data (equine)
    │   └── muscles/          # Muscle data (to be added)
    └── utils/
        └── modelLoader.ts    # GLB/gltf loader with fallbacks
```

## Anatomical Data Schema

The application uses a comprehensive TypeScript type system (`src/types/anatomy.ts`) covering:

- **Species & Categories** - 8 species in 6 groups
- **Bones** - Landmarks, articular surfaces, muscle attachments, left/right ID procedures
- **Muscles** - Origin, insertion, action, innervation, relationships, species variations
- **Comparisons** - Feature-by-feature species comparison tables
- **Quiz System** - 8 question types, 3 difficulties, structured feedback
- **Search & Navigation** - Breadcrumbs, global search with relevance scoring
- **Source References** - Textbook citations with edition, chapter, pages

### Key Data Files (to be populated)

| Structure | Status | File |
|-----------|--------|------|
| Scapula | ✅ Complete (8 species) | `src/data/bones/scapula.json` |
| Humerus | ✅ Equine complete | `src/data/bones/humerus.json` |
| Radius | ⏳ Pending | `src/data/bones/radius.json` |
| Ulna | ⏳ Pending | `src/data/bones/ulna.json` |
| Carpal Bones | ⏳ Pending | `src/data/bones/carpals.json` |
| Metacarpals | ⏳ Pending | `src/data/bones/metacarpals.json` |
| Phalanges | ⏳ Pending | `src/data/bones/phalanges.json` |
| Muscles | ⏳ Pending | `src/data/muscles/` |
| Comparisons | ⏳ Pending | `src/data/comparisons/` |

## Adding Anatomical Data

### Bone Data Format

Each bone JSON file contains species-keyed objects with:

```json
{
  "equine": {
    "id": "scapula",
    "scientificName": "Scapula",
    "commonName": "Scapula (Shoulder Blade)",
    "species": "equine",
    "region": "shoulder",
    "classification": "flat",
    "description": { ... },
    "landmarks": [ ... ],
    "articularSurfaces": [ ... ],
    "muscleAttachments": [ ... ],
    "relationships": { ... },
    "leftRightIdentification": { ... },
    "identificationGuide": { ... },
    "memoryAids": [ ... ],
    "modelAsset": { ... },
    "sourceReferences": [ ... ],
    "verificationStatus": "verified"
  }
}
```

### Adding New Species Data

1. Create JSON file in `src/data/bones/` or `src/data/muscles/`
2. Follow the exact TypeScript interface from `src/types/anatomy.ts`
3. Include ALL 8 species with species-specific variations
4. Add source references (textbook, edition, chapter, pages)
5. Set `verificationStatus`: `verified` | `pending` | `disputed` | `placeholder`
6. Import and register in `src/data/database.ts`

## 3D Model Integration

### Model Requirements
- Format: GLB (preferred) or glTF
- Separate meshes for each selectable structure
- Anatomical orientation (not Blender/Three.js default)
- Consistent naming: `structure_subpart` (e.g., `scapula_spine`, `humerus_head`)
- Optimized for web (< 500KB per bone ideal)

### Model Asset Structure
```typescript
{
  path: "/models/bones/equine/scapula.glb",
  format: "glb",
  hasSeparateMeshes: true,
  meshNames: ["scapula_body", "scapular_spine", "glenoid_cavity"],
  scale: 1.0,
  orientation: "anatomical",
  fallbackIllustration: "/illustrations/bones/equine/scapula_lateral.svg",
  license: "CC-BY-4.0",
  source: "Generated from CT data"
}
```

### Adding Models
1. Place GLB files in `public/models/bones/[species]/`
2. Place SVG fallbacks in `public/illustrations/bones/[species]/`
3. Update `modelAsset` in corresponding JSON data file
4. Test in ViewerArea component

## Anatomical View Presets

The viewer supports 9 anatomical views:

| View | Camera Position | Use Case |
|------|----------------|----------|
| Cranial | [0, 0, 8] | Anterior structures |
| Caudal | [0, 0, -8] | Posterior structures |
| Medial | [-8, 0, 0] | Medial surface |
| Lateral | [8, 0, 0] | Lateral surface (default) |
| Dorsal | [0, 8, 0] | Dorsal aspect |
| Palmar | [0, -8, 0] | Palmar/plantar aspect |
| Proximal | [0, 0, 10] | Proximal articulation |
| Distal | [0, 0, -10] | Distal articulation |
| 3/4 | [5, 5, 5] | General orientation |

Views are filtered per region (e.g., scapula only shows lateral/medial/cranial/caudal).

## Acceptance Tests

The application must pass these 10 workflows:

1. **TEST 1**: Select Horse → Thoracic Limb → Scapula → Lateral View → landmarks selectable
2. **TEST 2**: Click scapular spine → highlights location, explains anatomy
3. **TEST 3**: Open Left/Right ID → explains orientation procedure with species landmarks
4. **TEST 4**: Open Compare Species → shows scapula across all species with accurate explanations
5. **TEST 5**: Select Dog → Humerus → rotate, inspect landmarks, read description
6. **TEST 6**: Select muscle layer → click muscle → shows origin/insertion/action/innervation
7. **TEST 7**: Open Practical Exam → presents question, accepts answer, explains result
8. **TEST 8**: Search "greater tubercle" → returns relevant structures, opens in viewer
9. **TEST 9**: Select unverified species/structure → clearly identifies limitation
10. **TEST 10**: Tablet use → touch controls work, panels usable

## Scientific References

Primary sources used for verification:

1. **Dyce, Sack, and Wensing's Textbook of Veterinary Anatomy** (5th ed., 2018)
2. **König and Liebich's Veterinary Anatomy of Domestic Mammals** (3rd ed., 2013)
3. **Nomina Anatomica Veterinaria** (6th ed., 2017) - Standardized terminology
4. **Evans & de Lahunta - Miller's Anatomy of the Dog** (4th ed.) - Canine specifics
5. **CT/MRI-based 3D reconstructions** - For model validation

## Development Notes

### State Management
- **Zustand** store (`src/store/appStore.ts`) with persistence
- Viewer state, comparison state, search, breadcrumbs, quiz session, UI preferences
- All actions typed and tested

### Styling
- CSS Custom Properties for theming (light/dark mode)
- Responsive grid: Desktop (3-col) → Tablet (2-col + bottom panel) → Mobile (stacked)
- Professional veterinary atlas aesthetic
- Accessible: focus states, reduced motion, semantic HTML

### Performance
- Lazy loading of 3D models
- Model caching in `AnatomicalModelLoader`
- Only selected species/region loaded initially
- Optimized Three.js rendering (logarithmic depth buffer, efficient shadows)

## Current Limitations (v0.1.0)

### Implemented ✅
- Project architecture & type system
- Species selection dashboard (8 species)
- 3D viewer with anatomical views & layer toggles
- Right panel with 5 tabs (Info, Landmarks, Compare, ID, Quiz)
- Bone data for scapula (8 species) and humerus (equine)
- Database loader & model loader utilities
- Responsive UI with dark mode

### In Progress 🚧
- Complete bone atlas (radius, ulna, carpals, metacarpals, phalanges)
- Muscle atlas with all species variations
- Cross-species comparison engine (data-driven)
- Left/right ID for all bones
- Full quiz question database
- 3D model integration (awaiting GLB assets)

### Not Started ⏳
- GLB model assets (need to be created/sourced)
- SVG fallback illustrations
- Complete acceptance test automation
- Production deployment config

## Contributing

### Adding Anatomical Data
1. Verify against primary sources (Dyce/Sack/Wensing, König/Liebich, NAV)
2. Include ALL 8 species with specific variations
3. Add source references with edition/chapter/pages
4. Set appropriate verification status
5. Follow existing JSON structure exactly

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Functional React components with hooks
- JSDoc comments for complex functions

## License

MIT License - See LICENSE file for details.

Anatomical data sourced from standard veterinary textbooks - fair use for educational purposes.
3D model assets: CC-BY-4.0 (when available) or institutional licenses.

## Acknowledgments

- Veterinary anatomy educators worldwide
- Dyce, Sack & Wensing; König & Liebich for foundational texts
- International Committee on Veterinary Gross Anatomical Nomenclature (NAV)
- Open anatomy data initiatives

---

**Version**: 0.1.0 (Development)
**Last Updated**: 2024
**Status**: Active Development - Core architecture complete, data population in progress