// Guided tours — short step-by-step walks through the thoracic limb,
// the way human anatomy apps do them. Each step sets species, region and
// view, then flies the camera to a structure and opens its detail panel.
// `structureType: 'joint'` opens the textbook joint detail instead.
import type { AnatomicalRegion, AnatomicalView, SpeciesCategory } from '../types/anatomy'

export interface TourStep {
  // Optional: when absent, the tour follows the species the user already
  // picked. Steps used to hardcode 'equine', so every tour step said
  // "Horse" even with Dog selected.
  species?: SpeciesCategory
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
          region: 'shoulder',
        view: 'lateral',
        structureId: 'scapula',
        structureType: 'bone',
        note: 'The scapula — a flat triangular blade. Its spine divides the lateral surface into the supraspinous and infraspinous fossae.',
      },
      {
          region: 'shoulder',
        view: 'lateral',
        structureId: 'supraspinatus',
        structureType: 'muscle',
        note: 'Supraspinatus fills the supraspinous fossa, above the spine. Its tendon runs to the greater tubercle of the humerus.',
      },
      {
          region: 'shoulder',
        view: 'medial',
        structureId: 'subscapularis',
        structureType: 'muscle',
        note: 'Subscapularis covers the whole medial (costal) surface of the scapula — flip to the medial view to see it.',
      },
      {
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
          region: 'shoulder',
        view: 'lateral',
        structureId: 'scapula',
        structureType: 'bone',
        note: 'Top of the limb: the scapula, the only bone of the shoulder region.',
      },
      {
          region: 'brachium',
        view: 'cranial',
        structureId: 'humerus',
        structureType: 'bone',
        note: 'The humerus — the long bone of the arm, with the greater tubercle laterally and the deltoid tuberosity mid-shaft.',
      },
      {
          region: 'antebrachium',
        view: 'cranial',
        structureId: 'radius',
        structureType: 'bone',
        note: 'The radius carries the weight in the forearm; the ulna lies behind it, its olecranon forming the point of the elbow.',
      },
      {
          region: 'carpus',
        view: 'dorsal',
        structureId: 'radial-carpal',
        structureType: 'bone',
        note: 'The carpus: two rows of small cuboidal bones. The radial carpal sits on the medial side of the proximal row.',
      },
      {
          region: 'metacarpus',
        view: 'dorsal',
        structureId: 'metacarpal-3',
        structureType: 'bone',
        note: 'The third metacarpal (MC III) — the main weight-bearing metacarpal of the digit; in the horse it is the cannon bone, with MC II and IV reduced to splint bones.',
      },
      {
          region: 'digits',
        view: 'dorsal',
        structureId: 'proximal-phalanx-3',
        structureType: 'bone',
        note: 'The digit: three phalanges in a row, ending in the coffin bone inside the hoof.',
      },
    ],
  },
]
