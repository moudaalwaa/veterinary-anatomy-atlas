#!/usr/bin/env node
/**
 * Comparison Data Generator
 * Generates species comparison data from anatomical database
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SPECIES = ['equine', 'bovine', 'buffalo', 'ovine', 'caprine', 'camelid', 'canine', 'porcine'];

// Bone comparison templates - key features that differ between species
const BONE_COMPARISONS = [
  {
    id: 'scapula',
    name: 'Scapula',
    type: 'bone',
    features: {
      acromion: { category: 'presence', significance: 'diagnostic' },
      supraglenoidTubercle: { category: 'presence', significance: 'diagnostic' },
      glenoidShape: { category: 'morphology', significance: 'major' },
      spineHeight: { category: 'development', significance: 'moderate' }
    }
  },
  {
    id: 'humerus',
    name: 'Humerus',
    type: 'bone',
    features: {
      condyleRatio: { category: 'morphology', significance: 'major' },
      deltoidTuberosity: { category: 'development', significance: 'moderate' },
      olecranonFossa: { category: 'development', significance: 'major' },
      supraglenoidTubercle: { category: 'presence', significance: 'diagnostic' },
      greaterTubercle: { category: 'morphology', significance: 'moderate' }
    }
  },
  {
    id: 'radius',
    name: 'Radius',
    type: 'bone',
    features: {
      ulnaFusion: { category: 'fusion', significance: 'diagnostic' },
      styloidProcess: { category: 'development', significance: 'major' },
      interosseousCrest: { category: 'morphology', significance: 'moderate' }
    }
  },
  {
    id: 'ulna',
    name: 'Ulna',
    type: 'bone',
    features: {
      ulnaComplete: { category: 'fusion', significance: 'diagnostic' },
      styloidProcess: { category: 'presence', significance: 'diagnostic' },
      shaftFusion: { category: 'fusion', significance: 'diagnostic' },
      pronationSupination: { category: 'function', significance: 'major' }
    }
  },
  {
    id: 'carpals',
    name: 'Carpal Bones',
    type: 'bone',
    features: {
      carpalCount: { category: 'presence', significance: 'diagnostic' },
      radialIntermediateFusion: { category: 'fusion', significance: 'major' },
      carpal1Presence: { category: 'presence', significance: 'moderate' }
    }
  },
  {
    id: 'metacarpals',
    name: 'Metacarpals',
    type: 'bone',
    features: {
      cannonBone: { category: 'fusion', significance: 'diagnostic' },
      splintBones: { category: 'development', significance: 'major' },
      mcCount: { category: 'presence', significance: 'diagnostic' }
    }
  },
  {
    id: 'digits',
    name: 'Digits & Phalanges',
    type: 'bone',
    features: {
      digitFormula: { category: 'presence', significance: 'diagnostic' },
      weightBearingDigits: { category: 'function', significance: 'major' },
      phalangealCount: { category: 'morphology', significance: 'moderate' }
    }
  }
];

// Muscle comparison templates
const MUSCLE_COMPARISONS = [
  {
    id: 'biceps-brachii',
    name: 'Biceps Brachii',
    type: 'muscle',
    features: {
      supraglenoidOrigin: { category: 'presence', significance: 'diagnostic' },
      originVariation: { category: 'morphology', significance: 'major' }
    }
  },
  {
    id: 'triceps-brachii',
    name: 'Triceps Brachii',
    type: 'muscle',
    features: {
      longHeadDevelopment: { category: 'development', significance: 'moderate' }
    }
  },
  {
    id: 'supinator',
    name: 'Supinator',
    type: 'muscle',
    features: {
      presence: { category: 'presence', significance: 'diagnostic' }
    }
  },
  {
    id: 'pronator-teres',
    name: 'Pronator Teres',
    type: 'muscle',
    features: {
      presence: { category: 'presence', significance: 'diagnostic' }
    }
  },
  {
    id: 'extensor-carpi-radialis',
    name: 'Extensor Carpi Radialis',
    type: 'muscle',
    features: {
      insertionDigit: { category: 'morphology', significance: 'moderate' }
    }
  },
  {
    id: 'flexor-carpi-ulnaris',
    name: 'Flexor Carpi Ulnaris',
    type: 'muscle',
    features: {
      ulnarHead: { category: 'development', significance: 'moderate' }
    }
  }
];

function genComparisonFeatureData(structureId, featureId, species) {
  const t = {
    equine: { hasAcromion: false, ulnaFused: true, condyleRatio: 'medial > lateral', cannonBone: 'McIII', digits: [3], pronation: false },
    bovine: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial ≈ lateral', cannonBone: 'McIII+IV', digits: [3,4], pronation: false },
    buffalo: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial ≈ lateral', cannonBone: 'McIII+IV (robust)', digits: [3,4], pronation: false },
    ovine: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial ≈ lateral', cannonBone: 'McIII+IV (slender)', digits: [3,4], pronation: false },
    caprine: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial ≈ lateral', cannonBone: 'McIII+IV (slender)', digits: [3,4], pronation: false },
    camelid: { hasAcromion: false, ulnaFused: true, condyleRatio: 'medial ≈ lateral', cannonBone: 'McIII+IV', digits: [3,4], pronation: false },
    canine: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial > lateral', cannonBone: 'None (all separate)', digits: [2,3,4,5], pronation: true },
    porcine: { hasAcromion: true, ulnaFused: false, condyleRatio: 'medial ≈ lateral', cannonBone: 'None (McII-V separate)', digits: [3,4], pronation: false }
  }[species];

  const s = t;

  // Generate feature-specific values
  switch (featureId) {
    case 'acromion':
      return { value: s.hasAcromion ? 'Present (hook-like)' : 'Absent', present: s.hasAcromion, development: s.hasAcromion ? 'normal' : 'absent', morphology: s.hasAcromion ? 'Hook-like process' : 'Absent', notes: s.hasAcromion ? 'Articulates with clavicle' : 'Diagnostic: horse/camel lack acromion' };
    case 'supraglenoidTubercle':
      return { value: s.hasAcromion ? 'Present' : 'Absent', present: s.hasAcromion, development: s.hasAcromion ? 'normal' : 'absent', morphology: s.hasAcromion ? 'Rounded tubercle' : 'Absent', notes: s.hasAcromion ? 'Biceps long head origin' : 'Horse: biceps from scapular neck' };
    case 'glenoidShape':
      return { value: species === 'equine' ? 'Pear-shaped' : 'Oval', present: true, development: 'normal', morphology: species === 'equine' ? 'Pear-shaped' : 'Oval', notes: species === 'equine' ? 'Unique to horse' : 'Oval in all other species' };
    case 'spineHeight':
      return { value: species === 'equine' ? 'Increases caudally' : 'Ends in acromion', present: true, development: species === 'equine' ? 'enlarged' : 'normal', morphology: species === 'equine' ? 'Triangular, thickened caudally' : 'Ends in acromion', notes: '' };
    case 'condyleRatio':
      return { value: s.condyleRatio, present: true, development: 'normal', morphology: s.condyleRatio, notes: s.condyleRatio === 'medial > lateral' ? 'Medial weight-bearing' : 'Equal weight-bearing' };
    case 'deltoidTuberosity':
      return { value: species === 'equine' ? 'Very prominent, extends distally' : 'Moderate', present: true, development: species === 'equine' ? 'enlarged' : 'normal', morphology: species === 'equine' ? 'Long ridge' : 'Rounded tuberosity', notes: '' };
    case 'olecranonFossa':
      return { value: species === 'equine' ? 'Very deep, often perforated' : 'Deep', present: true, development: species === 'equine' ? 'enlarged' : 'normal', morphology: species === 'equine' ? 'Deep, may perforate' : 'Deep', notes: species === 'equine' ? 'Supratrochlear foramen possible' : '' };
    case 'greaterTubercle':
      return { value: species === 'equine' || species === 'canine' ? 'Bipartite (cranial larger)' : 'Single prominence', present: true, development: species === 'equine' || species === 'canine' ? 'normal' : 'normal', morphology: species === 'equine' || species === 'canine' ? 'Bipartite' : 'Single', notes: '' };
    case 'ulnaFusion':
      return { value: s.ulnaFused ? 'Fused to radius' : 'Separate', present: !s.ulnaFused, development: s.ulnaFused ? 'fused' : 'normal', morphology: s.ulnaFused ? 'Fused' : 'Complete separate bone', notes: s.ulnaFused ? 'No pronation/supination' : 'Allows pronation/supination' };
    case 'styloidProcess':
      return { value: species === 'equine' ? 'Large lateral styloid' : 'Moderate', present: true, development: species === 'equine' ? 'enlarged' : 'normal', morphology: species === 'equine' ? 'Large process' : 'Process', notes: '' };
    case 'interosseousCrest':
      return { value: s.ulnaFused ? 'Fusion line with ulna' : 'Interosseous membrane attachment', present: true, development: 'normal', morphology: s.ulnaFused ? 'Sharp crest (fusion)' : 'Sharp crest', notes: s.ulnaFused ? 'Marks ulna fusion' : 'Interosseous membrane' };
    case 'ulnaComplete':
      return { value: s.ulnaFused ? 'Reduced, fused' : 'Complete', present: !s.ulnaFused, development: s.ulnaFused ? 'fused' : 'normal', morphology: s.ulnaFused ? 'Proximal only' : 'Complete long bone', notes: s.ulnaFused ? 'Only olecranon distinct' : 'Full separate ulna' };
    case 'pronationSupination':
      return { value: s.pronation ? 'Full pronation/supination' : 'None (fused)', present: s.pronation, development: s.pronation ? 'normal' : 'absent', morphology: s.pronation ? 'Mobile radioulnar joint' : 'Fixed', notes: s.pronation ? 'Dog: complete pronation/supination' : 'Horse/ruminants/camel: fixed' };
    case 'carpalCount':
      return { value: species === 'equine' || species === 'camelid' || species === 'canine' ? '7' : '6', present: true, development: 'normal', morphology: species === 'equine' || species === 'camelid' || species === 'canine' ? '7 separate carpals' : '6 (radial+intermediate fused)', notes: '' };
    case 'radialIntermediateFusion':
      return { value: species === 'bovine' || species === 'buffalo' ? 'Fused' : 'Separate', present: true, development: species === 'bovine' || species === 'buffalo' ? 'fused' : 'normal', morphology: species === 'bovine' || species === 'buffalo' ? 'Fused radial+intermediate' : 'Separate', notes: 'Common in ruminants' };
    case 'carpal1Presence':
      return { value: species === 'equine' || species === 'camelid' ? 'Absent' : 'Present (small)', present: species !== 'equine' && species !== 'camelid', development: species === 'equine' || species === 'camelid' ? 'absent' : 'reduced', morphology: species === 'equine' || species === 'camelid' ? 'Absent' : 'Small', notes: 'Absent in horse and camel' };
    case 'cannonBone':
      return { value: s.cannonBone, present: true, development: 'normal', morphology: s.cannonBone.includes('+') ? 'Fused cannon bone' : 'Single main metacarpal', notes: s.cannonBone.includes('+') ? 'McIII+IV fused' : (s.cannonBone === 'None' ? 'All metacarpals separate' : 'Single weight-bearing') };
    case 'splintBones':
      return { value: s.cannonBone.includes('+') ? 'McII and McV (vestigial)' : 'McII, IV, V present', present: true, development: s.cannonBone.includes('+') ? 'reduced' : 'normal', morphology: s.cannonBone.includes('+') ? 'Vestigial splint bones' : 'Complete metacarpals', notes: '' };
    case 'mcCount':
      return { value: s.cannonBone === 'None (all separate)' ? '5' : (s.cannonBone === 'None (McII-V separate)' ? '5' : '3 functional'), present: true, development: 'normal', morphology: '', notes: '' };
    case 'digitFormula':
      return { value: species === 'equine' ? 'I 0, II 0, III 3, IV 0, V 0' : (species === 'bovine' || species === 'buffalo' || species === 'ovine' || species === 'caprine' || species === 'camelid' ? 'I 0, II 0, III 3, IV 3, V 0' : (species === 'canine' ? 'I 2, II 3, III 3, IV 3, V 3' : 'I 0, II 3, III 3, IV 3, V 3')), present: true, development: 'normal', morphology: '', notes: '' };
    case 'weightBearingDigits':
      return { value: s.digits.length === 1 ? `Digit ${s.digits[0]} only` : `Digits ${s.digits.join(', ')}`, present: true, development: 'normal', morphology: '', notes: `Weight-bearing on ${s.digits.length} digit(s)` };
    case 'phalangealCount':
      return { value: '3 phalanges per digit', present: true, development: 'normal', morphology: 'Proximal, middle, distal', notes: 'Standard across species' };
    case 'supraglenoidOrigin':
      return { value: species === 'equine' ? 'From scapular neck (no tubercle)' : 'From supraglenoid tubercle', present: species !== 'equine', development: species === 'equine' ? 'absent' : 'normal', morphology: species === 'equine' ? 'Scapular neck' : 'Supraglenoid tubercle', notes: 'Horse unique' };
    case 'originVariation':
      return { value: species === 'equine' ? 'Long head from caudal neck' : 'Long head from supraglenoid tubercle', present: true, development: 'normal', morphology: '', notes: '' };
    case 'longHeadDevelopment':
      return { value: species === 'equine' ? 'Well developed' : 'Moderate', present: true, development: species === 'equine' ? 'enlarged' : 'normal', morphology: '', notes: '' };
    case 'presence':
      return { value: s.pronation ? 'Present' : 'Absent', present: s.pronation, development: s.pronation ? 'normal' : 'absent', morphology: s.pronation ? 'Functional' : 'Absent', notes: s.pronation ? 'Allows pronation/supination' : 'Radius/ulna fused' };
    case 'insertionDigit':
      return { value: species === 'equine' ? 'Mc III' : (species === 'bovine' || species === 'buffalo' || species === 'ovine' || species === 'caprine' || species === 'camelid' ? 'Mc III/IV' : (species === 'canine' ? 'Mc III' : 'Mc III')), present: true, development: 'normal', morphology: '', notes: '' };
    case 'ulnarHead':
      return { value: species === 'equine' ? 'Reduced (ulna fused)' : 'Well developed', present: true, development: species === 'equine' ? 'reduced' : 'normal', morphology: '', notes: '' };
    default:
      return { value: 'Standard', present: true, development: 'normal', morphology: '', notes: '' };
  }
}

function genComparison(structure, speciesList) {
  const features = {};
  for (const [featureId, featureMeta] of Object.entries(structure.features)) {
    const speciesData = {};
    for (const sp of speciesList) {
      speciesData[sp] = genComparisonFeatureData(structure.id, featureId, sp);
    }
    features[featureId] = speciesData;
  }

  return {
    id: `comparison-${structure.id}`,
    structureId: structure.id,
    structureName: structure.name,
    structureType: structure.type,
    species: speciesList,
    features,
    summary: `Comparative anatomy of ${structure.name} across 8 domestic species`,
    distinguishingLandmarks: Object.keys(structure.features).map(f => f),
    practicalExamGuide: `Key differences: ${Object.keys(structure.features).join(', ')}`,
    functionalSignificance: `Species-specific adaptations for ${structure.type === 'bone' ? 'weight-bearing and locomotion' : 'muscle function and joint mechanics'}`,
    sourceReferences: [
      { id: 'ref1', type: 'textbook', title: "Dyce, Sack, and Wensing's Textbook of Veterinary Anatomy", authors: ["Dyce KM", "Sack WO", "Wensing CJG"], year: 2018, edition: "5th", chapter: "The Thoracic Limb" },
      { id: 'ref2', type: 'textbook', title: "König and Liebich's Veterinary Anatomy of Domestic Mammals", authors: ["König HE", "Liebich HG"], year: 2013, edition: "3rd", chapter: "Thoracic Limb" }
    ],
    verificationStatus: 'pending'
  };
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'src', 'data');
  const comparisonsDir = path.join(dataDir, 'comparisons');
  if (!fs.existsSync(comparisonsDir)) fs.mkdirSync(comparisonsDir, { recursive: true });

  console.log('Generating comparison data...\n');

  const comparisons = [];

  // Generate bone comparisons
  for (const bone of BONE_COMPARISONS) {
    comparisons.push(genComparison(bone, SPECIES));
  }

  // Generate muscle comparisons
  for (const muscle of MUSCLE_COMPARISONS) {
    comparisons.push(genComparison(muscle, SPECIES));
  }

  fs.writeFileSync(path.join(comparisonsDir, 'comparisons.json'), JSON.stringify(comparisons, null, 2), 'utf8');
  console.log(`Generated: ${comparisonsDir}/comparisons.json`);
  console.log(`✅ Generated ${comparisons.length} comparison entries`);
}

main().catch(console.error);