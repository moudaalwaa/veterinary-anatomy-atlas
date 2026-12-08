// Guided tours — short step-by-step walks through the thoracic limb,
// the way human anatomy apps do them. Each step sets species, region and
// view, then flies the camera to a structure and opens its detail panel.
// `structureType: 'joint'` opens the textbook joint detail instead.
import type { AnatomicalRegion, AnatomicalView, SpeciesCategory } from '../types/anatomy'

export interface TourStep {
  species: SpeciesCategory
  region: AnatomicalRegion
  view: AnatomicalView
  structureId?: string
  structureType?: 'bone' | 'muscle' | 'joint'
  note: string
}

export interface Tour {
  id: string
  title: string
  description: string
  steps: TourStep[]
}

export const TOURS: Tour[] = [
  {
    id: 'shoulder-tour',
    title: 'Shoulder: bone to muscle',
    description: 'Start at the scapula, meet the rotator-cuff muscles, and finish at the shoulder joint.',
    steps: [
      {
        species: 'equine',
        region: 'shoulder',
        view: 'lateral',
        structureId: 'scapula',
        structureType: 'bone',
        note: 'The scapula — a flat triangular blade. In the horse its spine divides the lateral surface in a 1:2 ratio, and there is no acromion.',
      },
      {
        species: 'equine',
        region: 'shoulder',
        view: 'lateral',
        structureId: 'supraspinatus',
        structureType: 'muscle',
        note: 'Supraspinatus fills the supraspinous fossa, above the spine. Its tendon runs to the greater tubercle of the humerus.',
      },
      {
        species: 'equine',
        region: 'shoulder',
        view: 'medial',
        structureId: 'subscapularis',
        structureType: 'muscle',
        note: 'Subscapularis covers the whole medial (costal) surface of the scapula — flip to the medial view to see it.',
      },
      {
        species: 'equine',
        region: 'shoulder',
        view: 'threeQuarter',
        structureId: 'shoulder-joint',
        structureType: 'joint',
        note: 'The shoulder joint: a ball-and-socket between the glenoid cavity of the scapula and the head of the humerus.',
      },
    ],
  },
  {
    id: 'forelimb-tour',
    title: 'Down the forelimb',
    description: 'One bone per region, from the shoulder to the hoof — the whole thoracic limb in six stops.',
    steps: [
      {
        species: 'equine',
        region: 'shoulder',
        view: 'lateral',
        structureId: 'scapula',
        structureType: 'bone',
        note: 'Top of the limb: the scapula, the only bone of the shoulder region.',
      },
      {
        species: 'equine',
        region: 'brachium',
        view: 'cranial',
        structureId: 'humerus',
        structureType: 'bone',
        note: 'The humerus — the long bone of the arm, with the greater tubercle laterally and the deltoid tuberosity mid-shaft.',
      },
      {
        species: 'equine',
        region: 'antebrachium',
        view: 'cranial',
        structureId: 'radius',
        structureType: 'bone',
        note: 'The radius carries the weight in the forearm; the ulna lies behind it, its olecranon forming the point of the elbow.',
      },
      {
        species: 'equine',
        region: 'carpus',
        view: 'dorsal',
        structureId: 'radial-carpal',
        structureType: 'bone',
        note: 'The carpus: two rows of small cuboidal bones. The radial carpal sits on the medial side of the proximal row.',
      },
      {
        species: 'equine',
        region: 'metacarpus',
        view: 'dorsal',
        structureId: 'metacarpal-3',
        structureType: 'bone',
        note: 'The cannon bone (MC III) — in the horse the third metacarpal does all the work; MC II and IV are the small splint bones.',
      },
      {
        species: 'equine',
        region: 'digits',
        view: 'dorsal',
        structureId: 'proximal-phalanx-3',
        structureType: 'bone',
        note: 'The digit: three phalanges in a row, ending in the coffin bone inside the hoof.',
      },
    ],
  },
]
