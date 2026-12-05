#!/usr/bin/env node
/**
 * Textbook-Verified Comparative Anatomy Data Generator
 * Grounded in: Department of Anatomy & Histology, Faculty of Veterinary Medicine,
 * Assiut University — "THORACIC LIMB" Comparative Tables (pp. 4–12, 15–17, 22–26, 32–34).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SPECIES = ['equine', 'bovine', 'buffalo', 'ovine', 'caprine', 'camelid', 'canine', 'porcine'];

const ASSIUT_COMP_REF = (pages) => ({
  id: 'assiut-comparative',
  type: 'textbook',
  title: 'Thoracic Limb — Department of Anatomy & Histology, Faculty of Veterinary Medicine, Assiut University',
  authors: ['Department of Anatomy & Histology, Assiut University'],
  year: 2026,
  chapter: 'Comparative Osteology & Myology of the Thoracic Limb',
  pages
});

function row(category, significance, map) {
  const data = {};
  for (const sp of SPECIES) {
    const v = map[sp] || map.ruminant;
    data[sp] = {
      value: v.value,
      present: v.present !== false,
      development: v.dev || (v.present === false ? 'absent' : 'normal'),
      morphology: v.morph || v.value,
      notes: v.notes || ''
    };
  }
  return { category, significance, data };
}

const COMPARISONS = [
  {
    id: 'bone-scapula',
    structureId: 'scapula',
    structureName: 'Scapula',
    structureType: 'bone',
    pages: '1–7',
    summary: 'Scapular morphology across domestic mammals is distinguished immediately by (1) the supraspinous : infraspinous fossa ratio (Dog 1:1, Horse 1:2, Ruminants 1:3, Pig & Camel 4:5), (2) presence/shape of the acromion (absent in Horse & Pig; pointed in Ruminants & Camel; sharply angled in Dog), and (3) the tuberosity of the spine (prominent in Horse, bent caudally in Pig, absent in Dog & Camel).',
    distinguishingLandmarks: [
      'Supraspinous : Infraspinous fossa ratio (1:1 Dog, 1:2 Horse, 1:3 Ruminants, 4:5 Pig/Camel)',
      'Acromion process (Absent in Horse & Pig; Pointed in Ruminants & Camel; Angled in Dog)',
      'Tuberosity of the spine (Bent caudally in Pig; Absent in Dog & Camel)',
      'Glenoid cavity & Supraglenoid tubercle (Circular glenoid + prominent tubercle in Camel; poorly developed tubercle in Ruminants)'
    ],
    practicalExamGuide: 'Step 1: Check distal spine for Acromion. No acromion → Horse (1:2 ratio, straight tuber) or Pig (4:5 ratio, triangular spine with caudally bent tuber & deep subscapular fossa). Step 2: If Acromion is present → check fossa ratio: 1:1 = Dog (shallow subscapular fossa); 1:3 = Ruminants (Goat spine is straight, Ox/Sheep spine bends caudally in middle third); 4:5 with circular glenoid & no spine tuber = Camel.',
    functionalSignificance: 'Because domestic mammals lack a functional clavicle, the scapula attaches to the thorax purely by muscles (synsarcosis), absorbing concussive impact while wide infraspinous/supraspinous ratios tune cuff leverage.',
    features: {
      'Supraspinous : Infraspinous Ratio': row('morphology', 'diagnostic', {
        equine: { value: '1 : 2', notes: 'Supraspinous cranial, infraspinous twice as wide' },
        ruminant: { value: '1 : 3', dev: 'reduced', notes: 'Supraspinous very narrow proximally & disappears distally' },
        camelid: { value: '4 : 5', notes: 'Supraspinous slightly smaller than infraspinous' },
        canine: { value: '1 : 1 (Equal)', notes: 'Equal cranial and caudal fossae' },
        porcine: { value: '4 : 5', notes: 'Supraspinous a little narrower than infraspinous' }
      }),
      'Acromion Process': row('presence', 'diagnostic', {
        equine: { value: 'Absent', present: false, notes: 'Spine subsides distally' },
        ruminant: { value: 'Pointed acromion', notes: 'Spine ends abruptly in pointed acromion' },
        camelid: { value: 'Pointed (projects freely)', notes: 'Projects distally without reaching glenoid level' },
        canine: { value: 'Sharply angled acromion', dev: 'enlarged', notes: 'Overhangs glenoid level' },
        porcine: { value: 'Absent', present: false, notes: 'No acromion process in pig (Assiut p. 4)' }
      }),
      'Tuberosity of Spine (Tuber Spinae)': row('morphology', 'diagnostic', {
        equine: { value: 'Well-developed rough tuber', dev: 'enlarged' },
        bovine: { value: 'Elongated / spine bent caudally', notes: 'Middle third directed slightly caudally' },
        buffalo: { value: 'Robust / spine bent caudally' },
        ovine: { value: 'Slight / spine bent caudally' },
        caprine: { value: 'Faint / STRAIGHT spine', notes: 'Goat exception: spine is NOT directed caudally in middle third!' },
        camelid: { value: 'Absent (No tuberosity)', present: false },
        canine: { value: 'Absent (No tuber)', present: false },
        porcine: { value: 'Prominent & bent caudally', dev: 'enlarged', notes: 'Triangular spine with bent tuber' }
      }),
      'Subscapular Fossa & Facies Serrata': row('morphology', 'moderate', {
        equine: { value: 'Deep fossa; 2 triangular facies serrata' },
        ruminant: { value: 'Shallow fossa; distinct facies serrata' },
        camelid: { value: 'Small cranial & extensive caudal facies serrata' },
        canine: { value: 'Extremely shallow; single irregular facies serrata', dev: 'reduced' },
        porcine: { value: 'Deeply excavated fossa', dev: 'enlarged' }
      }),
      'Glenoid Cavity & Supraglenoid Tubercle': row('morphology', 'major', {
        equine: { value: 'Oval (glenoid notch); prominent tubercle' },
        bovine: { value: 'Oval; poorly developed tubercle', dev: 'reduced' },
        buffalo: { value: 'Broad oval; poorly developed tubercle', dev: 'reduced' },
        ovine: { value: 'Oval; very small tubercle', dev: 'reduced' },
        caprine: { value: 'Oval; very small tubercle', dev: 'reduced' },
        camelid: { value: 'Shallow & circular; prominent tubercle', dev: 'enlarged' },
        canine: { value: 'Oval; blunt supraglenoid tubercle' },
        porcine: { value: 'Oval outline; moderate tubercle' }
      })
    }
  },
  {
    id: 'bone-humerus',
    structureId: 'humerus',
    structureName: 'Humerus',
    structureType: 'bone',
    pages: '7–12',
    summary: 'The humerus differs markedly in its intertuberal (bicipital) groove (divided by an intermediate ridge ONLY in Horse and Camel; undivided in Dog, Pig, and Ruminants), greater tubercle height, deltoid tuberosity prominence, and presence of the supracondyloid foramen in the Dog.',
    distinguishingLandmarks: [
      'Intertuberal (bicipital) groove: Divided in Horse & Camel vs. Undivided in Ruminants, Pig & Dog',
      'Supracondyloid foramen: Present ONLY in Dog (communicating radial & olecranon fossae)',
      'Greater tubercle: Tall overhanging ridge in Ruminants; huge cranial mass in Pig; bipartite in Horse',
      'Deltoid tuberosity: Prominent ridge in Horse; small & high in Camel; indistinct in Pig; low ridge in Dog'
    ],
    practicalExamGuide: 'Check the bicipital groove first: Divided into two channels = Horse (prominent deltoid crest) or Camel (massive proximal end, small high deltoid tuberosity). Undivided = check distal end for Supracondyloid Foramen (Dog, long slender twisted shaft), tall greater tubercle rising far above head (Ruminants), or massive greater tubercle curving craniomedially with indistinct deltoid tuberosity (Pig).',
    functionalSignificance: 'The intermediate ridge in horse and camel locks the bicipital tendon as a passive stay cable over the shoulder joint.',
    features: {
      'Intertuberal (Bicipital) Groove': row('morphology', 'diagnostic', {
        equine: { value: 'Divided (intermediate ridge)', notes: 'Double groove for fibrocartilaginous biceps tendon' },
        ruminant: { value: 'Undivided' },
        camelid: { value: 'Divided (prominent intermediate tubercle)', notes: 'Divided like the horse (Assiut p. 12)' },
        canine: { value: 'Undivided' },
        porcine: { value: 'Undivided (narrow deep cleft)' }
      }),
      'Greater (Lateral) Tubercle': row('morphology', 'diagnostic', {
        equine: { value: '2 parts (cranial & caudal)', notes: 'Does not rise high above head' },
        ruminant: { value: 'Tall ridge projecting above head', dev: 'enlarged' },
        camelid: { value: 'Massive & undivided', dev: 'enlarged' },
        canine: { value: 'Ridge-like (level with head)', notes: 'Divided by shallow groove' },
        porcine: { value: 'Very large, extends onto front', dev: 'enlarged' }
      }),
      'Deltoid Tuberosity': row('development', 'major', {
        equine: { value: 'Very prominent crest', dev: 'enlarged' },
        ruminant: { value: 'Roughened prominence' },
        camelid: { value: 'Small & placed higher proximally', dev: 'reduced' },
        canine: { value: 'Low ridge', dev: 'reduced' },
        porcine: { value: 'Indistinct', dev: 'reduced' }
      }),
      'Distal Fossae & Supracondyloid Foramen': row('presence', 'diagnostic', {
        equine: { value: 'Deep imperforate olecranon fossa' },
        ruminant: { value: 'Deep olecranon fossa + strong protuberances' },
        camelid: { value: 'Deep and wide olecranon fossa' },
        canine: { value: 'Supracondyloid foramen present!', dev: 'enlarged', notes: 'Radial & olecranon fossae communicate' },
        porcine: { value: 'Very deep olecranon fossa' }
      }),
      'Shaft Proportions': row('morphology', 'moderate', {
        equine: { value: 'Strong, deep spiral groove' },
        bovine: { value: 'Short and compressed' },
        buffalo: { value: 'Short, massive and compressed' },
        ovine: { value: 'Slender ruminant form' },
        caprine: { value: 'Slender & relatively longer than ox' },
        camelid: { value: 'Massive, especially proximally' },
        canine: { value: 'Very long, slender & twisted' },
        porcine: { value: 'Short, stout & compressed' }
      })
    }
  },
  {
    id: 'bone-radius',
    structureId: 'radius',
    structureName: 'Radius & Forearm',
    structureType: 'bone',
    pages: '12–17',
    summary: 'Forearm fusion reflects cursorial vs. manipulative adaptation: completely separate & mobile in Dog; separate with massive ulna in Pig; completely fused except at 2 interosseous spaces in Ruminants; fused except 1 small space with bifid olecranon in Camel; and reduced ulna tapering mid-shaft in Horse.',
    distinguishingLandmarks: [
      'Radioulnar fusion & interosseous spaces (Mid-shaft taper in Horse; 2 spaces in Ruminants; 1 small space + bifid olecranon in Camel; Separate in Dog & Pig)',
      'Radial tuberosity (Medial in Horse; Small raised area in Ruminants; Large & cranial in Camel; Faint in Pig; Small in Dog)',
      'Distal dorsal grooves (3 grooves in Horse; only middle groove distinct in Pig)'
    ],
    practicalExamGuide: 'Examine the ulna attachment: Tapers to a point mid-radius = Horse. Fused full length with proximal & distal windows = Ruminant. Fused full length with 1 small window & bifid olecranon = Camel. Separate slim tubular bone = Dog. Separate short bone paired with massive wide ulna = Pig.',
    functionalSignificance: 'Fusion of radius and ulna locks the antebrachium in pronation for high-load cursorial locomotion, whereas separation in the dog allows supination/pronation.',
    features: {
      'Radioulnar Fusion & Interosseous Spaces': row('fusion', 'diagnostic', {
        equine: { value: 'Ulna tapers mid-shaft; 1 interosseous space', dev: 'fused', notes: 'Completely ossifies in old horses' },
        ruminant: { value: 'Completely fused; 2 interosseous spaces (proximal & distal)', dev: 'fused' },
        camelid: { value: 'Completely fused in adult; 1 small interosseous space', dev: 'fused' },
        canine: { value: 'Completely separated (mobile)', notes: 'Allows pronation & supination' },
        porcine: { value: 'Separate (tightly bound by interosseous lig.)', notes: 'Ulna is massive' }
      }),
      'Radial Tuberosity': row('morphology', 'moderate', {
        equine: { value: 'Prominent dorsomedially' },
        ruminant: { value: 'Small raised area', dev: 'reduced' },
        camelid: { value: 'Large and situated cranially', dev: 'enlarged' },
        canine: { value: 'Small medial prominence', dev: 'reduced' },
        porcine: { value: 'Faint', dev: 'reduced' }
      }),
      'Olecranon Morphology': row('morphology', 'diagnostic', {
        equine: { value: 'Rough rounded summit; anconeal beak' },
        ruminant: { value: 'Cranial & caudal protuberances' },
        camelid: { value: 'Large and BIFID', dev: 'enlarged' },
        canine: { value: '3 prominences (2 cranial, 1 caudal)' },
        porcine: { value: 'Massive, extends far above radius', dev: 'enlarged' }
      })
    }
  },
  {
    id: 'bone-ulna',
    structureId: 'ulna',
    structureName: 'Ulna',
    structureType: 'bone',
    pages: '14–17',
    summary: 'The ulna varies from a reduced proximal-half bone in the Horse, to a fused full-length lateral bar in Ruminants and Camel (with a bifid olecranon in Camel), to a complete separate bone in Dog (slim with 3-tubercle olecranon & long distal styloid) and Pig (massive, wider than radius).',
    distinguishingLandmarks: ['Distal extent (mid-radius in Horse vs carpus in all others)', 'Olecranon summit (Bifid in Camel; 3 prominences in Dog; Massive in Pig)', 'Radioulnar fusion'],
    practicalExamGuide: 'Check whether the ulnar shaft reaches the carpus and inspect the olecranon summit.',
    functionalSignificance: 'Olecranon acts as the rigid class-I lever arm for the triceps brachii anti-gravity apparatus.',
    features: {
      'Shaft Completeness': row('development', 'diagnostic', {
        equine: { value: 'Reduced — ends pointed distal to mid-radius', dev: 'reduced' },
        ruminant: { value: 'Complete length (fused to radius)', dev: 'fused' },
        camelid: { value: 'Complete length (fused into lateral styloid)', dev: 'fused' },
        canine: { value: 'Complete & separate; styloid projects past radius' },
        porcine: { value: 'Complete, separate & MASSIVE', dev: 'enlarged' }
      }),
      'Olecranon Tuberosity': row('morphology', 'diagnostic', {
        equine: { value: 'Rough unsplit summit' },
        ruminant: { value: 'Cranial & caudal protuberances' },
        camelid: { value: 'Large and BIFID' },
        canine: { value: '3 prominences (2 cranial, 1 caudal)' },
        porcine: { value: 'Massive compressed plate' }
      })
    }
  },
  {
    id: 'bone-carpals',
    structureId: 'radial-carpal',
    structureName: 'Carpal Skeleton',
    structureType: 'bone',
    pages: '17–26',
    summary: 'Total carpal count ranges from 8 in Pig (ancestral 4+4), to 7 in Horse (C1 inconstant), Dog (radial+intermediate fused, C1–C4 present), and Camel (C1 absent, C2–C4 separate), down to 6 in Ruminants (C1 absent, C2+C3 fused).',
    distinguishingLandmarks: ['Total carpal count (8 Pig, 7 Horse/Dog/Camel, 6 Ruminants)', 'Radial + Intermediate fusion (Dog)', '2nd + 3rd carpal fusion (Ruminants)', '1st carpal absence (Ruminants, Camel, usually Horse)'],
    practicalExamGuide: 'Count distal row bones and check proximal medial fusion: Fused R+I = Dog (7); Fused C2+C3 = Ruminants (6); 4+4 = Pig (8); R,I,U,A + C2,C3,C4 = Horse or Camel (7).',
    functionalSignificance: 'Three-level composite joint absorbs concussion via short intercarpal ligaments and forms the palmar carpal canal.',
    features: {
      'Total Carpal Bone Count': row('presence', 'diagnostic', {
        equine: { value: '7 (or 8 if pea-like C1 present)' },
        ruminant: { value: '6 carpal bones', dev: 'reduced' },
        camelid: { value: '7 carpal bones' },
        canine: { value: '7 carpal bones' },
        porcine: { value: '8 carpal bones (4 in each row)', dev: 'enlarged' }
      }),
      'Proximal Row (R, I, U, A)': row('fusion', 'diagnostic', {
        equine: { value: '4 separate (R, I, U, discoid A)' },
        ruminant: { value: '4 separate (R, I, U, globular A)' },
        camelid: { value: '4 separate (R, I, U, prominent A)' },
        canine: { value: 'Radial + Intermediate FUSED + U + cylindrical A', dev: 'fused' },
        porcine: { value: '4 separate' }
      }),
      'Distal Row (C1–C4)': row('fusion', 'diagnostic', {
        equine: { value: 'C2, C3 (largest), C4 (C1 usually absent)' },
        ruminant: { value: 'C1 absent; C2 & C3 FUSED + C4', dev: 'fused' },
        camelid: { value: 'C1 absent; C2, C3, C4 separate' },
        canine: { value: 'All 4 separate (C1, C2, C3, C4)' },
        porcine: { value: 'All 4 separate (C1, C2, C3, C4)' }
      })
    }
  },
  {
    id: 'bone-metacarpal-3',
    structureId: 'metacarpal-3',
    structureName: 'Metacarpal Bones',
    structureType: 'bone',
    pages: '20–26',
    summary: 'Metacarpal specialization exemplifies ungulate evolution: 5 separate in Dog; 4 separate in Pig (chief III & IV, small II & V); 3 in Ruminants (fused III+IV cannon bone + greatly reduced V); 2 in Camel (fused III+IV diverging in distal fifth); and 3 in Horse (dominant III cannon bone + palmar II & IV splint bones).',
    distinguishingLandmarks: [
      'Horse: Single large MC III + 2 palmar splint bones (MC II & IV) with distal buttons',
      'Ruminants: Fused MC III+IV cannon bone with dorsal vascular groove + greatly reduced MC V',
      'Camel: Fused MC III+IV that DIVERGE in the distal 1/5 into two separate smooth heads (MC III proximal facet higher)',
      'Pig: 4 separate metacarpals (large III & IV, small II & V)',
      'Dog: 5 separate metacarpals (MC I shortest)'
    ],
    practicalExamGuide: 'Single distal trochlea + 2 splint bones = Horse. Double distal trochlea with parallel cleft & dorsal vascular groove = Ruminant. Double distal heads diverging like a Y in distal 1/5 = Camel. 4 separate = Pig. 5 separate = Dog.',
    functionalSignificance: 'Cannon bone elongation increases stride length while reducing distal limb mass.',
    features: {
      'Metacarpal Count & Formula': row('presence', 'diagnostic', {
        equine: { value: '3 bones: Large MC III + small splint MC II & IV' },
        ruminant: { value: '3 bones: Fused MC III+IV + greatly reduced MC V' },
        camelid: { value: '2 bones: Fused MC III+IV (diverging in distal 1/5)' },
        canine: { value: '5 separate bones (MC I–V; MC I shortest)' },
        porcine: { value: '4 separate bones (large MC III & IV; small MC II & V)' }
      }),
      'Fusion & Distal Extremity': row('fusion', 'diagnostic', {
        equine: { value: 'Single MC III trochlea with sagittal ridge' },
        ruminant: { value: 'Fused full length; 2 trochleae split by deep notch', dev: 'fused' },
        camelid: { value: 'Fused proximal 4/5, diverges in distal 1/5', dev: 'fused' },
        canine: { value: 'Unfused; 5 separate condylar heads' },
        porcine: { value: 'Unfused; 4 separate condylar heads' }
      })
    }
  },
  {
    id: 'bone-distal-phalanx-3',
    structureId: 'distal-phalanx-3',
    structureName: 'Digits, Phalanges & Sesamoids',
    structureType: 'bone',
    pages: '26–34, 75–85',
    summary: 'Digital count goes from 5 in Dog (digit I has 2 phalanges & never touches ground), to 4 in Pig (chief III/IV + accessory II/V touching soft ground), to 2 chief + 2 vestigial dewclaws in Ruminants, to 2 padded digits WITHOUT distal sesamoids in Camel, to 1 hoofed 3rd digit in Horse.',
    distinguishingLandmarks: [
      'Digit count: Horse 1 (III), Camel 2 (III, IV), Ruminants 2 chief (III, IV) + 2 dewclaws (II, V), Pig 4 (II–V), Dog 5 (I–V)',
      'Distal sesamoid (Navicular): Present in Horse (1), Ruminants (2), Pig; ABSENT in Camel & Dog!',
      'Dorsal sesamoids: Present in Dog (proximal & middle joints)'
    ],
    practicalExamGuide: 'Single symmetric crescentic coffin bone = Horse. Paired triangular cloven coffin bones = Ruminant/Pig. Paired digits lacking navicular bone = Camel. Curved ungual claw phalanges = Dog.',
    functionalSignificance: 'Unguligrade (Horse, Ruminants, Pig), Tylopod/pad-bearing (Camel), and Digitigrade (Dog) stances.',
    features: {
      'Functional & Accessory Digits': row('presence', 'diagnostic', {
        equine: { value: '1 digit (3rd); 3 phalanges' },
        ruminant: { value: '2 chief (3rd & 4th) + 2 vestigial dew-claws (2nd & 5th)' },
        camelid: { value: '2 digits (3rd & 4th); no dew-claws' },
        canine: { value: '5 digits (3rd & 4th longest; 1st has 2 phalanges, off ground)' },
        porcine: { value: '4 digits: chief 3rd & 4th + accessory 2nd & 5th (touch soft ground)' }
      }),
      'Sesamoid Bones': row('presence', 'diagnostic', {
        equine: { value: '2 proximal + 1 distal (navicular)' },
        ruminant: { value: '4 proximal + 2 distal sesamoids' },
        camelid: { value: '4 proximal (2/digit); Distal sesamoid ABSENT!', dev: 'reduced' },
        canine: { value: '9 palmar proximal + dorsal sesamoids; no ossified distal' },
        porcine: { value: '8 proximal + 4 distal (2 large on chief digits)' }
      })
    }
  }
];

function main() {
  // Also create aliases for carpal/metacarpal/phalanx IDs so any selected bone finds its comparison table!
  const allEntries = [...COMPARISONS];
  const carpalAliases = ['intermediate-carpal', 'ulnar-carpal', 'accessory-carpal', 'carpal-1', 'carpal-2', 'carpal-3', 'carpal-4'];
  const carpalBase = COMPARISONS.find(c => c.id === 'bone-carpals');
  allEntries[allEntries.indexOf(carpalBase)] = { ...carpalBase, id: 'bone-radial-carpal' };
  for (const cid of carpalAliases) {
    allEntries.push({ ...carpalBase, id: `bone-${cid}`, structureId: cid });
  }
  const mcBase = COMPARISONS.find(c => c.id === 'bone-metacarpal-3');
  for (const mid of ['metacarpal-1', 'metacarpal-2', 'metacarpal-4', 'metacarpal-5', 'mc1', 'mc2', 'mc3', 'mc4', 'mc5']) {
    allEntries.push({ ...mcBase, id: `bone-${mid}`, structureId: mid });
  }
  const digBase = COMPARISONS.find(c => c.id === 'bone-distal-phalanx-3');
  for (const did of [
    'proximal-phalanx-2', 'proximal-phalanx-3', 'proximal-phalanx-4', 'proximal-phalanx-5',
    'middle-phalanx-2', 'middle-phalanx-3', 'middle-phalanx-4', 'middle-phalanx-5',
    'distal-phalanx-2', 'distal-phalanx-4', 'distal-phalanx-5',
    'proximal-sesamoids', 'distal-sesamoids'
  ]) {
    allEntries.push({ ...digBase, id: `bone-${did}`, structureId: did });
  }

  const outDir = path.join(__dirname, '..', 'src', 'data', 'comparisons');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'comparisons.json'), JSON.stringify(allEntries, null, 2), 'utf8');
  console.log(`Generated ${allEntries.length} textbook-verified comparison entries.`);
}

main();
