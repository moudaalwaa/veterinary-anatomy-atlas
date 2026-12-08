// Veterinary Thoracic Limb Anatomy Atlas - Core Type Definitions
// Based on Nomina Anatomica Veterinaria and standard veterinary anatomy references

// Type-only import (erased at compile time) — systems.ts only imports
// types from this file, so there is no runtime circular dependency.
import type { AnatomicalSystemItem } from '../data/systems'

// ============================================
// SPECIES AND CATEGORIES
// ============================================

export type SpeciesCategory =
  | 'equine'           // Horse
  | 'bovine'           // Cattle (ox/cow)
  | 'buffalo'          // Buffalo
  | 'ovine'            // Sheep
  | 'caprine'          // Goat
  | 'camelid'          // Camel
  | 'canine'           // Dog
  | 'porcine';         // Pig

export type SpeciesGroup =
  | 'equine'
  | 'greater_ruminant'     // Cattle + Buffalo
  | 'small_ruminant'       // Sheep + Goat
  | 'camelid'
  | 'canine'
  | 'porcine';

export interface SpeciesInfo {
  id: SpeciesCategory;
  name: string;
  commonName: string;
  group: SpeciesGroup;
  scientificName: string;
  description: string;
  thoracicLimbCharacteristics: string;
  digitFormula: string;
  weightBearingDigits: number[];
  accessoryDigits: number[];
  hasAcromion: boolean;
  ulnaComplete: boolean;
  radiusUlnaFused: boolean;
  metacarpalFusion: string;
  carpalBoneCount: number;
  verified: boolean;
  referenceSources: string[];
}

// ============================================
// ANATOMICAL DIRECTIONS AND REGIONS
// ============================================

export type AnatomicalDirection =
  | 'cranial' | 'caudal'
  | 'medial' | 'lateral'
  | 'proximal' | 'distal'
  | 'dorsal' | 'palmar'
  | 'rostral';

export type AnatomicalView =
  | 'cranial' | 'caudal'
  | 'medial' | 'lateral'
  | 'dorsal' | 'palmar'
  | 'proximal' | 'distal'
  | 'threeQuarter';

export type AnatomicalRegion =
  | 'shoulder'
  | 'brachium'
  | 'antebrachium'
  | 'carpus'
  | 'metacarpus'
  | 'digits';

export type BoneClassification =
  | 'long' | 'short' | 'flat' | 'irregular' | 'sesamoid';

export type LayerType =
  | 'bones' | 'muscles' | 'joints' | 'tendons' | 'neurovascular';

// ============================================
// BONE STRUCTURES
// ============================================

export interface BoneLandmark {
  id: string;
  name: string;
  officialName: string;
  description: string;
  position: AnatomicalDirection;
  surface: string;
  muscleAttachments: string[];
  ligamentAttachments: string[];
  clinicalSignificance: string;
  speciesVariations: Record<SpeciesCategory, LandmarkVariation>;
  modelCoordinates?: [number, number, number]; // For 3D model annotation
  verificationStatus: 'verified' | 'pending' | 'disputed' | 'absent';
}

export interface LandmarkVariation {
  present: boolean;
  description: string;
  morphology: string;
  development: 'normal' | 'reduced' | 'enlarged' | 'absent' | 'fused';
  notes: string;
}

export interface ArticularSurface {
  id: string;
  name: string;
  description: string;
  articulatesWith: string; // Bone ID it articulates with
  direction: AnatomicalDirection;
  shape: string;
  speciesVariations: Record<SpeciesCategory, string>;
}

export interface MuscleAttachment {
  muscleId: string;
  muscleName: string;
  attachmentType: 'origin' | 'insertion';
  landmarkId: string;
  description: string;
}

export interface BoneData {
  id: string;
  scientificName: string;
  commonName: string;
  synonyms: string[];
  species: SpeciesCategory;
  region: AnatomicalRegion;
  classification: BoneClassification;
  description: {
    generalShape: string;
    orientation: string;
    proximalEnd: string;
    distalEnd: string;
    surfaces: Record<AnatomicalDirection, string>;
    borders: string[];
  };
  landmarks: BoneLandmark[];
  articularSurfaces: ArticularSurface[];
  muscleAttachments: MuscleAttachment[];
  ligamentAttachments: string[];
  relationships: {
    proximal: string[];
    distal: string[];
    medial: string[];
    lateral: string[];
    muscular: string[];
    neurovascular: string[];
  };
  leftRightIdentification: LeftRightProcedure;
  identificationGuide: IdentificationGuide;
  memoryAids: MemoryAid[];
  modelAsset: ModelAsset;
  sourceReferences: SourceReference[];
  verificationStatus: 'verified' | 'pending' | 'disputed' | 'placeholder';
  lastVerified: string;
  verifiedBy: string;
}

export interface LeftRightProcedure {
  steps: IdentificationStep[];
  decisiveLandmarks: string[];
  commonMistakes: string[];
  speciesSpecificNotes: Record<SpeciesCategory, string>;
  symmetrical: boolean;
  limitations: string;
}

export interface IdentificationStep {
  step: number;
  instruction: string;
  anatomicalBasis: string;
  visualCue: string;
}

export interface IdentificationGuide {
  recognizableFeatures: string[];
  firstLandmarks: string[];
  distinguishingFeatures: string[];
  practicalExamTips: string[];
  commonMistakes: string[];
}

export interface MemoryAid {
  landmark: string;
  aid: string;
  type: 'mnemonic' | 'visual' | 'functional' | 'comparative';
}

export interface ModelAsset {
  path: string;
  format: 'glb' | 'gltf' | 'obj' | 'illustration';
  hasSeparateMeshes: boolean;
  meshNames: string[];
  scale: number;
  orientation: 'anatomical' | 'standard';
  fallbackIllustration?: string;
  license: string;
  source: string;
}

// ============================================
// MUSCLE STRUCTURES
// ============================================

export interface MuscleData {
  id: string;
  scientificName: string;
  commonName: string;
  synonyms: string[];
  species: SpeciesCategory;
  region: AnatomicalRegion;
  group: string;
  origin: MuscleAttachmentSite[];
  insertion: MuscleAttachmentSite[];
  action: string[];
  innervation: string;
  bloodSupply: string;
  relationships: {
    superficialTo: string[];
    deepTo: string[];
    medialTo: string[];
    lateralTo: string[];
    synergists: string[];
    antagonists: string[];
  };
  speciesVariations: Record<SpeciesCategory, MuscleVariation>;
  identification: MuscleIdentification;
  modelAsset: ModelAsset;
  sourceReferences: SourceReference[];
  verificationStatus: 'verified' | 'pending' | 'disputed' | 'placeholder';
}

export interface MuscleAttachmentSite {
  boneId: string;
  boneName: string;
  landmarkId: string;
  landmarkName: string;
  description: string;
  type: 'origin' | 'insertion';
}

export interface MuscleVariation {
  present: boolean;
  description: string;
  originVariations: string;
  insertionVariations: string;
  actionVariations: string;
  sizeDevelopment: 'normal' | 'reduced' | 'enlarged' | 'absent';
  notes: string;
}

export interface MuscleIdentification {
  keyFeatures: string[];
  palpationGuide: string;
  distinguishingFrom: string[];
  practicalExamTips: string[];
}

// ============================================
// SPECIES COMPARISON
// ============================================

export interface ComparisonFeature {
  feature: string;
  category: 'morphology' | 'development' | 'fusion' | 'presence' | 'orientation' | 'function';
  significance: 'major' | 'moderate' | 'minor' | 'diagnostic';
}

export interface SpeciesComparison {
  id: string;
  structureId: string;
  structureName: string;
  structureType: 'bone' | 'muscle' | 'landmark';
  species: SpeciesCategory[];
  features: Record<string, ComparisonFeatureEntry>;
  summary: string;
  distinguishingLandmarks: string[];
  practicalExamGuide: string;
  functionalSignificance: string;
  sourceReferences: SourceReference[];
  verificationStatus: 'verified' | 'pending' | 'disputed';
  // Textbook pages for the comparison (comparisons.json carries `pages`).
  pages?: string;
}

export interface ComparisonFeatureData {
  value: string;
  present: boolean;
  development: 'normal' | 'reduced' | 'enlarged' | 'absent' | 'fused';
  morphology: string;
  notes: string;
}

export interface ComparisonFeatureEntry {
  category: 'morphology' | 'development' | 'fusion' | 'presence' | 'orientation' | 'function';
  significance: 'major' | 'moderate' | 'minor' | 'diagnostic';
  data: Record<SpeciesCategory, ComparisonFeatureData>;
}

// ============================================
// PRACTICAL EXAMINATION
// ============================================

export type QuizType =
  | 'bone_identification'
  | 'muscle_identification'
  | 'landmark_identification'
  | 'left_right_determination'
  | 'species_identification'
  | 'comparative_anatomy'
  | 'anatomical_orientation'
  | 'mixed';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  id: string;
  type: QuizType;
  difficulty: DifficultyLevel;
  species: SpeciesCategory | 'multiple' | 'unknown';
  question: string;
  imageAsset?: string;
  modelView?: AnatomicalView;
  highlightedStructure?: string;
  options: QuizOption[];
  correctAnswer: string;
  explanation: AnswerExplanation;
  relatedStructures: string[];
  tags: string[];
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface AnswerExplanation {
  correct: string;
  anatomicalBasis: string;
  keyLandmark: string;
  comparisonWithAlternatives: string;
  atlasLink: string;
}

export interface QuizSession {
  id: string;
  type: QuizType;
  difficulty: DifficultyLevel;
  species: SpeciesCategory[];
  questionCount: number;
  questions: QuizQuestion[];
  score: number;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
  incorrectQuestions: string[];
}

// ============================================
// SEARCH AND NAVIGATION
// ============================================

export interface SearchResult {
  id: string;
  type: 'bone' | 'muscle' | 'landmark' | 'species' | 'region' | 'comparison';
  name: string;
  scientificName: string;
  species: SpeciesCategory;
  region: AnatomicalRegion;
  description: string;
  matchedTerms: string[];
  relevanceScore: number;
  dataId: string;
  // For landmark results: the id of the bone the landmark belongs to.
  parentBoneId?: string;
}

export interface BreadcrumbItem {
  label: string;
  path: string;
  type: 'species' | 'region' | 'structure' | 'landmark' | 'comparison' | 'quiz';
  dataId?: string;
}

// ============================================
// SOURCE REFERENCES
// ============================================

export interface SourceReference {
  id: string;
  type: 'textbook' | 'journal' | 'atlas' | 'database' | 'expert_review';
  title: string;
  authors: string[];
  year: number;
  edition?: string;
  chapter?: string;
  pages?: string;
  doi?: string;
  url?: string;
  notes?: string;
}

// ============================================
// APPLICATION STATE
// ============================================

/** One camera move request. The in-canvas CameraController consumes it by
 *  nonce and performs a single eased tween — it never lerps every frame,
 *  so it never fights the user's orbiting (anatomy-app behaviour). */
export interface CameraCommand {
  kind: 'view' | 'focus' | 'home';
  view?: AnatomicalView;
  structureId?: string;
  nonce: number;
}

export interface Quiz3DState {
  mode: 'find' | 'identify' | null;
  targetId: string | null;
  targetLabel: string | null;
  lastAnswer: { correct: boolean; clickedId: string; nonce: number } | null;
}

export interface ViewerState {
  selectedSpecies: SpeciesCategory | null;
  selectedRegion: AnatomicalRegion | null;
  selectedStructure: string | null;
  selectedLandmark: string | null;
  currentView: AnatomicalView;
  activeLayers: LayerType[];
  isolatedStructure: string | null;
  transparentStructures: string[];
  hiddenStructures: string[];
  labelsVisible: boolean;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  cameraCommand: CameraCommand | null;
  dissectTool: 'select' | 'hide' | 'fade';
  xrayMode: boolean;
  showAttachments: boolean;
  explodeFactor: number;
  quiz3D: Quiz3DState;
  activeTour: string | null;
  tourStep: number;
}

export interface ComparisonState {
  structureId: string;
  structureType: 'bone' | 'muscle';
  selectedSpecies: SpeciesCategory[];
  synchronizedViews: boolean;
  currentView: AnatomicalView;
}

export interface AppState {
  viewer: ViewerState;
  comparison: ComparisonState;
  searchQuery: string;
  searchResults: SearchResult[];
  breadcrumbs: BreadcrumbItem[];
  quizSession: QuizSession | null;
  ui: {
    sidebarOpen: boolean;
    panelOpen: boolean;
    panelType: 'info' | 'landmarks' | 'comparison' | 'identification' | 'quiz' | null;
    theme: 'light' | 'dark';
    reducedMotion: boolean;
  };
  currentBone: BoneData | null;
  currentMuscle: MuscleData | null;
  // System item (joint / nerve / artery / hoof) selected from the 3D view
  // or search — rendered by SystemItemDetail in the info panel.
  currentSystemItem: AnatomicalSystemItem | null;
}

// ============================================
// UI COMPONENT PROPS
// ============================================

export interface AnimalCardProps {
  species: SpeciesInfo;
  selected: boolean;
  onSelect: (species: SpeciesCategory) => void;
}

export interface ViewerControlsProps {
  currentView: AnatomicalView;
  onViewChange: (view: AnatomicalView) => void;
  activeLayers: LayerType[];
  onLayerToggle: (layer: LayerType) => void;
  onResetCamera: () => void;
  onIsolate: (structureId: string | null) => void;
  labelsVisible: boolean;
  onLabelsToggle: () => void;
  availableViews: AnatomicalView[];
}

export interface InfoPanelProps {
  structure: BoneData | MuscleData | null;
  type: 'bone' | 'muscle' | 'landmark';
  activeTab: 'description' | 'landmarks' | 'identification' | 'relationships' | 'comparison' | 'memory';
  onTabChange: (tab: string) => void;
  onLandmarkSelect: (landmarkId: string) => void;
  onCompareSpecies: () => void;
  onLeftRightGuide: () => void;
}

export interface LandmarkCardProps {
  landmark: BoneLandmark;
  selected: boolean;
  onSelect: (landmarkId: string) => void;
  species: SpeciesCategory;
}