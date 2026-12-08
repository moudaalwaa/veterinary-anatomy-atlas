import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { anatomicalDatabase } from '../data/database'
import type { AnatomicalSystemItem } from '../data/systems'
import type {
  SpeciesCategory,
  AnatomicalRegion,
  AnatomicalView,
  LayerType,
  BoneData,
  MuscleData,
  ViewerState,
  ComparisonState,
  SearchResult,
  BreadcrumbItem,
  QuizSession,
  AppState,
} from '../types/anatomy'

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
  brachium: 'Brachium',
  antebrachium: 'Antebrachium',
  carpus: 'Carpus',
  metacarpus: 'Metacarpus',
  digits: 'Digits',
}

// Breadcrumbs are derived from the species + region, never left empty:
// the breadcrumb used to read "Select a species to begin" even with a
// species selected, because nothing ever populated it.
function breadcrumbsFor(species: SpeciesCategory | null, region: AnatomicalRegion | null) {
  if (!species) return []
  const crumbs: BreadcrumbItem[] = [
    {
      label: SPECIES_LABELS[species],
      path: `/species/${species}`,
      type: 'species' as const,
      dataId: species,
    },
  ]
  if (region) {
    crumbs.push({
      label: REGION_LABELS[region],
      path: `/species/${species}/${region}`,
      type: 'region' as const,
      dataId: region,
    })
  }
  return crumbs
}

interface AppStore extends AppState {
  // Viewer actions
  setSelectedSpecies: (species: SpeciesCategory | null) => void
  setSelectedRegion: (region: AnatomicalRegion | null) => void
  setSelectedStructure: (structureId: string | null) => void
  setSelectedLandmark: (landmarkId: string | null) => void
  setCurrentView: (view: AnatomicalView) => void
  toggleLayer: (layer: LayerType) => void
  setActiveLayers: (layers: LayerType[]) => void
  setIsolatedStructure: (structureId: string | null) => void
  toggleTransparentStructure: (structureId: string) => void
  clearTransparentStructures: () => void
  toggleLabels: () => void
  toggleHiddenStructure: (structureId: string) => void
  clearHiddenStructures: () => void
  setDissectTool: (tool: 'select' | 'hide' | 'fade') => void
  toggleXray: () => void
  toggleAttachments: () => void
  setExplodeFactor: (factor: number) => void
  requestFocus: (structureId: string) => void
  setQuiz3D: (quiz: { mode: 'find' | 'identify' | null; targetId?: string | null; targetLabel?: string | null }) => void
  answerQuiz3D: (clickedId: string) => void
  clearQuiz3D: () => void
  startTour: (tourId: string) => void
  setTourStep: (step: number) => void
  nextTourStep: () => void
  prevTourStep: () => void
  exitTour: () => void
  setCameraPosition: (position: [number, number, number]) => void
  setCameraTarget: (target: [number, number, number]) => void
  resetViewer: () => void

  // Comparison actions
  setComparisonStructure: (structureId: string, structureType: 'bone' | 'muscle') => void
  toggleComparisonSpecies: (species: SpeciesCategory) => void
  setComparisonSpecies: (species: SpeciesCategory[]) => void
  setSynchronizedViews: (synced: boolean) => void
  setComparisonView: (view: AnatomicalView) => void
  resetComparison: () => void

  // Search actions
  setSearchQuery: (query: string) => void
  setSearchResults: (results: SearchResult[]) => void
  clearSearch: () => void

  // Navigation actions
  setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void
  pushBreadcrumb: (breadcrumb: BreadcrumbItem) => void
  popBreadcrumb: () => void
  clearBreadcrumbs: () => void

  // Quiz actions
  setQuizSession: (session: QuizSession | null) => void
  updateQuizScore: (score: number) => void
  addIncorrectQuestion: (questionId: string) => void
  completeQuiz: () => void

  // UI actions
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  openPanel: (type: 'info' | 'landmarks' | 'comparison' | 'identification' | 'quiz' | null) => void
  closePanel: () => void
  setTheme: (theme: 'light' | 'dark') => void
  setReducedMotion: (reduced: boolean) => void

  // Structure data
  setCurrentBone: (bone: BoneData | null) => void
  setCurrentMuscle: (muscle: MuscleData | null) => void
  setCurrentSystemItem: (item: AnatomicalSystemItem | null) => void
  // Select a structure (sidebar list or 3D mesh click): set the id AND resolve
  // the full bone/muscle record so the Info / Landmarks / Left-Right panels
  // have data to render, then open the info panel.
  selectStructure: (structureId: string, structureType: 'bone' | 'muscle') => void
  // Select a system item (joint / nerve / artery / hoof) from the 3D view
  // or search: resolve it from systems.ts and open the info panel.
  selectSystemItem: (systemItemId: string) => void
}

const defaultViewerState: ViewerState = {
  selectedSpecies: null,
  selectedRegion: null,
  selectedStructure: null,
  selectedLandmark: null,
  currentView: 'lateral',
  // All layers on by default: Mo wants to see the full real structure —
  // bones, joints, tendons and blood vessels — as soon as the viewer opens.
  activeLayers: ['bones', 'muscles', 'joints', 'tendons', 'neurovascular'],
  isolatedStructure: null,
  transparentStructures: [],
  hiddenStructures: [],
  labelsVisible: true,
  cameraPosition: [0, 0, 5],
  cameraTarget: [0, 0, 0],
  cameraCommand: null,
  dissectTool: 'select',
  xrayMode: false,
  showAttachments: false,
  explodeFactor: 0,
  quiz3D: { mode: null, targetId: null, targetLabel: null, lastAnswer: null },
  activeTour: null,
  tourStep: 0,
}

const defaultComparisonState: ComparisonState = {
  structureId: '',
  structureType: 'bone',
  selectedSpecies: [],
  synchronizedViews: true,
  currentView: 'lateral',
}

const defaultUIState = {
  sidebarOpen: true,
  panelOpen: false,
  panelType: null as 'info' | 'landmarks' | 'comparison' | 'identification' | 'quiz' | null,
  theme: 'light' as 'light' | 'dark',
  reducedMotion: false,
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Initial state
      viewer: defaultViewerState,
      comparison: defaultComparisonState,
      searchQuery: '',
      searchResults: [],
      breadcrumbs: [],
      quizSession: null,
      ui: defaultUIState,
      currentBone: null,
      currentMuscle: null,
      currentSystemItem: null,

      // Viewer actions
      setSelectedSpecies: (species) =>
        set((state) => {
          const region = species
            ? (state.viewer.selectedRegion ?? 'shoulder')
            : state.viewer.selectedRegion
          return {
            viewer: {
              ...state.viewer,
              selectedSpecies: species,
              // Picking a species with no region selected left the 3D viewer
              // blank (ThoracicLimbModel renders nothing without a region),
              // so users thought the 3D was broken. Default to the first
              // region so bones appear immediately. A region already chosen
              // is kept, so switching species compares the same region.
              selectedRegion: region,
              // Reframe to the new content: the camera used to stay on the
              // whole-limb framing while only one region renders, so a
              // picked species showed up ~200 px tall.
              cameraCommand: { kind: 'home', nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
            },
            breadcrumbs: breadcrumbsFor(species, region),
          }
        }),

      setSelectedRegion: (region) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            selectedRegion: region,
            // Same reframe as species select: each region has its own
            // extent, and the old camera never moved when the region did.
            cameraCommand: { kind: 'home', nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
          },
          breadcrumbs: breadcrumbsFor(state.viewer.selectedSpecies, region),
        })),

      setSelectedStructure: (structureId) =>
        set((state) => ({
          viewer: { ...state.viewer, selectedStructure: structureId },
        })),

      // Select a structure (sidebar list or 3D mesh click): set the id AND
      // resolve the full bone/muscle record so the Info / Landmarks /
      // Left-Right panels have data to render, then open the info panel.
      // Defaults to equine when no species is selected yet.
      selectStructure: (structureId, structureType) =>
        set((state) => {
          const species = state.viewer.selectedSpecies ?? 'equine'
          if (structureType === 'bone') {
            const bone = anatomicalDatabase.getBone(structureId, species) ?? null
            // Fly-to looks the structure up in the current region, so
            // selecting a structure from another region left the camera
            // behind (and, after a saved-view restore, on a blank viewer).
            // Move to the structure's own region first.
            const region = bone?.region ?? state.viewer.selectedRegion
            return {
              viewer: {
                ...state.viewer,
                selectedStructure: structureId,
                selectedRegion: region,
                cameraCommand: { kind: 'focus', structureId, nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
              },
              breadcrumbs: breadcrumbsFor(species, region),
              currentBone: bone,
              currentMuscle: null,
              currentSystemItem: null,
              ui: { ...state.ui, panelOpen: true, panelType: 'info' as const },
            }
          }
          const muscle = anatomicalDatabase.getMuscle(structureId, species) ?? null
          const muscleRegion = muscle?.region ?? state.viewer.selectedRegion
          return {
            viewer: {
              ...state.viewer,
              selectedStructure: structureId,
              selectedRegion: muscleRegion,
              cameraCommand: { kind: 'focus', structureId, nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
            },
            breadcrumbs: breadcrumbsFor(species, muscleRegion),
            currentBone: null,
            currentMuscle: muscle,
            currentSystemItem: null,
            ui: { ...state.ui, panelOpen: true, panelType: 'info' as const },
          }
        }),

      // Select a system item (joint / nerve / artery / hoof): resolve it
      // from systems.ts and open the info panel on its detail view.
      selectSystemItem: (systemItemId) =>
        set((state) => {
          const systemItem = anatomicalDatabase.getSystemItem(systemItemId) ?? null
          const region = systemItem?.region ?? state.viewer.selectedRegion
          return {
            viewer: {
              ...state.viewer,
              selectedStructure: systemItemId,
              selectedRegion: region,
              // Joint spheres fly the camera too (nerve/artery items resolve
              // to no 3D position, so the controller falls back to the view).
              cameraCommand: { kind: 'focus', structureId: systemItemId, nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
            },
            breadcrumbs: breadcrumbsFor(state.viewer.selectedSpecies, region),
            currentBone: null,
            currentMuscle: null,
            currentSystemItem: systemItem,
            ui: { ...state.ui, panelOpen: true, panelType: 'info' as const },
          }
        }),

      setSelectedLandmark: (landmarkId) =>
        set((state) => ({
          viewer: { ...state.viewer, selectedLandmark: landmarkId },
        })),

      setCurrentView: (view) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            currentView: view,
            cameraCommand: { kind: 'view', view, nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
          },
          comparison: { ...state.comparison, currentView: view },
        })),

      toggleLayer: (layer) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            activeLayers: state.viewer.activeLayers.includes(layer)
              ? state.viewer.activeLayers.filter((l) => l !== layer)
              : [...state.viewer.activeLayers, layer],
          },
        })),

      setActiveLayers: (layers) =>
        set((state) => ({
          viewer: { ...state.viewer, activeLayers: layers },
        })),

      setIsolatedStructure: (structureId) =>
        set((state) => ({
          viewer: { ...state.viewer, isolatedStructure: structureId },
        })),

      toggleTransparentStructure: (structureId) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            transparentStructures: state.viewer.transparentStructures.includes(structureId)
              ? state.viewer.transparentStructures.filter((s) => s !== structureId)
              : [...state.viewer.transparentStructures, structureId],
          },
        })),

      clearTransparentStructures: () =>
        set((state) => ({
          viewer: { ...state.viewer, transparentStructures: [] },
        })),

      toggleLabels: () =>
        set((state) => ({
          viewer: { ...state.viewer, labelsVisible: !state.viewer.labelsVisible },
        })),

      toggleHiddenStructure: (structureId) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            hiddenStructures: state.viewer.hiddenStructures.includes(structureId)
              ? state.viewer.hiddenStructures.filter((s) => s !== structureId)
              : [...state.viewer.hiddenStructures, structureId],
          },
        })),

      clearHiddenStructures: () =>
        set((state) => ({
          viewer: { ...state.viewer, hiddenStructures: [] },
        })),

      setDissectTool: (tool) =>
        set((state) => ({
          viewer: { ...state.viewer, dissectTool: tool },
        })),

      toggleXray: () =>
        set((state) => ({
          viewer: { ...state.viewer, xrayMode: !state.viewer.xrayMode },
        })),

      toggleAttachments: () =>
        set((state) => ({
          viewer: { ...state.viewer, showAttachments: !state.viewer.showAttachments },
        })),

      setExplodeFactor: (factor) =>
        set((state) => ({
          viewer: { ...state.viewer, explodeFactor: factor },
        })),

      requestFocus: (structureId) =>
        set((state) => {
          const species = state.viewer.selectedSpecies ?? 'equine'
          const record =
            anatomicalDatabase.getBone(structureId, species) ??
            anatomicalDatabase.getMuscle(structureId, species) ??
            anatomicalDatabase.getSystemItem(structureId) ??
            null
          const region = record?.region ?? state.viewer.selectedRegion
          return {
            viewer: {
              ...state.viewer,
              selectedRegion: region,
              cameraCommand: { kind: 'focus', structureId, nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
            },
            breadcrumbs: breadcrumbsFor(species, region),
          }
        }),

      setQuiz3D: (quiz) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            quiz3D: {
              mode: quiz.mode,
              targetId: quiz.targetId ?? null,
              targetLabel: quiz.targetLabel ?? null,
              lastAnswer: null,
            },
          },
        })),

      answerQuiz3D: (clickedId) =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            quiz3D: {
              ...state.viewer.quiz3D,
              lastAnswer: {
                correct: state.viewer.quiz3D.targetId === clickedId,
                clickedId,
                nonce: (state.viewer.quiz3D.lastAnswer?.nonce ?? 0) + 1,
              },
            },
          },
        })),

      clearQuiz3D: () =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            quiz3D: { mode: null, targetId: null, targetLabel: null, lastAnswer: null },
          },
        })),

      startTour: (tourId) =>
        set((state) => ({
          viewer: { ...state.viewer, activeTour: tourId, tourStep: 0 },
        })),

      setTourStep: (step) =>
        set((state) => ({
          viewer: { ...state.viewer, tourStep: step },
        })),

      nextTourStep: () =>
        set((state) => ({
          viewer: { ...state.viewer, tourStep: state.viewer.tourStep + 1 },
        })),

      prevTourStep: () =>
        set((state) => ({
          viewer: { ...state.viewer, tourStep: Math.max(0, state.viewer.tourStep - 1) },
        })),

      exitTour: () =>
        set((state) => ({
          viewer: { ...state.viewer, activeTour: null, tourStep: 0 },
        })),

      setCameraPosition: (position) =>
        set((state) => ({
          viewer: { ...state.viewer, cameraPosition: position },
        })),

      setCameraTarget: (target) =>
        set((state) => ({
          viewer: { ...state.viewer, cameraTarget: target },
        })),

      // Reset ONLY the camera/view and selection state. Previously this
      // restored the whole default viewer state, which wiped the selected
      // species and region — so "Reset camera" / "Reset View" dropped the
      // user back to the empty "Select a species" screen instead of just
      // moving the camera. Species, region and layer toggles are kept.
      resetViewer: () =>
        set((state) => ({
          viewer: {
            ...state.viewer,
            currentView: 'lateral',
            cameraPosition: [0, 0, 5],
            cameraTarget: [0, 0, 0],
            cameraCommand: { kind: 'home', nonce: (state.viewer.cameraCommand?.nonce ?? 0) + 1 },
            selectedStructure: null,
            selectedLandmark: null,
            isolatedStructure: null,
            transparentStructures: [],
            hiddenStructures: [],
            xrayMode: false,
            explodeFactor: 0,
            quiz3D: { mode: null, targetId: null, targetLabel: null, lastAnswer: null },
            activeTour: null,
            tourStep: 0,
          },
          currentBone: null,
          currentMuscle: null,
          currentSystemItem: null,
          ui: { ...state.ui, panelOpen: false, panelType: null },
        })),

      // Comparison actions
      setComparisonStructure: (structureId, structureType) =>
        set((state) => ({
          comparison: { ...state.comparison, structureId, structureType },
        })),

      toggleComparisonSpecies: (species) =>
        set((state) => ({
          comparison: {
            ...state.comparison,
            selectedSpecies: state.comparison.selectedSpecies.includes(species)
              ? state.comparison.selectedSpecies.filter((s) => s !== species)
              : [...state.comparison.selectedSpecies, species],
          },
        })),

      setComparisonSpecies: (species) =>
        set((state) => ({
          comparison: { ...state.comparison, selectedSpecies: species },
        })),

      setSynchronizedViews: (synced) =>
        set((state) => ({
          comparison: { ...state.comparison, synchronizedViews: synced },
        })),

      setComparisonView: (view) =>
        set((state) => ({
          comparison: { ...state.comparison, currentView: view },
        })),

      resetComparison: () =>
        set({
          comparison: defaultComparisonState,
        }),

      // Search actions
      setSearchQuery: (query) =>
        set({ searchQuery: query }),

      setSearchResults: (results) =>
        set({ searchResults: results }),

      clearSearch: () =>
        set({ searchQuery: '', searchResults: [] }),

      // Navigation actions
      setBreadcrumbs: (breadcrumbs) =>
        set({ breadcrumbs }),

      pushBreadcrumb: (breadcrumb) =>
        set((state) => ({
          breadcrumbs: [...state.breadcrumbs, breadcrumb],
        })),

      popBreadcrumb: () =>
        set((state) => ({
          breadcrumbs: state.breadcrumbs.slice(0, -1),
        })),

      clearBreadcrumbs: () =>
        set({ breadcrumbs: [] }),

      // Quiz actions
      setQuizSession: (session) =>
        set({ quizSession: session }),

      updateQuizScore: (score) =>
        set((state) => ({
          quizSession: state.quizSession
            ? { ...state.quizSession, score }
            : null,
        })),

      addIncorrectQuestion: (questionId) =>
        set((state) => ({
          quizSession: state.quizSession
            ? {
                ...state.quizSession,
                incorrectQuestions: [...state.quizSession.incorrectQuestions, questionId],
              }
            : null,
        })),

      completeQuiz: () =>
        set((state) => ({
          quizSession: state.quizSession
            ? { ...state.quizSession, completed: true, completedAt: new Date().toISOString() }
            : null,
        })),

      // UI actions
      toggleSidebar: () =>
        set((state) => ({
          ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen },
        })),

      setSidebarOpen: (open) =>
        set((state) => ({
          ui: { ...state.ui, sidebarOpen: open },
        })),

      openPanel: (type) =>
        set((state) => ({
          ui: { ...state.ui, panelOpen: type !== null, panelType: type },
        })),

      closePanel: () =>
        set((state) => ({
          ui: { ...state.ui, panelOpen: false, panelType: null },
        })),

      setTheme: (theme) =>
        set((state) => ({
          ui: { ...state.ui, theme },
        })),

      setReducedMotion: (reduced) =>
        set((state) => ({
          ui: { ...state.ui, reducedMotion: reduced },
        })),

      // Structure data
      setCurrentBone: (bone) =>
        set({ currentBone: bone }),

      setCurrentMuscle: (muscle) =>
        set({ currentMuscle: muscle }),

      setCurrentSystemItem: (item) =>
        set({ currentSystemItem: item }),
    }),
    {
      name: 'veterinary-anatomy-atlas',
      partialize: (state) => ({
        ui: state.ui,
        // Don't persist viewer state, comparison state, search, breadcrumbs, quiz
      }),
    }
  )
)