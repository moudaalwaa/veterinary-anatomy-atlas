// Anatomical Database Loader
// Loads and provides access to all anatomical data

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

// Type for JSON imports (species as string, will be validated at runtime)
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

// Import muscle data
import supraspinatusData from './muscles/supraspinatus.json'
import infraspinatusData from './muscles/infraspinatus.json'
import subscapularisData from './muscles/subscapularis.json'
import deltoideusData from './muscles/deltoideus.json'
import teresMajorData from './muscles/teres-major.json'
import teresMinorData from './muscles/teres-minor.json'
import coracobrachialisData from './muscles/coracobrachialis.json'
import bicepsBrachiiData from './muscles/biceps-brachii.json'
import brachialisData from './muscles/brachialis.json'
import tricepsBrachiiData from './muscles/triceps-brachii.json'
import anconeusData from './muscles/anconeus.json'
import extensorCarpiRadialisData from './muscles/extensor-carpi-radialis.json'
import commonDigitalExtensorData from './muscles/common-digital-extensor.json'
import lateralDigitalExtensorData from './muscles/lateral-digital-extensor.json'
import supinatorData from './muscles/supinator.json'
import pronatorTeresData from './muscles/pronator-teres.json'
import flexorCarpiRadialisData from './muscles/flexor-carpi-radialis.json'
import flexorCarpiUlnarisData from './muscles/flexor-carpi-ulnaris.json'
import superficialDigitalFlexorData from './muscles/superficial-digital-flexor.json'
import deepDigitalFlexorData from './muscles/deep-digital-flexor.json'

// Import comparison data
import comparisonData from './comparisons/comparisons.json'

// Import quiz data (when created)
// import quizData from './quiz/questions.json'

class AnatomicalDatabase {
  private bones: Map<string, Map<SpeciesCategory, BoneData>> = new Map()
  private muscles: Map<string, Map<SpeciesCategory, MuscleData>> = new Map()
  private comparisons: Map<string, SpeciesComparison> = new Map()
  private quizQuestions: QuizQuestion[] = []
  private initialized = false

  async initialize(): Promise<void> {
    if (this.initialized) return

    try {
      // Load bone data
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

      // Load muscle data
      this.loadMuscleData('supraspinatus', supraspinatusData as unknown as MuscleDataRecord)
      this.loadMuscleData('infraspinatus', infraspinatusData as unknown as MuscleDataRecord)
      this.loadMuscleData('subscapularis', subscapularisData as unknown as MuscleDataRecord)
      this.loadMuscleData('deltoideus', deltoideusData as unknown as MuscleDataRecord)
      this.loadMuscleData('teres-major', teresMajorData as unknown as MuscleDataRecord)
      this.loadMuscleData('teres-minor', teresMinorData as unknown as MuscleDataRecord)
      this.loadMuscleData('coracobrachialis', coracobrachialisData as unknown as MuscleDataRecord)
      this.loadMuscleData('biceps-brachii', bicepsBrachiiData as unknown as MuscleDataRecord)
      this.loadMuscleData('brachialis', brachialisData as unknown as MuscleDataRecord)
      this.loadMuscleData('triceps-brachii', tricepsBrachiiData as unknown as MuscleDataRecord)
      this.loadMuscleData('anconeus', anconeusData as unknown as MuscleDataRecord)
      this.loadMuscleData('extensor-carpi-radialis', extensorCarpiRadialisData as unknown as MuscleDataRecord)
      this.loadMuscleData('common-digital-extensor', commonDigitalExtensorData as unknown as MuscleDataRecord)
      this.loadMuscleData('lateral-digital-extensor', lateralDigitalExtensorData as unknown as MuscleDataRecord)
      this.loadMuscleData('supinator', supinatorData as unknown as MuscleDataRecord)
      this.loadMuscleData('pronator-teres', pronatorTeresData as unknown as MuscleDataRecord)
      this.loadMuscleData('flexor-carpi-radialis', flexorCarpiRadialisData as unknown as MuscleDataRecord)
      this.loadMuscleData('flexor-carpi-ulnaris', flexorCarpiUlnarisData as unknown as MuscleDataRecord)
      this.loadMuscleData('superficial-digital-flexor', superficialDigitalFlexorData as unknown as MuscleDataRecord)
      this.loadMuscleData('deep-digital-flexor', deepDigitalFlexorData as unknown as MuscleDataRecord)

      // Load comparison data
      this.loadComparisonData(comparisonData as unknown as SpeciesComparison[])

      // Generate quiz questions from anatomical data
      this.generateQuizQuestions()

      this.initialized = true
      console.log('Anatomical database initialized successfully')
    } catch (error) {
      console.error('Failed to initialize anatomical database:', error)
      throw error
    }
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

  private generateQuizQuestions(): void {
    const questions: QuizQuestion[] = []
    let questionId = 1

    // Generate bone identification questions
    for (const [boneId, speciesMap] of this.bones) {
      for (const [species, bone] of speciesMap) {
        // Landmark identification question
        if (bone.landmarks.length > 0) {
          const landmark = bone.landmarks[Math.floor(Math.random() * bone.landmarks.length)]
          questions.push({
            id: `quiz-${questionId++}`,
            type: 'landmark_identification',
            difficulty: 'beginner',
            species,
            question: `Which landmark is ${landmark.name} on the ${bone.commonName}?`,
            options: [
              { id: 'a', text: landmark.name, isCorrect: true, explanation: landmark.description },
              { id: 'b', text: 'Another landmark', isCorrect: false },
              { id: 'c', text: 'Third landmark', isCorrect: false },
              { id: 'd', text: 'Fourth landmark', isCorrect: false }
            ],
            correctAnswer: 'a',
            explanation: {
              correct: landmark.name,
              anatomicalBasis: landmark.description,
              keyLandmark: landmark.id,
              comparisonWithAlternatives: 'Distinguished by location and muscle attachments',
              atlasLink: `#bone/${boneId}/${species}`
            },
            relatedStructures: [boneId],
            tags: [bone.region, 'landmark']
          })
        }

        // Left/right determination question
        if (bone.leftRightIdentification.steps.length > 0) {
          questions.push({
            id: `quiz-${questionId++}`,
            type: 'left_right_determination',
            difficulty: 'intermediate',
            species,
            question: `How do you determine laterality of the ${bone.commonName} in ${species}?`,
            options: [
              { id: 'a', text: bone.leftRightIdentification.steps[0].instruction, isCorrect: true, explanation: bone.leftRightIdentification.steps[0].anatomicalBasis },
              { id: 'b', text: 'Reverse the orientation', isCorrect: false },
              { id: 'c', text: 'Guess based on size', isCorrect: false },
              { id: 'd', text: 'All bones are symmetrical', isCorrect: false }
            ],
            correctAnswer: 'a',
            explanation: {
              correct: bone.leftRightIdentification.steps[0].instruction,
              anatomicalBasis: bone.leftRightIdentification.steps[0].anatomicalBasis,
              keyLandmark: bone.leftRightIdentification.decisiveLandmarks[0] || 'Key landmark',
              comparisonWithAlternatives: bone.leftRightIdentification.commonMistakes.join('; '),
              atlasLink: `#bone/${boneId}/${species}`
            },
            relatedStructures: [boneId],
            tags: [bone.region, 'laterality']
          })
        }

        // Species identification question (using distinguishing features)
        if (bone.identificationGuide.distinguishingFeatures.length > 0) {
          questions.push({
            id: `quiz-${questionId++}`,
            type: 'species_identification',
            difficulty: 'intermediate',
            species: 'multiple',
            question: `Which species has ${bone.identificationGuide.distinguishingFeatures[0].toLowerCase()}?`,
            options: [
              { id: 'a', text: species, isCorrect: true, explanation: `Species-specific feature: ${bone.identificationGuide.distinguishingFeatures[0]}` },
              { id: 'b', text: 'Another species', isCorrect: false },
              { id: 'c', text: 'Third species', isCorrect: false },
              { id: 'd', text: 'All species', isCorrect: false }
            ],
            correctAnswer: 'a',
            explanation: {
              correct: species,
              anatomicalBasis: bone.identificationGuide.distinguishingFeatures[0],
              keyLandmark: bone.identificationGuide.firstLandmarks[0] || 'Key landmark',
              comparisonWithAlternatives: bone.identificationGuide.commonMistakes.join('; '),
              atlasLink: `#bone/${boneId}/${species}`
            },
            relatedStructures: [boneId],
            tags: [bone.region, 'comparative']
          })
        }
      }
    }

    // Generate muscle identification questions
    for (const [muscleId, speciesMap] of this.muscles) {
      for (const [species, muscle] of speciesMap) {
        questions.push({
          id: `quiz-${questionId++}`,
          type: 'muscle_identification',
          difficulty: 'beginner',
          species,
          question: `What is the primary action of ${muscle.commonName}?`,
          options: [
            { id: 'a', text: muscle.action[0] || 'Primary action', isCorrect: true, explanation: muscle.action.join(', ') },
            { id: 'b', text: 'Opposite action', isCorrect: false },
            { id: 'c', text: 'No action', isCorrect: false },
            { id: 'd', text: 'Stabilization only', isCorrect: false }
          ],
          correctAnswer: 'a',
          explanation: {
            correct: muscle.action[0] || 'Primary action',
            anatomicalBasis: `${muscle.commonName} ${muscle.action.join(', ')}`,
            keyLandmark: muscle.origin[0]?.landmarkName || 'Origin',
            comparisonWithAlternatives: `Antagonists: ${muscle.relationships.antagonists.join(', ')}`,
            atlasLink: `#muscle/${muscleId}/${species}`
          },
          relatedStructures: [muscleId],
          tags: [muscle.region, 'muscle']
        })

        // Innervation question
        questions.push({
          id: `quiz-${questionId++}`,
          type: 'muscle_identification',
          difficulty: 'advanced',
          species,
          question: `What nerve innervates ${muscle.commonName}?`,
          options: [
            { id: 'a', text: muscle.innervation, isCorrect: true, explanation: muscle.innervation },
            { id: 'b', text: 'Radial nerve', isCorrect: false },
            { id: 'c', text: 'Median nerve', isCorrect: false },
            { id: 'd', text: 'Ulnar nerve', isCorrect: false }
          ],
          correctAnswer: 'a',
          explanation: {
            correct: muscle.innervation,
            anatomicalBasis: `${muscle.commonName} is innervated by ${muscle.innervation}`,
            keyLandmark: 'Nerve supply',
            comparisonWithAlternatives: 'Each muscle has specific innervation',
            atlasLink: `#muscle/${muscleId}/${species}`
          },
          relatedStructures: [muscleId],
          tags: [muscle.region, 'innervation']
        })
      }
    }

    // Generate comparative anatomy questions from comparison data
    for (const [, comparison] of this.comparisons) {
      if (comparison.features) {
        for (const [featureId, featureData] of Object.entries(comparison.features)) {
          const speciesWithFeature = Object.entries(featureData.data)
            .filter(([, v]) => v.present)
            .map(([sp]) => sp)

          if (speciesWithFeature.length > 1 && speciesWithFeature.length < 8) {
            questions.push({
              id: `quiz-${questionId++}`,
              type: 'comparative_anatomy',
              difficulty: 'advanced',
              species: 'multiple',
              question: `Which species have ${featureId.replace(/([A-Z])/g, ' $1').toLowerCase()}?`,
              options: [
                { id: 'a', text: speciesWithFeature.slice(0, 3).join(', '), isCorrect: true, explanation: `Present in: ${speciesWithFeature.join(', ')}` },
                { id: 'b', text: 'All species', isCorrect: false },
                { id: 'c', text: 'No species', isCorrect: false },
                { id: 'd', text: 'Only equine', isCorrect: false }
              ],
              correctAnswer: 'a',
              explanation: {
                correct: speciesWithFeature.join(', '),
                anatomicalBasis: comparison.practicalExamGuide,
                keyLandmark: featureId,
                comparisonWithAlternatives: comparison.distinguishingLandmarks.join(', '),
                atlasLink: `#comparison/${comparison.structureId}`
              },
              relatedStructures: [comparison.structureId],
              tags: [comparison.structureType, 'comparison']
            })
          }
        }
      }
    }

    this.quizQuestions = questions
    console.log(`Generated ${questions.length} quiz questions from anatomical data`)
  }

  // Public API
  getBone(boneId: string, species: SpeciesCategory): BoneData | undefined {
    return this.bones.get(boneId)?.get(species)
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

  getComparison(structureId: string, structureType: 'bone' | 'muscle'): SpeciesComparison | undefined {
    return this.comparisons.get(`${structureType}-${structureId}`)
  }

  getQuizQuestions(type: QuizType, difficulty: DifficultyLevel, species: SpeciesCategory[], count: number): QuizQuestion[] {
    return this.quizQuestions
      .filter(q => q.type === type && q.difficulty === difficulty)
      .filter(q => species.includes('multiple' as SpeciesCategory) || species.includes(q.species as SpeciesCategory) || q.species === 'unknown')
      .slice(0, count)
  }

  search(query: string, species?: SpeciesCategory): Array<{ type: 'bone' | 'muscle' | 'landmark'; data: BoneData | MuscleData; score: number }> {
    const results: Array<{ type: 'bone' | 'muscle' | 'landmark'; data: BoneData | MuscleData; score: number }> = []
    const lowerQuery = query.toLowerCase()

    // Search bones
    for (const [_boneId, speciesMap] of this.bones) {
      for (const [sp, bone] of speciesMap) {
        if (species && sp !== species) continue
        let score = 0
        if (bone.commonName.toLowerCase().includes(lowerQuery)) score += 10
        if (bone.scientificName.toLowerCase().includes(lowerQuery)) score += 10
        if (bone.synonyms.some(s => s.toLowerCase().includes(lowerQuery))) score += 5
        if (score > 0) results.push({ type: 'bone', data: bone, score })
      }
    }

    // Search muscles
    for (const [_muscleId, speciesMap] of this.muscles) {
      for (const [sp, muscle] of speciesMap) {
        if (species && sp !== species) continue
        let score = 0
        if (muscle.commonName.toLowerCase().includes(lowerQuery)) score += 10
        if (muscle.scientificName.toLowerCase().includes(lowerQuery)) score += 10
        if (muscle.synonyms.some(s => s.toLowerCase().includes(lowerQuery))) score += 5
        if (score > 0) results.push({ type: 'muscle', data: muscle, score })
      }
    }

    return results.sort((a, b) => b.score - a.score)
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

// Singleton instance
export const anatomicalDatabase = new AnatomicalDatabase()

// Convenience functions
export async function getBone(boneId: string, species: SpeciesCategory): Promise<BoneData | undefined> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getBone(boneId, species)
}

export async function getAllBonesForSpecies(species: SpeciesCategory): Promise<BoneData[]> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getAllBonesForSpecies(species)
}

export async function getBonesByRegion(species: SpeciesCategory, region: AnatomicalRegion): Promise<BoneData[]> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getBonesByRegion(species, region)
}

export async function getMuscle(muscleId: string, species: SpeciesCategory): Promise<MuscleData | undefined> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getMuscle(muscleId, species)
}

export async function getAllMusclesForSpecies(species: SpeciesCategory): Promise<MuscleData[]> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getAllMusclesForSpecies(species)
}

export async function getMusclesByRegion(species: SpeciesCategory, region: AnatomicalRegion): Promise<MuscleData[]> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getMusclesByRegion(species, region)
}

export async function searchAnatomy(query: string, species?: SpeciesCategory) {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.search(query, species)
}

export async function getQuizQuestions(type: QuizType, difficulty: DifficultyLevel, species: SpeciesCategory[], count: number): Promise<QuizQuestion[]> {
  await anatomicalDatabase.initialize()
  return anatomicalDatabase.getQuizQuestions(type, difficulty, species, count)
}