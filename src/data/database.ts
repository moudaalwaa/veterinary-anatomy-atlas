// Anatomical Database Loader
// Loads and provides access to all textbook-verified anatomical data

import type {
  BoneData,
  MuscleData,
  SpeciesComparison,
  SpeciesCategory,
  AnatomicalRegion,
  QuizQuestion,
  QuizType,
  DifficultyLevel,
} from '../types/anatomy'
import { ANATOMICAL_SYSTEM_ITEMS, getSystemItem, type AnatomicalSystemItem } from './systems'

type BoneDataRecord = Record<string, BoneData & { species: string }>
type CarpalDataRecord = Record<string, Record<string, BoneData & { species: string }>>
type MuscleDataRecord = Record<string, MuscleData & { species: string }>

// Import bone data
import scapulaData from './bones/scapula.json'
import humerusData from './bones/humerus.json'
import radiusData from './bones/radius.json'
import ulnaData from './bones/ulna.json'
import carpalsData from './bones/carpals.json'
import metacarpal1Data from './bones/metacarpal-1.json'
import metacarpal2Data from './bones/metacarpal-2.json'
import metacarpal3Data from './bones/metacarpal-3.json'
import metacarpal4Data from './bones/metacarpal-4.json'
import metacarpal5Data from './bones/metacarpal-5.json'
import proxPhalanx2Data from './bones/proximal-phalanx-2.json'
import proxPhalanx3Data from './bones/proximal-phalanx-3.json'
import proxPhalanx4Data from './bones/proximal-phalanx-4.json'
import proxPhalanx5Data from './bones/proximal-phalanx-5.json'
import midPhalanx2Data from './bones/middle-phalanx-2.json'
import midPhalanx3Data from './bones/middle-phalanx-3.json'
import midPhalanx4Data from './bones/middle-phalanx-4.json'
import midPhalanx5Data from './bones/middle-phalanx-5.json'
import distPhalanx2Data from './bones/distal-phalanx-2.json'
import distPhalanx3Data from './bones/distal-phalanx-3.json'
import distPhalanx4Data from './bones/distal-phalanx-4.json'
import distPhalanx5Data from './bones/distal-phalanx-5.json'
import proxSesamoidsData from './bones/proximal-sesamoids.json'
import distSesamoidsData from './bones/distal-sesamoids.json'

// Import all 30 textbook muscle files
import trapeziusData from './muscles/trapezius.json'
import rhomboideusData from './muscles/rhomboideus.json'
import latissimusDorsiData from './muscles/latissimus-dorsi.json'
import brachiocephalicusData from './muscles/brachiocephalicus.json'
import pectoralisData from './muscles/pectoralis.json'
import serratusVentralisData from './muscles/serratus-ventralis.json'
import supraspinatusData from './muscles/supraspinatus.json'
import infraspinatusData from './muscles/infraspinatus.json'
import subscapularisData from './muscles/subscapularis.json'
import deltoideusData from './muscles/deltoideus.json'
import teresMajorData from './muscles/teres-major.json'
import teresMinorData from './muscles/teres-minor.json'
import coracobrachialisData from './muscles/coracobrachialis.json'
import articularisHumeriData from './muscles/articularis-humeri.json'
import bicepsBrachiiData from './muscles/biceps-brachii.json'
import brachialisData from './muscles/brachialis.json'
import tensorFasciaeData from './muscles/tensor-fasciae-antebrachii.json'
import tricepsBrachiiData from './muscles/triceps-brachii.json'
import anconeusData from './muscles/anconeus.json'
import extensorCarpiRadialisData from './muscles/extensor-carpi-radialis.json'
import commonDigitalExtensorData from './muscles/common-digital-extensor.json'
import lateralDigitalExtensorData from './muscles/lateral-digital-extensor.json'
import extensorCarpiObliquusData from './muscles/extensor-carpi-obliquus.json'
import supinatorData from './muscles/supinator.json'
import pronatorTeresData from './muscles/pronator-teres.json'
import flexorCarpiRadialisData from './muscles/flexor-carpi-radialis.json'
import flexorCarpiUlnarisData from './muscles/flexor-carpi-ulnaris.json'
import ulnarisLateralisData from './muscles/ulnaris-lateralis.json'
import superficialDigitalFlexorData from './muscles/superficial-digital-flexor.json'
import deepDigitalFlexorData from './muscles/deep-digital-flexor.json'

import comparisonData from './comparisons/comparisons.json'

const BONE_ID_ALIASES: Record<string, string> = {
  mc1: 'metacarpal-1',
  mc2: 'metacarpal-2',
  mc3: 'metacarpal-3',
  mc4: 'metacarpal-4',
  mc5: 'metacarpal-5',
  'proximal-phalanx': 'proximal-phalanx-3',
  'middle-phalanx': 'middle-phalanx-3',
  'distal-phalanx': 'distal-phalanx-3',
  'proximal-phalanx-1': 'proximal-phalanx-2',
  'distal-phalanx-1': 'distal-phalanx-2',
  'proximal-sesamoid': 'proximal-sesamoids',
  'distal-sesamoid': 'distal-sesamoids',
}

export function normalizeStructureId(id: string): string {
  return BONE_ID_ALIASES[id] || id
}

class AnatomicalDatabase {
  private bones: Map<string, Map<SpeciesCategory, BoneData>> = new Map()
  private muscles: Map<string, Map<SpeciesCategory, MuscleData>> = new Map()
  private comparisons: Map<string, SpeciesComparison> = new Map()
  private quizQuestions: QuizQuestion[] = []
  private initialized = false

  constructor() {
    this.initializeSync()
  }

  initializeSync(): void {
    if (this.initialized) return

    this.loadBoneData('scapula', scapulaData as unknown as BoneDataRecord)
    this.loadBoneData('humerus', humerusData as unknown as BoneDataRecord)
    this.loadBoneData('radius', radiusData as unknown as BoneDataRecord)
    this.loadBoneData('ulna', ulnaData as unknown as BoneDataRecord)
    this.loadCarpalData(carpalsData as unknown as CarpalDataRecord)
    this.loadBoneData('metacarpal-1', metacarpal1Data as unknown as BoneDataRecord)
    this.loadBoneData('metacarpal-2', metacarpal2Data as unknown as BoneDataRecord)
    this.loadBoneData('metacarpal-3', metacarpal3Data as unknown as BoneDataRecord)
    this.loadBoneData('metacarpal-4', metacarpal4Data as unknown as BoneDataRecord)
    this.loadBoneData('metacarpal-5', metacarpal5Data as unknown as BoneDataRecord)
    this.loadBoneData('proximal-phalanx-2', proxPhalanx2Data as unknown as BoneDataRecord)
    this.loadBoneData('proximal-phalanx-3', proxPhalanx3Data as unknown as BoneDataRecord)
    this.loadBoneData('proximal-phalanx-4', proxPhalanx4Data as unknown as BoneDataRecord)
    this.loadBoneData('proximal-phalanx-5', proxPhalanx5Data as unknown as BoneDataRecord)
    this.loadBoneData('middle-phalanx-2', midPhalanx2Data as unknown as BoneDataRecord)
    this.loadBoneData('middle-phalanx-3', midPhalanx3Data as unknown as BoneDataRecord)
    this.loadBoneData('middle-phalanx-4', midPhalanx4Data as unknown as BoneDataRecord)
    this.loadBoneData('middle-phalanx-5', midPhalanx5Data as unknown as BoneDataRecord)
    this.loadBoneData('distal-phalanx-2', distPhalanx2Data as unknown as BoneDataRecord)
    this.loadBoneData('distal-phalanx-3', distPhalanx3Data as unknown as BoneDataRecord)
    this.loadBoneData('distal-phalanx-4', distPhalanx4Data as unknown as BoneDataRecord)
    this.loadBoneData('distal-phalanx-5', distPhalanx5Data as unknown as BoneDataRecord)
    this.loadBoneData('proximal-sesamoids', proxSesamoidsData as unknown as BoneDataRecord)
    this.loadBoneData('distal-sesamoids', distSesamoidsData as unknown as BoneDataRecord)

    const muscleEntries: Array<[string, unknown]> = [
      ['trapezius', trapeziusData],
      ['rhomboideus', rhomboideusData],
      ['latissimus-dorsi', latissimusDorsiData],
      ['brachiocephalicus', brachiocephalicusData],
      ['pectoralis', pectoralisData],
      ['serratus-ventralis', serratusVentralisData],
      ['supraspinatus', supraspinatusData],
      ['infraspinatus', infraspinatusData],
      ['subscapularis', subscapularisData],
      ['deltoideus', deltoideusData],
      ['teres-major', teresMajorData],
      ['teres-minor', teresMinorData],
      ['coracobrachialis', coracobrachialisData],
      ['articularis-humeri', articularisHumeriData],
      ['biceps-brachii', bicepsBrachiiData],
      ['brachialis', brachialisData],
      ['tensor-fasciae-antebrachii', tensorFasciaeData],
      ['triceps-brachii', tricepsBrachiiData],
      ['anconeus', anconeusData],
      ['extensor-carpi-radialis', extensorCarpiRadialisData],
      ['common-digital-extensor', commonDigitalExtensorData],
      ['lateral-digital-extensor', lateralDigitalExtensorData],
      ['extensor-carpi-obliquus', extensorCarpiObliquusData],
      ['supinator', supinatorData],
      ['pronator-teres', pronatorTeresData],
      ['flexor-carpi-radialis', flexorCarpiRadialisData],
      ['flexor-carpi-ulnaris', flexorCarpiUlnarisData],
      ['ulnaris-lateralis', ulnarisLateralisData],
      ['superficial-digital-flexor', superficialDigitalFlexorData],
      ['deep-digital-flexor', deepDigitalFlexorData],
    ]

    for (const [id, data] of muscleEntries) {
      this.loadMuscleData(id, data as MuscleDataRecord)
    }

    this.loadComparisonData(comparisonData as unknown as SpeciesComparison[])
    this.generateQuizQuestions()
    this.initialized = true
  }

  async initialize(): Promise<void> {
    this.initializeSync()
  }

  private loadBoneData(boneId: string, data: BoneDataRecord): void {
    const speciesMap = new Map<SpeciesCategory, BoneData>()
    for (const [species, boneData] of Object.entries(data)) {
      if (this.isValidSpecies(species)) {
        speciesMap.set(species, boneData as BoneData)
      }
    }
    this.bones.set(boneId, speciesMap)
  }

  private loadCarpalData(data: CarpalDataRecord): void {
    for (const [species, carpals] of Object.entries(data)) {
      if (!this.isValidSpecies(species)) continue
      for (const [carpalId, boneData] of Object.entries(carpals)) {
        const speciesMap = this.bones.get(carpalId) || new Map<SpeciesCategory, BoneData>()
        speciesMap.set(species, boneData as BoneData)
        this.bones.set(carpalId, speciesMap)
      }
    }
  }

  private loadMuscleData(muscleId: string, data: MuscleDataRecord): void {
    const speciesMap = new Map<SpeciesCategory, MuscleData>()
    for (const [species, muscleData] of Object.entries(data)) {
      if (this.isValidSpecies(species)) {
        speciesMap.set(species, muscleData as MuscleData)
      }
    }
    this.muscles.set(muscleId, speciesMap)
  }

  private loadComparisonData(data: SpeciesComparison[]): void {
    for (const comparison of data) {
      this.comparisons.set(comparison.id, comparison)
    }
  }

  private isValidSpecies(species: string): species is SpeciesCategory {
    return ['equine', 'bovine', 'buffalo', 'ovine', 'caprine', 'camelid', 'canine', 'porcine'].includes(species)
  }

  private buildOptions(correctText: string, distractors: string[], explanationText?: string) {
    const uniqueDistractors = Array.from(new Set(distractors.filter(d => d && d !== correctText))).slice(0, 3)
    while (uniqueDistractors.length < 3) {
      uniqueDistractors.push(['Glenoid cavity', 'Radial tuberosity', 'Olecranon fossa', 'Accessory carpal bone'][uniqueDistractors.length])
    }
    const raw = [
      { text: correctText, isCorrect: true, explanation: explanationText },
      ...uniqueDistractors.map(text => ({ text, isCorrect: false })),
    ]
    // Deterministic shuffle based on question text length + char code
    const shift = (correctText.charCodeAt(0) + uniqueDistractors[0].length) % 4
    const rotated = [...raw.slice(shift), ...raw.slice(0, shift)]
    const ids = ['a', 'b', 'c', 'd']
    const options = rotated.map((item, idx) => ({ id: ids[idx], ...item }))
    const correctAnswer = options.find(o => o.isCorrect)!.id
    return { options, correctAnswer }
  }

  private generateQuizQuestions(): void {
    const curated: Array<Omit<QuizQuestion, 'options' | 'correctAnswer'> & { correctText: string; distractors: string[] }> = [
      {
        id: 'tb-1',
        type: 'comparative_anatomy',
        difficulty: 'beginner',
        species: 'equine',
        question: 'According to the Assiut University Thoracic Limb textbook, what is the ratio of the supraspinous fossa to the infraspinous fossa in the Horse?',
        highlightedStructure: 'scapula',
        modelView: 'lateral',
        correctText: '1 : 2 (supraspinous : infraspinous)',
        distractors: ['1 : 1 (equal fossae)', '1 : 3 (supraspinous disappears distally)', '4 : 5 (nearly equal)'],
        explanation: {
          correct: 'In the horse, the spine divides the lateral surface into supraspinous and infraspinous fossae in a ratio of 1 : 2.',
          anatomicalBasis: 'Dog = 1:1; Horse = 1:2; Ruminants = 1:3; Pig & Camel = 4:5 (Assiut Textbook pp. 1, 4, 7).',
          keyLandmark: 'Spine of the scapula',
          comparisonWithAlternatives: '1:1 is Dog; 1:3 is Ruminants; 4:5 is Pig and Camel.',
          atlasLink: 'scapula',
        },
        relatedStructures: ['scapula'],
        tags: ['shoulder', 'comparative'],
      },
      {
        id: 'tb-2',
        type: 'species_identification',
        difficulty: 'intermediate',
        species: 'porcine',
        question: 'A scapula has a 4 : 5 fossa ratio, a triangular spine with a caudally bent tuberosity, a deeply excavated subscapular fossa, and NO acromion process. Which species is it?',
        highlightedStructure: 'scapula',
        modelView: 'lateral',
        correctText: 'Pig (Porcine)',
        distractors: ['Camel (Camelid)', 'Dog (Canine)', 'Cattle (Bovine)'],
        explanation: {
          correct: 'The pig scapula lacks an acromion, has a triangular spine with a caudally bent tuber, and a 4:5 fossa ratio.',
          anatomicalBasis: 'Both Horse and Pig lack an acromion; Camel also has a 4:5 ratio but has NO spine tuberosity and HAS a pointed acromion (Assiut Textbook pp. 4, 7).',
          keyLandmark: 'Bent tuberosity of scapular spine & absence of acromion',
          comparisonWithAlternatives: 'Camel has a pointed acromion and circular glenoid; Dog has 1:1 fossae and angled acromion.',
          atlasLink: 'scapula',
        },
        relatedStructures: ['scapula'],
        tags: ['shoulder', 'species'],
      },
      {
        id: 'tb-3',
        type: 'comparative_anatomy',
        difficulty: 'intermediate',
        species: 'multiple',
        question: 'In which TWO domestic species is the intertuberal (bicipital) groove of the humerus subdivided by an intermediate ridge/tubercle?',
        highlightedStructure: 'humerus',
        modelView: 'cranial',
        correctText: 'Horse and Camel',
        distractors: ['Horse and Cattle', 'Dog and Pig', 'Cattle and Buffalo'],
        explanation: {
          correct: 'Only the Horse and Camel possess a divided intertuberal (bicipital) groove with an intermediate ridge/tubercle.',
          anatomicalBasis: 'In Dog, Pig, and Ruminants the intertuberal groove is undivided (Assiut Textbook pp. 8, 10, 12).',
          keyLandmark: 'Intertuberal (bicipital) groove',
          comparisonWithAlternatives: 'Cattle have a tall overhanging greater tubercle with an undivided groove.',
          atlasLink: 'humerus',
        },
        relatedStructures: ['humerus'],
        tags: ['brachium', 'comparative'],
      },
      {
        id: 'tb-4',
        type: 'landmark_identification',
        difficulty: 'beginner',
        species: 'canine',
        question: 'Which diagnostic foramen puts the radial fossa in communication with the olecranon fossa on the distal humerus of the Dog?',
        highlightedStructure: 'humerus',
        modelView: 'cranial',
        correctText: 'Supracondyloid (supratrochlear) foramen',
        distractors: ['Solar foramen', 'Nutrient foramen of radius', 'Carpal canal'],
        explanation: {
          correct: 'In the dog, the radial fossa communicates with the olecranon fossa via the supracondyloid foramen.',
          anatomicalBasis: 'Assiut Textbook p. 10: Comparative features of the canine humerus.',
          keyLandmark: 'Olecranon & radial fossae',
          comparisonWithAlternatives: 'Absent in horse, pig, ruminants, and camel.',
          atlasLink: 'humerus',
        },
        relatedStructures: ['humerus'],
        tags: ['brachium', 'landmark'],
      },
      {
        id: 'tb-5',
        type: 'species_identification',
        difficulty: 'intermediate',
        species: 'camelid',
        question: 'You examine a fused radius-and-ulna specimen whose olecranon is large and BIFID, with a large cranial radial tuberosity and a single small interosseous space. Identify the species:',
        highlightedStructure: 'ulna',
        modelView: 'lateral',
        correctText: 'Camel (Camelid)',
        distractors: ['Cattle (Bovine)', 'Horse (Equine)', 'Dog (Canine)'],
        explanation: {
          correct: 'A large bifid olecranon and adult fusion leaving a single small interosseous space is diagnostic of the Camel.',
          anatomicalBasis: 'Assiut Textbook p. 17: Ruminants have TWO interosseous spaces; Dog has 3 prominences on a separate ulna; Horse ulna tapers mid-shaft.',
          keyLandmark: 'Bifid olecranon of ulna',
          comparisonWithAlternatives: 'Cattle have proximal & distal interosseous spaces; Horse ulna ends mid-radius.',
          atlasLink: 'ulna',
        },
        relatedStructures: ['radius', 'ulna'],
        tags: ['antebrachium', 'species'],
      },
      {
        id: 'tb-6',
        type: 'comparative_anatomy',
        difficulty: 'beginner',
        species: 'bovine',
        question: 'How many carpal bones are present in Ruminants (Cattle, Sheep, Goat), and why?',
        highlightedStructure: 'radial-carpal',
        modelView: 'dorsal',
        correctText: '6 carpal bones — 1st is absent and 2nd & 3rd are fused',
        distractors: ['8 carpal bones — 4 in each row', '7 carpal bones — radial & intermediate are fused', '5 carpal bones — accessory carpal is absent'],
        explanation: {
          correct: 'Ruminants have 6 carpal bones: proximal row (radial, intermediate, ulnar, accessory) and distal row (fused 2nd+3rd and 4th; 1st absent).',
          anatomicalBasis: 'Assiut Textbook p. 26: Pig has 8; Dog has 7 (radial+intermediate fused); Horse & Camel have 7.',
          keyLandmark: 'Fused 2nd & 3rd carpal bone',
          comparisonWithAlternatives: 'Radial + intermediate fusion occurs in Dog (7 carpals), not Ruminants!',
          atlasLink: 'carpal-2',
        },
        relatedStructures: ['radial-carpal', 'carpal-2', 'carpal-3'],
        tags: ['carpus', 'comparative'],
      },
      {
        id: 'tb-7',
        type: 'species_identification',
        difficulty: 'advanced',
        species: 'camelid',
        question: 'In which species are ONLY the 3rd and 4th metacarpals present, fused along most of their length but DIVERGING in the distal fifth, and the distal sesamoid (navicular) bone is ABSENT?',
        highlightedStructure: 'metacarpal-3',
        modelView: 'dorsal',
        correctText: 'Camel (Camelid)',
        distractors: ['Cattle (Bovine)', 'Pig (Porcine)', 'Horse (Equine)'],
        explanation: {
          correct: 'Camels have fused MC III & IV that diverge in the distal fifth, and completely lack distal sesamoid bones.',
          anatomicalBasis: 'Assiut Textbook pp. 26, 32: Cattle have parallel distal trochleae, a reduced MC V, and 2 distal sesamoids.',
          keyLandmark: 'Diverging distal fifth of MC III & IV',
          comparisonWithAlternatives: 'Ruminants retain a reduced 5th metacarpal, dewclaws, and distal sesamoids.',
          atlasLink: 'metacarpal-3',
        },
        relatedStructures: ['metacarpal-3', 'distal-sesamoids'],
        tags: ['metacarpus', 'digits'],
      },
      {
        id: 'tb-8',
        type: 'bone_identification',
        difficulty: 'beginner',
        species: 'equine',
        question: 'Which bone lies entirely inside the hoof and presents a parietal surface with parietal sulci, a coronary border with an extensor process, and a solar surface divided by the semilunar line?',
        highlightedStructure: 'distal-phalanx-3',
        modelView: 'lateral',
        correctText: 'Distal Phalanx (Coffin Bone)',
        distractors: ['Middle Phalanx (Short Pastern)', 'Proximal Phalanx (Long Pastern)', 'Distal Sesamoid (Navicular Bone)'],
        explanation: {
          correct: 'The distal phalanx lies in the hoof and has articular, parietal, and solar surfaces.',
          anatomicalBasis: 'Assiut Textbook pp. 28–30: Semilunar line separates cutaneous solar face from flexor surface for DDFT.',
          keyLandmark: 'Extensor process & semilunar line',
          comparisonWithAlternatives: 'Middle phalanx lies at pastern/coronary level; navicular lies palmar to coffin joint.',
          atlasLink: 'distal-phalanx-3',
        },
        relatedStructures: ['distal-phalanx-3'],
        tags: ['digits', 'bone'],
      },
      {
        id: 'tb-9',
        type: 'muscle_identification',
        difficulty: 'intermediate',
        species: 'equine',
        question: 'Ulnaris lateralis acts functionally to FLEX the carpal joint and extend the elbow, yet morphologically belongs to the extensor group. Which nerve innervates it?',
        highlightedStructure: 'ulnaris-lateralis',
        modelView: 'lateral',
        correctText: 'Deep branch of the Radial nerve',
        distractors: ['Ulnar nerve', 'Median nerve', 'Musculocutaneous nerve'],
        explanation: {
          correct: 'The deep branch of the radial nerve supplies extensor carpi radialis, common & lateral digital extensors, extensor carpi obliquus, AND ulnaris lateralis.',
          anatomicalBasis: 'Assiut Textbook pp. 58, 66.',
          keyLandmark: 'Lateral epicondyle → Accessory carpal & MC IV',
          comparisonWithAlternatives: 'Flexor carpi ulnaris is innervated by the ulnar nerve; flexor carpi radialis by the median nerve.',
          atlasLink: 'ulnaris-lateralis',
        },
        relatedStructures: ['ulnaris-lateralis'],
        tags: ['antebrachium', 'innervation'],
      },
      {
        id: 'tb-10',
        type: 'muscle_identification',
        difficulty: 'beginner',
        species: 'equine',
        question: 'Because domestic mammals lack a clavicle, which large fan-shaped muscle of both sides forms an elastic sling suspending the trunk between the two scapulae (synsarcosis)?',
        highlightedStructure: 'serratus-ventralis',
        modelView: 'lateral',
        correctText: 'Serratus ventralis (cervicis & thoracis)',
        distractors: ['Trapezius', 'Latissimus dorsi', 'Supraspinatus'],
        explanation: {
          correct: 'Serratus ventralis arises from the last 4–5 cervical vertebrae and first 8 ribs to insert on facies serrata and scapular cartilage, suspending the trunk.',
          anatomicalBasis: 'Assiut Textbook pp. 44, 48–49; innervated by the long thoracic nerve.',
          keyLandmark: 'Facies serrata on costal surface of scapula',
          comparisonWithAlternatives: 'Trapezius elevates the shoulder; latissimus dorsi flexes the shoulder.',
          atlasLink: 'serratus-ventralis',
        },
        relatedStructures: ['serratus-ventralis', 'scapula'],
        tags: ['shoulder', 'muscle'],
      },
      {
        id: 'tb-11',
        type: 'anatomical_orientation',
        difficulty: 'beginner',
        species: 'equine',
        question: 'On the humerus, the musculospiral groove (for the brachialis muscle) and deltoid tuberosity lie on which aspect, allowing immediate Left vs. Right identification?',
        highlightedStructure: 'humerus',
        modelView: 'lateral',
        correctText: 'Lateral aspect',
        distractors: ['Medial aspect', 'Caudal aspect', 'Proximal articular surface'],
        explanation: {
          correct: 'The musculospiral groove and deltoid tuberosity are located on the lateral aspect of the humerus, while the teres major tuberosity is medial.',
          anatomicalBasis: 'Assiut Textbook p. 7.',
          keyLandmark: 'Musculospiral groove & deltoid tuberosity',
          comparisonWithAlternatives: 'Teres major tuberosity and nutrient foramen lie on the medial surface.',
          atlasLink: 'humerus',
        },
        relatedStructures: ['humerus'],
        tags: ['brachium', 'orientation'],
      },
      {
        id: 'tb-12',
        type: 'left_right_determination',
        difficulty: 'intermediate',
        species: 'equine',
        question: 'You hold a scapula with the spine facing laterally (outward) and the glenoid cavity pointing distally (downward). The supraglenoid tubercle and narrower supraspinous fossa point to YOUR LEFT. Which limb is this scapula from?',
        highlightedStructure: 'scapula',
        modelView: 'lateral',
        correctText: 'Left thoracic limb',
        distractors: ['Right thoracic limb', 'Cannot be determined without scapular cartilage', 'Symmetrical bone'],
        explanation: {
          correct: 'Viewing the lateral (spine) surface of a LEFT scapula with the glenoid pointing down puts the cranial border and supraglenoid tubercle to the viewer’s left.',
          anatomicalBasis: 'Spine = lateral, Glenoid = distal, Supraglenoid tubercle = cranial.',
          keyLandmark: 'Scapular spine + Glenoid cavity + Supraglenoid tubercle',
          comparisonWithAlternatives: 'On a right scapula viewed laterally, the cranial border points to the viewer’s right.',
          atlasLink: 'scapula',
        },
        relatedStructures: ['scapula'],
        tags: ['shoulder', 'laterality'],
      },
      {
        id: 'tb-13',
        type: 'landmark_identification',
        difficulty: 'advanced',
        species: 'equine',
        question: 'Which distal sesamoidean ligament attaches to the rough triangular area (trigone) on the palmar surface of the proximal phalanx?',
        highlightedStructure: 'proximal-phalanx-3',
        modelView: 'palmar',
        correctText: 'Middle (oblique) sesamoidean ligament',
        distractors: ['Superficial (straight) sesamoidean ligament', 'Intersesamoidean ligament', 'Distal sesamoid impar ligament'],
        explanation: {
          correct: 'The middle (oblique) sesamoidean ligament attaches distally to the rough triangular area on the palmar surface of the proximal phalanx.',
          anatomicalBasis: 'Assiut Textbook pp. 27–28, 40: Straight ligament goes to proximal P2; cruciate & short go to proximal P1.',
          keyLandmark: 'Palmar triangular rough area of P1',
          comparisonWithAlternatives: 'Superficial (straight) reaches P2; impar ligament connects navicular to P3.',
          atlasLink: 'proximal-phalanx-3',
        },
        relatedStructures: ['proximal-phalanx-3', 'proximal-sesamoids'],
        tags: ['digits', 'ligament'],
      },
      {
        id: 'tb-14',
        type: 'landmark_identification',
        difficulty: 'advanced',
        species: 'equine',
        question: 'Inside the equine hoof wall, approximately how many primary epidermal lamellae extend from the coronary groove to the basal border, interlocking with the laminar corium?',
        highlightedStructure: 'distal-phalanx-3',
        modelView: 'dorsal',
        correctText: 'About 600 primary epidermal lamellae (each bearing 100+ secondary lamellae)',
        distractors: ['About 60 primary lamellae without secondary lamellae', 'About 12 broad horny bars', 'None — the wall is attached smoothly without lamellae'],
        explanation: {
          correct: 'The concave internal surface of the hoof wall bears about 600 thin primary epidermal lamellae, each bearing 100 or more secondary epidermal lamellae.',
          anatomicalBasis: 'Assiut Textbook p. 77: Interleaved with primary & secondary dermal lamellae of the laminar corium.',
          keyLandmark: 'Stratum internum (epidermal lamellae) & White zone',
          comparisonWithAlternatives: 'Multiplies surface area to suspend the distal phalanx inside the avascular hoof capsule.',
          atlasLink: 'equine-hoof',
        },
        relatedStructures: ['distal-phalanx-3'],
        tags: ['digits', 'hoof'],
      },
      {
        id: 'tb-15',
        type: 'muscle_identification',
        difficulty: 'advanced',
        species: 'equine',
        question: 'Which two nerves unite ventral to the axillary artery to form the Ansa axillaris (axillary loop), and what is the last arterial branch of the axillary artery?',
        highlightedStructure: 'coracobrachialis',
        modelView: 'medial',
        correctText: 'Musculocutaneous & Median nerves; Cranial circumflex humeral artery',
        distractors: ['Radial & Ulnar nerves; Common interosseous artery', 'Suprascapular & Axillary nerves; External thoracic artery', 'Ulnar & Median nerves; Transverse cubital artery'],
        explanation: {
          correct: 'The musculocutaneous nerve unites ventral to the axillary artery with the median nerve to form the ansa axillaris; the cranial circumflex humeral artery is the last branch of the axillary artery before it becomes the brachial artery.',
          anatomicalBasis: 'Assiut Textbook pp. 62, 72.',
          keyLandmark: 'Ansa axillaris & Coracobrachialis',
          comparisonWithAlternatives: 'Common interosseous artery is the last branch of the brachial artery (before it becomes the median artery).',
          atlasLink: 'coracobrachialis',
        },
        relatedStructures: ['coracobrachialis'],
        tags: ['shoulder', 'neurovascular'],
      },
      {
        id: 'tb-16',
        type: 'comparative_anatomy',
        difficulty: 'advanced',
        species: 'caprine',
        question: 'How do you distinguish a Goat (Caprine) scapula from a Sheep (Ovine) or Cattle (Bovine) scapula?',
        highlightedStructure: 'scapula',
        modelView: 'lateral',
        correctText: 'In Goat the scapular spine is straight in its middle third (not bent caudally)',
        distractors: ['Goat lacks an acromion process', 'Goat has a 1 : 1 fossa ratio like the dog', 'Goat has a divided bicipital groove'],
        explanation: {
          correct: 'In ruminants the middle third of the spine is directed slightly caudally EXCEPT in the goat, where the spine is straight.',
          anatomicalBasis: 'Assiut Textbook p. 4: Comparative features of the ruminant scapula.',
          keyLandmark: 'Spine of the scapula (middle third)',
          comparisonWithAlternatives: 'All ruminants share a 1:3 fossa ratio and a pointed acromion.',
          atlasLink: 'scapula',
        },
        relatedStructures: ['scapula'],
        tags: ['shoulder', 'comparative'],
      },
    ]

    const questions: QuizQuestion[] = curated.map(q => {
      const { options, correctAnswer } = this.buildOptions(q.correctText, q.distractors, q.explanation.correct)
      const { correctText: _c, distractors: _d, ...rest } = q
      return { ...rest, options, correctAnswer }
    })

    // Also generate dynamic muscle action & innervation questions with real distractors
    const allMuscleNames = Array.from(this.muscles.keys())
    const nervePool = [
      'Suprascapular nerve (C6–C7, Brachial plexus)',
      'Axillary nerve (muscular branch)',
      'Musculocutaneous nerve (proximal muscular branch)',
      'Deep branch of Radial nerve',
      'Median nerve',
      'Ulnar nerve (muscular branch)',
      'Long thoracic nerve (thoracic part) & ventral cervical nerves',
    ]

    let dynId = 100
    for (const mId of allMuscleNames) {
      const eqMuscle = this.muscles.get(mId)?.get('equine')
      if (!eqMuscle) continue
      const otherActions = allMuscleNames
        .filter(id => id !== mId)
        .map(id => this.muscles.get(id)?.get('equine')?.action[0] || '')
        .filter(Boolean)

      const actBuilt = this.buildOptions(eqMuscle.action[0], otherActions.slice(0, 6), eqMuscle.action.join('; '))
      questions.push({
        id: `dyn-act-${dynId++}`,
        type: 'muscle_identification',
        difficulty: 'beginner',
        species: 'equine',
        question: `What is a primary anatomical action of ${eqMuscle.commonName}?`,
        highlightedStructure: mId,
        modelView: 'lateral',
        options: actBuilt.options,
        correctAnswer: actBuilt.correctAnswer,
        explanation: {
          correct: eqMuscle.action.join('; '),
          anatomicalBasis: `Origin: ${eqMuscle.origin[0]?.landmarkName} → Insertion: ${eqMuscle.insertion[0]?.landmarkName}.`,
          keyLandmark: eqMuscle.insertion[0]?.landmarkName || 'Insertion',
          comparisonWithAlternatives: `Innervated by ${eqMuscle.innervation}.`,
          atlasLink: mId,
        },
        relatedStructures: [mId],
        tags: [eqMuscle.region, 'muscle'],
      })

      const nrvBuilt = this.buildOptions(eqMuscle.innervation, nervePool, eqMuscle.innervation)
      questions.push({
        id: `dyn-nrv-${dynId++}`,
        type: 'muscle_identification',
        difficulty: 'intermediate',
        species: 'equine',
        question: `Which nerve supplies ${eqMuscle.commonName}?`,
        highlightedStructure: mId,
        modelView: 'medial',
        options: nrvBuilt.options,
        correctAnswer: nrvBuilt.correctAnswer,
        explanation: {
          correct: eqMuscle.innervation,
          anatomicalBasis: `Blood supply: ${eqMuscle.bloodSupply}.`,
          keyLandmark: eqMuscle.origin[0]?.landmarkName || 'Origin',
          comparisonWithAlternatives: `Group: ${eqMuscle.group}.`,
          atlasLink: mId,
        },
        relatedStructures: [mId],
        tags: [eqMuscle.region, 'innervation'],
      })
    }

    this.quizQuestions = questions
  }

  getBone(boneId: string, species: SpeciesCategory): BoneData | undefined {
    const norm = normalizeStructureId(boneId)
    return this.bones.get(norm)?.get(species)
  }

  getAllBonesForSpecies(species: SpeciesCategory): BoneData[] {
    const bones: BoneData[] = []
    for (const [, speciesMap] of this.bones) {
      const bone = speciesMap.get(species)
      if (bone) bones.push(bone)
    }
    return bones
  }

  getBonesByRegion(species: SpeciesCategory, region: AnatomicalRegion): BoneData[] {
    return this.getAllBonesForSpecies(species).filter(b => b.region === region)
  }

  getMuscle(muscleId: string, species: SpeciesCategory): MuscleData | undefined {
    return this.muscles.get(muscleId)?.get(species)
  }

  getAllMusclesForSpecies(species: SpeciesCategory): MuscleData[] {
    const muscles: MuscleData[] = []
    for (const [, speciesMap] of this.muscles) {
      const muscle = speciesMap.get(species)
      if (muscle) muscles.push(muscle)
    }
    return muscles
  }

  getMusclesByRegion(species: SpeciesCategory, region: AnatomicalRegion): MuscleData[] {
    return this.getAllMusclesForSpecies(species).filter(m => m.region === region)
  }

  getSystemItem(id: string): AnatomicalSystemItem | undefined {
    return getSystemItem(id)
  }

  getAllSystemItems(): AnatomicalSystemItem[] {
    return ANATOMICAL_SYSTEM_ITEMS
  }

  getComparison(structureId: string, structureType: 'bone' | 'muscle'): SpeciesComparison | undefined {
    const norm = normalizeStructureId(structureId)
    const direct = this.comparisons.get(`${structureType}-${norm}`) || this.comparisons.get(`${structureType}-${structureId}`)
    if (direct) return direct

    // Build dynamic muscle comparison from MuscleData.speciesVariations across all 8 species!
    if (structureType === 'muscle') {
      const spMap = this.muscles.get(norm)
      if (spMap) {
        const eq = spMap.get('equine')!
        const presenceRow: Record<SpeciesCategory, any> = {} as any
        const attachRow: Record<SpeciesCategory, any> = {} as any
        for (const sp of this.getSpeciesList()) {
          const m = spMap.get(sp)
          const v = eq.speciesVariations[sp]
          presenceRow[sp] = {
            value: v?.present === false ? 'Absent / Vestigial' : v?.description || 'Present',
            present: v?.present !== false,
            development: v?.sizeDevelopment || 'normal',
            morphology: v?.description || '',
            notes: v?.notes || '',
          }
          attachRow[sp] = {
            value: m ? `${m.origin[0]?.landmarkName} → ${m.insertion[0]?.landmarkName}` : '—',
            present: v?.present !== false,
            development: 'normal',
            morphology: m?.innervation || '',
            notes: m ? `Nerve: ${m.innervation}` : '',
          }
        }
        return {
          id: `muscle-${norm}`,
          structureId: norm,
          structureName: eq.commonName,
          structureType: 'muscle',
          species: this.getSpeciesList(),
          features: {
            'Presence & Species Specialization': { category: 'development', significance: 'diagnostic', data: presenceRow },
            'Origin → Insertion': { category: 'morphology', significance: 'major', data: attachRow },
          },
          summary: `${eq.commonName} (${eq.group}): ${eq.action.join('; ')}. Innervated by ${eq.innervation}.`,
          distinguishingLandmarks: [eq.origin[0]?.landmarkName || 'Origin', eq.insertion[0]?.landmarkName || 'Insertion', eq.innervation],
          practicalExamGuide: eq.identification.practicalExamTips.join(' '),
          functionalSignificance: eq.action.join('; '),
          sourceReferences: eq.sourceReferences,
          verificationStatus: 'verified',
        }
      }
    }
    return undefined
  }

  getQuizQuestions(type: QuizType, difficulty: DifficultyLevel, species: SpeciesCategory[], count: number): QuizQuestion[] {
    let pool = this.quizQuestions.filter(q => {
      const typeMatch = type === 'mixed' || q.type === type
      const spMatch = q.species === 'multiple' || q.species === 'unknown' || species.includes(q.species as SpeciesCategory)
      return typeMatch && spMatch
    })
    // Prioritize requested difficulty first, then pad from remaining matching questions so the user always gets `count` rich questions
    const exactDiff = pool.filter(q => q.difficulty === difficulty)
    const otherDiff = pool.filter(q => q.difficulty !== difficulty)
    const combined = [...exactDiff, ...otherDiff]
    if (combined.length === 0) return this.quizQuestions.slice(0, count)
    return combined.slice(0, count)
  }

  search(query: string, species?: SpeciesCategory) {
    const lowerQuery = query.trim().toLowerCase()
    if (!lowerQuery) return []
    const targetSp: SpeciesCategory = species || 'equine'
    const results: Array<{
      id: string
      type: 'bone' | 'muscle' | 'landmark' | 'comparison'
      name: string
      scientificName: string
      species: SpeciesCategory
      region: AnatomicalRegion
      description: string
      matchedTerms: string[]
      relevanceScore: number
      dataId: string
      parentBoneId?: string
    }> = []

    for (const [boneId, spMap] of this.bones) {
      const bone = spMap.get(targetSp)
      if (!bone) continue
      const matched: string[] = []
      let score = 0
      if (bone.commonName.toLowerCase().includes(lowerQuery)) { score += 100; matched.push(bone.commonName) }
      if (bone.scientificName.toLowerCase().includes(lowerQuery)) { score += 90; matched.push(bone.scientificName) }
      if (bone.synonyms.some(s => s.toLowerCase().includes(lowerQuery))) { score += 70 }
      if (bone.description.generalShape.toLowerCase().includes(lowerQuery)) { score += 30 }
      if (score > 0) {
        results.push({
          id: `bone-${boneId}`,
          type: 'bone',
          name: bone.commonName,
          scientificName: bone.scientificName,
          species: targetSp,
          region: bone.region,
          description: bone.description.generalShape,
          matchedTerms: matched.slice(0, 2),
          relevanceScore: score,
          dataId: boneId,
        })
      }
      for (const lm of bone.landmarks) {
        let lmScore = 0
        if (lm.name.toLowerCase().includes(lowerQuery)) lmScore += 95
        if (lm.officialName.toLowerCase().includes(lowerQuery)) lmScore += 85
        if (lm.description.toLowerCase().includes(lowerQuery)) lmScore += 35
        if (lmScore > 0) {
          results.push({
            id: `lm-${boneId}-${lm.id}`,
            type: 'landmark',
            name: `${lm.name} (${bone.commonName})`,
            scientificName: lm.officialName,
            species: targetSp,
            region: bone.region,
            description: lm.description,
            matchedTerms: [lm.officialName],
            relevanceScore: lmScore,
            dataId: lm.id,
            parentBoneId: boneId,
          })
        }
      }
    }

    for (const [muscleId, spMap] of this.muscles) {
      const muscle = spMap.get(targetSp)
      if (!muscle) continue
      let score = 0
      if (muscle.commonName.toLowerCase().includes(lowerQuery)) score += 95
      if (muscle.scientificName.toLowerCase().includes(lowerQuery)) score += 85
      if (muscle.innervation.toLowerCase().includes(lowerQuery)) score += 50
      if (muscle.group.toLowerCase().includes(lowerQuery)) score += 40
      if (score > 0) {
        results.push({
          id: `muscle-${muscleId}`,
          type: 'muscle',
          name: muscle.commonName,
          scientificName: muscle.scientificName,
          species: targetSp,
          region: muscle.region,
          description: `${muscle.group} • ${muscle.innervation}`,
          matchedTerms: [muscle.scientificName],
          relevanceScore: score,
          dataId: muscleId,
        })
      }
    }

    for (const sys of ANATOMICAL_SYSTEM_ITEMS) {
      let score = 0
      if (sys.name.toLowerCase().includes(lowerQuery)) score += 92
      if (sys.scientificName.toLowerCase().includes(lowerQuery)) score += 80
      if (sys.summary.toLowerCase().includes(lowerQuery) || sys.details.some(d => d.value.toLowerCase().includes(lowerQuery))) score += 45
      if (score > 0) {
        results.push({
          id: `sys-${sys.id}`,
          type: 'comparison',
          name: sys.name,
          scientificName: sys.scientificName,
          species: targetSp,
          region: sys.region,
          description: sys.summary,
          matchedTerms: [sys.category],
          relevanceScore: score,
          dataId: sys.id,
        })
      }
    }

    return results.sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, 14)
  }

  getSpeciesList(): SpeciesCategory[] {
    return ['equine', 'bovine', 'buffalo', 'ovine', 'caprine', 'camelid', 'canine', 'porcine']
  }

  getAvailableBones(): string[] {
    return Array.from(this.bones.keys())
  }

  getAvailableMuscles(): string[] {
    return Array.from(this.muscles.keys())
  }

  isInitialized(): boolean {
    return this.initialized
  }
}

export const anatomicalDatabase = new AnatomicalDatabase()
