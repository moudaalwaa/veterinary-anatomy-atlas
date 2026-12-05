// Comprehensive Anatomical Systems from Assiut University "THORACIC LIMB" Textbook
// Covers Joints & Ligaments (pp. 35–43), Brachial Plexus & Nerves (pp. 62–69),
// Arterial Blood Supply & Lymph Nodes (pp. 69–75), and The Hoof & Corium (pp. 75–85).

import type { AnatomicalRegion } from '../types/anatomy'

export type SystemCategory = 'joint' | 'ligament' | 'nerve' | 'artery' | 'lymph' | 'hoof'

export interface AnatomicalSystemItem {
  id: string
  name: string
  scientificName: string
  category: SystemCategory
  region: AnatomicalRegion
  summary: string
  details: { label: string; value: string }[]
  clinicalNotes: string
  textbookPages: string
}

export const ANATOMICAL_SYSTEM_ITEMS: AnatomicalSystemItem[] = [
  // ============================================
  // 1. JOINTS & SESAMOIDEAN LIGAMENTS (pp. 35–43)
  // ============================================
  {
    id: 'shoulder-joint',
    name: 'Shoulder (Scapulohumeral) Joint',
    scientificName: 'Articulatio humeri',
    category: 'joint',
    region: 'shoulder',
    summary: 'Ball-and-socket synovial joint between the glenoid cavity of the scapula and the head of the humerus. Uniquely lacks true collateral ligaments — surrounding cuff muscles act as active ligaments.',
    details: [
      { label: 'Articular Surfaces', value: 'Glenoid cavity of the scapula & Head of the humerus' },
      { label: 'Joint Capsule', value: 'Fibrous & synovial layers attached close to articular margins' },
      { label: 'Ligaments', value: 'HAS NO LIGAMENTS — muscles around the joint act as ligaments: medially Subscapularis, laterally Supraspinatus & Infraspinatus, cranially Biceps brachii, caudally Triceps brachii' },
      { label: 'Type & Movements', value: 'Ball & socket (spheroidal) joint; capable of multiaxial movements, but chief normal movements are Flexion & Extension' }
    ],
    clinicalNotes: 'Cuff muscle paralysis (e.g., suprascapular nerve injury) causes lateral shoulder instability ("shoulder slip") because passive collateral ligaments are absent.',
    textbookPages: '35'
  },
  {
    id: 'elbow-joint',
    name: 'Elbow (Cubital) Joint & Radioulnar Articulations',
    scientificName: 'Articulatio cubiti',
    category: 'joint',
    region: 'brachium',
    summary: 'True ginglymus (hinge) synovial joint formed between the condyles of the humerus and the glenoid cavities of the proximal radius plus the trochlear notch of the ulna.',
    details: [
      { label: 'Articular Surfaces', value: 'Condyles of humerus + Glenoid cavities of proximal radius & Trochlear (semilunar) notch of ulna' },
      { label: 'Ligaments', value: 'Medial collateral ligament (divides into long superficial part — vestige of pronator teres — and short deep part) & strong Lateral collateral ligament' },
      { label: 'Radioulnar Articulations', value: 'Fibrous joints in ungulates (in old horses proximal & distal radioulnar articulations completely ossify); synovial in Dog allowing pronation/supination' },
      { label: 'Type & Movements', value: 'Ginglymus (hinge) joint: Flexion & Extension only' }
    ],
    clinicalNotes: 'In standing, the triceps brachii and biceps/lacertus fibrosus fix the elbow against gravity.',
    textbookPages: '35–37'
  },
  {
    id: 'carpal-joint',
    name: 'Carpal Joint & Carpal Canal',
    scientificName: 'Articulatio carpi & Canalis carpi',
    category: 'joint',
    region: 'carpus',
    summary: 'Composite three-level synovial joint (radiocarpal, intercarpal, carpometacarpal) sharing a common fibrous capsule with 3 distinct synovial sacs. Palmarly forms the Carpal Canal.',
    details: [
      { label: 'Three Sub-Joints', value: '(a) Radiocarpal (distal radius ↔ proximal carpal row), (b) Intercarpal (between proximal & distal rows), (c) Carpometacarpal (distal carpal row ↔ proximal metacarpals)' },
      { label: 'Synovial & Fibrous Capsule', value: '3 separate synovial sacs (Radiocarpal, Intercarpal, Carpometacarpal) enclosed by ONE common fibrous layer forming Dorsal carpal lig. & thick Palmar carpal lig. (continues distally as Inferior Check Ligament to DDFT)' },
      { label: 'Ligaments', value: 'Dorsal & palmar carpal ligs.; Medial & lateral collateral ligs. (superficial & deep); Short intercarpal ligs.; Proximal (to ulna), Middle (to carpus) & Distal (to MC) ligaments of Accessory carpal bone' },
      { label: 'Carpal Canal', value: 'Carpal groove (palmar carpal mass + accessory carpal laterally) converted into Carpal Canal by Flexor Retinaculum — transmits SDFT, DDFT, and medial & lateral palmar vessels and nerves' },
      { label: 'Movements', value: 'Flexion & Extension (extended in standing; main motion occurs at radiocarpal & intercarpal levels)' }
    ],
    clinicalNotes: 'Carpal canal syndrome compresses the flexor tendons and palmar nerves between the unyielding accessory carpal bone and flexor retinaculum.',
    textbookPages: '20, 37–39'
  },
  {
    id: 'fetlock-joint',
    name: 'Fetlock (Metacarpophalangeal) Joint & Sesamoidean Stay Apparatus',
    scientificName: 'Articulatio metacarpophalangea',
    category: 'joint',
    region: 'digits',
    summary: 'High-motion ginglymus joint between the distal large metacarpal condyles, proximal phalanx glenoid cavities, and paired proximal sesamoid bones — held in overextension during standing by the Sesamoidean Stay Apparatus.',
    details: [
      { label: 'Articular Surfaces', value: '2 condyles + sagittal ridge of large metacarpal ↔ 2 glenoid cavities + sagittal groove of P1 + articular faces of 2 proximal sesamoid bones' },
      { label: '1. Intersesamoidean Lig.', value: 'Fibrocartilage filling space between and uniting the paired proximal sesamoids (forms smooth flexor groove)' },
      { label: '2. Collateral Sesamoidean Ligs.', value: 'Medial & lateral; arise from abaxial sesamoid face, pass dorsally and split to distal metacarpal & proximal P1' },
      { label: '3. Proximal Sesamoidean (Suspensory Lig. / Middle Interosseus)', value: 'Lies in metacarpal groove from distal carpal row & proximal MC → divides into 2 diverging branches to abaxial sesamoids, each sending a forward Extensor Branch to join Common Digital Extensor tendon' },
      { label: '4. Distal Sesamoidean Ligs. (3)', value: '(a) Superficial/Straight (to proximal P2), (b) Middle/Oblique (to palmar rough trigone of P1), (c) Deep/Cruciate (two crossed layers to proximal palmar P1)' },
      { label: '5. Short Sesamoidean Ligs.', value: 'Deep fan-like fibers joining anterior base of sesamoids to palmar margin of P1 (best seen by opening joint dorsally)' },
      { label: 'Movements', value: 'Extension & Flexion — in normal standing position the joint is in dorsal OVEREXTENSION (~140–150°)' }
    ],
    clinicalNotes: 'The suspensory ligament + sesamoidean ligaments form the elastic Stay Apparatus allowing horses to stand for long periods without muscular fatigue.',
    textbookPages: '39–42'
  },
  {
    id: 'pastern-joint',
    name: 'Pastern (Proximal Interphalangeal) Joint',
    scientificName: 'Articulatio interphalangea proximalis manus',
    category: 'joint',
    region: 'digits',
    summary: 'Ginglymus joint between the distal head of the proximal phalanx (P1) and proximal base of the middle phalanx (P2), supported palmarly by 4 palmar ligaments and the fibrocartilaginous scutum medium.',
    details: [
      { label: 'Articular Surfaces', value: '2 condyles separated by a groove on distal P1 ↔ 2 glenoid cavities separated by a low ridge on proximal P2' },
      { label: 'Ligaments', value: '2 Collateral ligaments (medial & lateral) and 4 Palmar ligaments (central pair + abaxial pair inserting on proximal palmar P2 alongside SDFT & straight sesamoidean lig.)' },
      { label: 'Movements', value: 'Ginglymus joint: Flexion & Extension (extended in standing)' }
    ],
    clinicalNotes: 'Chronic osteoarthritis here produces periarticular new bone known clinically as "High Ringbone".',
    textbookPages: '42'
  },
  {
    id: 'coffin-joint',
    name: 'Coffin (Distal Interphalangeal) Joint',
    scientificName: 'Articulatio interphalangea distalis manus',
    category: 'joint',
    region: 'digits',
    summary: 'Ginglymus joint enclosed inside the hoof capsule, formed by the distal middle phalanx, articular surface of the distal phalanx, and the distal sesamoid (navicular) bone.',
    details: [
      { label: 'Articular Surfaces', value: '2 condyles + groove on distal P2 ↔ 2 glenoid cavities + ridge on P3 AND dorsal articular surface of Distal Sesamoid (navicular) bone' },
      { label: 'Ligaments', value: 'Medial & lateral Collateral ligaments; Collateral (medial & lateral) sesamoidean (navicular suspensory) ligaments; Distal sesamoid impar ligament (distal border of navicular → solar border of P3)' },
      { label: 'Movements', value: 'Ginglymus joint: chief movements are Flexion & Extension (extended in normal standing)' }
    ],
    clinicalNotes: 'Separated from the DDFT palmarly by the podotrochlear (navicular) bursa (Assiut Textbook p. 85).',
    textbookPages: '42–43, 84–85'
  },

  // ============================================
  // 2. BRACHIAL PLEXUS & NERVES (pp. 62–69)
  // ============================================
  {
    id: 'brachial-plexus',
    name: 'Brachial Plexus & Thoracic Limb Nerves (C6–T2)',
    scientificName: 'Plexus brachialis',
    category: 'nerve',
    region: 'shoulder',
    summary: 'Formed by the union of ventral branches of the last 3 cervical (C6, C7, C8) and first 2 thoracic (T1, T2) spinal nerves, emerging between scalenus parts and detaching 11 named nerves to the limb and thoracic wall.',
    details: [
      { label: '1. Suprascapular n.', value: 'Passes between supraspinatus & subscapularis around cranial border of scapula → supplies Supraspinatus & Infraspinatus' },
      { label: '2. Subscapular nn.', value: 'Usually 2 branches entering costal face of Subscapularis' },
      { label: '3. Pectoral nn.', value: 'Cranial & caudal groups supplying Superficial & Deep Pectoral muscles' },
      { label: '4. Musculocutaneous n.', value: 'Unites ventral to axillary artery with median n. to form Ansa axillaris (axillary loop); gives Proximal muscular br. (coracobrachialis, biceps), Distal muscular br. (brachialis) & Medial cutaneous antebrachial n.' },
      { label: '5. Axillary n.', value: 'Runs with caudal circumflex humeral a. → supplies Teres major, Teres minor, Deltoideus & Brachiocephalicus + Craniolateral cutaneous brachial & Cranial cutaneous antebrachial nn.' },
      { label: '6–8. Thoracic Wall nn.', value: '6. Long thoracic n. → Serratus ventralis; 7. Dorsal thoracic (thoracodorsal) n. → Latissimus dorsi; 8. Lateral thoracic n. → Ascending pectoral & cutaneous trunci' }
    ],
    clinicalNotes: 'Suprascapular nerve entrapment over the cranial scapular border causes neurogenic atrophy of supraspinatus & infraspinatus ("Sweeny").',
    textbookPages: '62–65'
  },
  {
    id: 'radial-nerve',
    name: 'Radial Nerve',
    scientificName: 'Nervus radialis',
    category: 'nerve',
    region: 'brachium',
    summary: 'Largest nerve of the brachial plexus — supplies ALL extensors of the elbow, carpus, and digits (plus ulnaris lateralis!). Courses in the musculospiral groove and divides proximal to the elbow into superficial and deep branches.',
    details: [
      { label: 'a. Muscular Branches (Arm)', value: 'Supplies Triceps brachii (all heads), Tensor fasciae antebrachii, and Anconeus' },
      { label: 'b. Caudolateral Cutaneous Brachial n.', value: 'Fascia & skin of caudodistal lateral arm' },
      { label: 'c. Superficial Branch', value: 'Detaches Lateral cutaneous antebrachial nerve (skin of craniolateral distal third of forearm; continues to dorsal manus in dog)' },
      { label: 'd. Deep Branch', value: 'Supplies Extensor carpi radialis, Extensor digitorum communis, Extensor digitorum lateralis, Extensor carpi obliquus, AND Ulnaris lateralis (plus Supinator in dog)' }
    ],
    clinicalNotes: 'High radial paralysis (proximal to triceps branches) causes inability to extend the elbow ("dropped elbow") and inability to bear weight; low paralysis causes knuckling onto dorsal fetlock.',
    textbookPages: '65–66'
  },
  {
    id: 'median-ulnar-nerves',
    name: 'Median & Ulnar Nerves + Innervation of the Manus',
    scientificName: 'Nervus medianus, Nervus ulnaris & Nn. digitales palmares',
    category: 'nerve',
    region: 'antebrachium',
    summary: 'Arise from the brachial plexus by a short common trunk; innervate the caudal carpal/digital flexors and divide proximal to the carpus into palmar & proper digital nerves.',
    details: [
      { label: 'Ulnar Nerve (10)', value: 'Gives (a) Caudal cutaneous antebrachial n., (b) Muscular br. at elbow (Flexor carpi ulnaris, SDFT, ulnar head of DDFT), and near accessory carpal divides into (c) Dorsal br. (dorsolateral carpus/metacarpus) & (d) Palmar br. (unites with lateral palmar n.)' },
      { label: 'Median Nerve (11)', value: 'Forms axillary loop with musculocutaneous n.; gives muscular brs. to Flexor carpi radialis + humeral & radial heads of DDFT (and Pronator teres); divides proximal to carpus into Medial & Lateral Palmar nerves' },
      { label: 'Palmar & Digital Nerves (Manus)', value: 'Medial & Lateral Palmar nerves pass through Carpal Canal alongside flexor tendons (joined mid-metacarpus by an oblique Communicating Branch from medial → lateral), cross the fetlock as Medial & Lateral Proper Digital nerves (palmar digit + Dorsal branch to dorsal digit/corium)' }
    ],
    clinicalNotes: 'Palmar digital nerve block (just proximal to ungual cartilages) desensitizes the palmar foot/navicular apparatus in equine lameness diagnosis.',
    textbookPages: '66–69'
  },

  // ============================================
  // 3. BLOOD SUPPLY & LYMPH NODES (pp. 69–75)
  // ============================================
  {
    id: 'arterial-tree',
    name: 'Arterial Blood Supply & Lymph Nodes of Thoracic Limb',
    scientificName: 'A. axillaris → A. brachialis → A. mediana → Aa. digitales',
    category: 'artery',
    region: 'brachium',
    summary: 'Continuous main arterial trunk continuing the subclavian artery past the cranial border of the 1st rib: Axillary artery (shoulder) → Brachial artery (arm) → Median artery (forearm) → Common/Palmar Digital arteries (manus).',
    details: [
      { label: 'Axillary Artery (4 branches)', value: '1. External thoracic a. (pectorals), 2. Suprascapular a., 3. Subscapular a. (gives Thoracodorsal a., Caudal circumflex humeral a., Circumflex scapular a.), 4. Cranial circumflex humeral a. (last branch)' },
      { label: 'Brachial Artery (5 branches)', value: '1. Deep brachial a. (arm muscles), 2. Bicipital a. (biceps), 3. Collateral ulnar a. (with ulnar n.), 4. Transverse cubital a. (extensors & rete carpi dorsale), 5. Common interosseous a. (last branch → cranial & caudal interosseous aa.)' },
      { label: 'Median Artery (5 branches)', value: '1. Deep antebrachial a. (flexors), 2. Proximal radial a., 3. Radial a., 4. Palmar branch (joins collateral ulnar → Lateral palmar a.), 5. Medial palmar a. (direct continuation → Common digital a. → Medial & Lateral Palmar Digital aa. → Terminal arch in solar canal)' },
      { label: 'Metacarpal Arteries', value: 'Palmar metacarpal aa. II & III (from deep palmar arch) and Dorsal metacarpal aa. II & III (from rete carpi dorsale)' },
      { label: 'Lymph Nodes', value: '1. Axillary lymph nodes (caudal to shoulder → efferent to caudal deep cervical ln.); 2. Cubital lymph node (medial arm near elbow → drains forearm/digit → efferent to axillary ln.)' }
    ],
    clinicalNotes: 'Bounding digital pulse palpated over the abaxial aspect of the fetlock sesamoids is a cardinal clinical sign of acute equine laminitis or foot abscess; note that digital veins are VALVELESS (p. 83).',
    textbookPages: '69–75, 83'
  },

  // ============================================
  // 4. THE HOOF, CORIUM & DIGITAL CUSHION (pp. 75–85)
  // ============================================
  {
    id: 'equine-hoof',
    name: 'The Hoof (Ungula), Corium & Digital Cushion',
    scientificName: 'Ungula (Paries, Solea, Cuneus, Corium & Pulvinus digitalis)',
    category: 'hoof',
    region: 'digits',
    summary: 'Non-vascular, nerve-free horny epidermal capsule covering the distal digit, nourished by 5 corresponding divisions of the highly vascular Corium (dermis) and cushioned palmarly by the fibro-elastic Digital Cushion.',
    details: [
      { label: '1. The Wall (Paries)', value: 'Visible part when foot is on ground; divided into Toe (dorsal), Quarters (medial & lateral), Heels (angles), and Bars (palmar acute reflections). External surface has growth rings & longitudinal horn-tube striae; Internal surface bears ~600 Primary Epidermal Lamellae each bearing 100+ Secondary Lamellae! Proximal border has soft Periople & Coronary Groove; Basal border joins sole at White Zone (White Line).' },
      { label: '2. The Sole (Solea)', value: 'Crescentic ground plate (internal surface convex with funnel openings for solar papillae; external surface concave/arched). Joined to wall at White Line; deep palmar V-notch houses frog between Crura & Angles of sole.' },
      { label: '3. The Frog (Cuneus)', value: 'Wedge-shaped elastic horn mass between bars: internal surface bears central Spine of Frog (Frog Stay); ground surface has Central Sulcus between two Crura flanked by deep Paracuneal (Collateral) Sulci; palmar base blends with periople to form Bulbs of Hoof.' },
      { label: '4. Corium of Hoof (5 Parts)', value: 'Highly vascular modified dermis nourishing the avascular hoof: (1) Perioplic corium, (2) Coronary corium (bulky wall growth), (3) Laminar corium (primary & secondary dermal lamellae interlocking with epidermal lamellae, suspending P3!), (4) Solear corium, (5) Cuneal (frog) corium.' },
      { label: '5. Digital Cushion', value: 'Wedge-shaped fibro-elastic shock-absorbing mass overlying the frog and deep to DDFT; caudal base forms paired Bulbs of the Cushion, apex adheres to terminal DDFT. Digital veins are VALVELESS to pump blood upward on ground impact!' }
    ],
    clinicalNotes: 'The White Line is the avascular landmark used by farriers to drive horseshoe nails safely outside the sensitive laminar corium.',
    textbookPages: '75–85'
  }
]

export function getSystemItem(id: string): AnatomicalSystemItem | undefined {
  return ANATOMICAL_SYSTEM_ITEMS.find(item => item.id === id)
}

export function getSystemItemsByRegion(region: AnatomicalRegion | null): AnatomicalSystemItem[] {
  if (!region) return ANATOMICAL_SYSTEM_ITEMS
  return ANATOMICAL_SYSTEM_ITEMS.filter(item => item.region === region)
}
