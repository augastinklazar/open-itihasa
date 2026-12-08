/**
 * Builds the 3 Chronological Era Arcs and all 46 Living Textbook Units for Open Itihasa.
 * Preserves deterministic ArcId partitioning (19 + 14 + 13 = 46), zero hard locks,
 * dynamic hydration from `ncert-2026-27.json` + `chapters-index.json`, Class 8 Part 2
 * `under_revision` advisories, and trauma-informed metadata flags.
 */

import type { PlayableUnitSummary } from './loader';
import type {
  ArcId,
  ChapterLessonsFile,
  ContentAdvisory,
  CrossLink,
  EditionStatus,
  GradeLevel,
  LearningMode,
  NodeProgress,
  PathNode,
  PathUnit,
  SyllabusChapter,
  UnitOverrides,
} from './schemas';

export interface PathArc {
  id: ArcId;
  title: string;
  subtitle: string;
  eraSpan: string;
  units: PathUnit[];
}

interface CanonicalUnitSpec {
  id: string;
  grade: GradeLevel;
  slug: string;
  chapterNumber: string;
  title: string;
  era: string;
  arcId: ArcId;
  plateIds: readonly string[];
  sparkHook: string;
  edition_status?: EditionStatus;
  statusNote?: string;
  traumaAdvisory?: boolean;
  defaultLessonTitles?: readonly [string, string, string, string];
  defaultCrossLinks?: readonly CrossLink[];
}

export const ARC_META: Record<ArcId, { title: string; subtitle: string; eraSpan: string }> = {
  'ancient-roots': {
    title: 'Arc I · Ancient Roots & Early States',
    subtitle: 'Prehistory, Bronze Age urbanism, classical kingdoms, and early world empires.',
    eraSpan: 'c. 7000 BCE – 1000 CE',
  },
  'medieval-resilience': {
    title: 'Arc II · Kingdoms, Bhakti & Resilience',
    subtitle: 'Regional polities, Bhakti-Sufi currents, Vijayanagara, Mughals, and Maratha Swarajya.',
    eraSpan: 'c. 600 – 1761 CE',
  },
  'modern-swaraj': {
    title: 'Arc III · Print, Mass Protest & Swaraj',
    subtitle: 'Colonial rule, 1857, vernacular print, anti-colonial movements, and the Constitution.',
    eraSpan: 'c. 1750 – 1950 CE',
  },
};

const SC_RECALL_NOTE =
  'Advisory: NCERT Class 8 Exploring Society Part 2 is under revision following the Supreme Court directive regarding its Judiciary chapter; verify updated print pagination before formal testing.';

const CANONICAL_UNITS: readonly CanonicalUnitSpec[] = [
  // =========================================================================
  // ARC I · ANCIENT ROOTS & EARLY STATES (19 Chapters)
  // =========================================================================
  {
    id: 'c6-ch04-timeline-sources',
    grade: 6,
    slug: 'timeline-and-sources-of-history',
    chapterNumber: 'Theme B Ch. 4',
    title: 'Timeline and Sources of History',
    era: 'c. 10,000 BCE – Present',
    arcId: 'ancient-roots',
    plateIds: ['bhimbetka-rock-shelter', 'ashoka-rock-edict'],
    sparkHook: 'How do archaeologists read rock shelters, inscriptions, and BCE/CE timelines without a single written diary?',
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch06-beginnings-civilisation',
        grade: 6,
        slug: 'beginnings-of-indian-civilisation',
        title: 'The Beginnings of Indian Civilisation',
        relation: 'Applies stratigraphy and radiocarbon dating to Harappan cities',
      },
    ],
  },
  {
    id: 'c6-ch05-india-that-is-bharat',
    grade: 6,
    slug: 'india-that-is-bharat',
    chapterNumber: 'Theme B Ch. 5',
    title: 'India, That Is Bharat',
    era: 'c. 1500 BCE – 600 CE',
    arcId: 'ancient-roots',
    plateIds: ['vedic-pgw-kashi-jar', 'ashoka-rock-edict'],
    sparkHook: 'Trace how Sapta Sindhu, Jambudvipa, Bharata, and Hind converged across inscriptions and travellers’ accounts.',
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch08-unity-in-diversity',
        grade: 6,
        slug: 'unity-in-diversity',
        title: "Unity in Diversity, or 'Many in the One'",
        relation: 'Follows shared cultural geography into regional traditions',
      },
    ],
  },
  {
    id: 'c6-ch06-beginnings-civilisation',
    grade: 6,
    slug: 'beginnings-of-indian-civilisation',
    chapterNumber: 'Theme B Ch. 6',
    title: 'The Beginnings of Indian Civilisation',
    era: 'c. 2600–1900 BCE',
    arcId: 'ancient-roots',
    plateIds: ['harappan-unicorn-seal', 'lothal-dockyard-plan', 'dholavira-reservoirs'],
    sparkHook: 'Monsoon streams swell around Dholavira. How did Bronze Age cities store every drop?',
    defaultLessonTitles: [
      'Cities Built Without Palaces',
      'Water Works & Dry-Island Engineering',
      'Seals, Weights & Sea Routes to Meluhha',
      'Chapter Synthesis Lab: Harappan City Council',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c11-t01-writing-city-life',
        grade: 11,
        slug: 'writing-and-city-life',
        title: 'Writing and City Life (Uruk)',
        relation: 'Bronze Age trade partner via Dilmun & Magan',
      },
      {
        chapterId: 'c12-t01-bricks-beads-bones',
        grade: 12,
        slug: 'bricks-beads-and-bones',
        title: 'Bricks, Beads and Bones',
        relation: 'Class 12 archaeological deep dive into Harappan craft & seals',
      },
    ],
  },
  {
    id: 'c6-ch07-cultural-roots',
    grade: 6,
    slug: 'indias-cultural-roots',
    chapterNumber: 'Theme C Ch. 7',
    title: "India's Cultural Roots",
    era: 'c. 1500–400 BCE',
    arcId: 'ancient-roots',
    plateIds: ['sanchi-torana', 'vedic-pgw-kashi-jar'],
    sparkHook: 'From Rigvedic oral hymns to Upanishadic dialogue, Buddhist sanghas, and Jaina ahimsa—how did inquiry flourish?',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t04-thinkers-beliefs-buildings',
        grade: 12,
        slug: 'thinkers-beliefs-and-buildings',
        title: 'Thinkers, Beliefs and Buildings',
        relation: 'Senior study of Sanchi, Upanishads, and monastic patronage',
      },
    ],
  },
  {
    id: 'c6-ch08-unity-in-diversity',
    grade: 6,
    slug: 'unity-in-diversity',
    chapterNumber: 'Theme C Ch. 8',
    title: "Unity in Diversity, or 'Many in the One'",
    era: 'Continuity Across Eras',
    arcId: 'ancient-roots',
    plateIds: ['sanchi-torana', 'calico-weaver-loom'],
    sparkHook: 'Handloom saris, harvest calendars, and epic retellings reveal shared threads across India’s varied regions.',
    defaultCrossLinks: [
      {
        chapterId: 'c7-p2-ch05-home-to-many',
        grade: 7,
        slug: 'india-a-home-to-many',
        title: 'India, a Home to Many',
        relation: 'Extends cultural synthesis across coastal and inland communities',
      },
    ],
  },
  {
    id: 'c7-p1-ch04-new-beginnings',
    grade: 7,
    slug: 'new-beginnings-cities-and-states',
    chapterNumber: 'Part 1 Ch. 4',
    title: 'New Beginnings: Cities and States',
    era: 'c. 1000–500 BCE',
    arcId: 'ancient-roots',
    plateIds: ['magadha-iron-ganga', 'vedic-pgw-kashi-jar'],
    sparkHook: 'Sixteen mahajanapadas rise along Ganga river corridors as iron tools and silver coins transform trade.',
    defaultCrossLinks: [
      {
        chapterId: 'c7-p1-ch05-rise-of-empires',
        grade: 7,
        slug: 'rise-of-empires',
        title: 'The Rise of Empires',
        relation: 'Traces how Magadha grew from a janapada into the Mauryan empire',
      },
    ],
  },
  {
    id: 'c7-p1-ch05-rise-of-empires',
    grade: 7,
    slug: 'rise-of-empires',
    chapterNumber: 'Part 1 Ch. 5',
    title: 'The Rise of Empires',
    era: 'c. 600–185 BCE',
    arcId: 'ancient-roots',
    plateIds: ['ashoka-rock-edict', 'magadha-iron-ganga', 'sanchi-torana'],
    sparkHook: 'Iron ploughs and river highways unite Magadha. How do you govern a subcontinent?',
    defaultLessonTitles: [
      'Iron, River Confluences & Magadha’s Rise',
      'Punch-Marked Karshapanas & Mauryan Highways',
      'Kalinga & Ashoka’s Dhamma Edicts in Prakrit',
      'Chapter Synthesis Lab: Governing Pataliputra',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c12-t02-kings-farmers-towns',
        grade: 12,
        slug: 'kings-farmers-and-towns',
        title: 'Kings, Farmers and Towns',
        relation: 'Epigraphic deep dive into Mauryan and Gupta statecraft',
      },
    ],
  },
  {
    id: 'c7-p1-ch06-age-of-reorganisation',
    grade: 7,
    slug: 'age-of-reorganisation',
    chapterNumber: 'Part 1 Ch. 6',
    title: 'The Age of Reorganisation',
    era: 'c. 185 BCE – 300 CE',
    arcId: 'ancient-roots',
    plateIds: ['sanchi-torana', 'chola-nataraja-bronze'],
    sparkHook: 'Satavahanas, Sangam Cholas-Cheras-Pandyas, and Kushanas connect inland highways to Indian Ocean ports.',
    defaultCrossLinks: [
      {
        chapterId: 'c11-t02-empire-three-continents',
        grade: 11,
        slug: 'empire-across-three-continents',
        title: 'An Empire Across Three Continents',
        relation: 'Red Sea–Muziris–Arikamedu maritime trade in the same era',
      },
    ],
  },
  {
    id: 'c7-p1-ch07-gupta-era',
    grade: 7,
    slug: 'the-gupta-era',
    chapterNumber: 'Part 1 Ch. 7',
    title: 'The Gupta Era: An Age of Tireless Creativity',
    era: 'c. 320–550 CE',
    arcId: 'ancient-roots',
    plateIds: ['nalanda-gupta-coin', 'ashoka-rock-edict'],
    sparkHook: 'Allahabad pillar inscriptions, Aryabhata’s astronomy, and Nalanda scholars reshape South Asian science and art.',
    defaultCrossLinks: [
      {
        chapterId: 'c7-p2-ch03-empires-6th-10th',
        grade: 7,
        slug: 'empires-and-kingdoms-6th-10th',
        title: 'Empires and Kingdoms: 6th to 10th Centuries',
        relation: 'Post-Gupta polities from Harshavardhana to Rashtrakutas',
      },
    ],
  },
  {
    id: 'c7-p1-ch08-land-becomes-sacred',
    grade: 7,
    slug: 'how-the-land-becomes-sacred',
    chapterNumber: 'Part 1 Ch. 8',
    title: 'How the Land Becomes Sacred',
    era: 'Ancient to Medieval',
    arcId: 'ancient-roots',
    plateIds: ['sanchi-torana', 'nalanda-gupta-coin'],
    sparkHook: 'Rivers, sacred groves, stupas, and tirtha pilgrimage routes stitch distant regions into a shared cultural geography.',
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch05-india-that-is-bharat',
        grade: 6,
        slug: 'india-that-is-bharat',
        title: 'India, That Is Bharat',
        relation: 'Links sacred geography with early names of the subcontinent',
      },
    ],
  },
  {
    id: 'c9-p1-ch04-early-humans',
    grade: 9,
    slug: 'early-humans-and-civilisation',
    chapterNumber: 'Part 1 Ch. 4',
    title: 'Early Humans and Beginning of Civilisation',
    era: 'c. 2 MYA – 1500 BCE',
    arcId: 'ancient-roots',
    plateIds: ['bhimbetka-rock-shelter', 'uruk-cuneiform-tablet'],
    sparkHook: 'From Bhimbetka microliths to Neolithic granaries and river-valley cities, trace humanity’s longest transition.',
    defaultCrossLinks: [
      {
        chapterId: 'c11-t01-writing-city-life',
        grade: 11,
        slug: 'writing-and-city-life',
        title: 'Writing and City Life',
        relation: 'Explores Mesopotamia’s urban revolution in full primary detail',
      },
    ],
  },
  {
    id: 'c9-p1-ch05-state-society-1000ce',
    grade: 9,
    slug: 'state-and-society-up-to-1000ce',
    chapterNumber: 'Part 1 Ch. 5',
    title: 'State and Society up to 1000 CE',
    era: 'c. 600 BCE – 1000 CE',
    arcId: 'ancient-roots',
    plateIds: ['ashoka-rock-edict', 'nalanda-gupta-coin'],
    sparkHook: 'Compare janapada assemblies, imperial land grants, and temple-centred agrarian expansion up to 1000 CE.',
    defaultCrossLinks: [
      {
        chapterId: 'c9-p2-ch03-resistance-resilience',
        grade: 9,
        slug: 'resistance-and-resilience',
        title: 'Resistance and Resilience (1000–1700 CE)',
        relation: 'Continues India’s political-social story into the second millennium',
      },
    ],
  },
  {
    id: 'c11-t01-writing-city-life',
    grade: 11,
    slug: 'writing-and-city-life',
    chapterNumber: 'Theme 1',
    title: 'Writing and City Life',
    era: 'c. 3500–1700 BCE',
    arcId: 'ancient-roots',
    plateIds: ['uruk-cuneiform-tablet'],
    sparkHook: 'Temple grain accounts exceed human memory. Impress the first wedge marks on wet clay.',
    defaultLessonTitles: [
      'Rivers, Canals & Southern Iraq Cities',
      'From Grain Tallies to Cuneiform Writing',
      'Cylinder Seals & Steppe-City Trade',
      'Chapter Synthesis Lab: Uruk Archive & Meluhha Links',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch06-beginnings-civilisation',
        grade: 6,
        slug: 'beginnings-of-indian-civilisation',
        title: 'Beginnings of Indian Civilisation',
        relation: 'Contemporary Meluhha maritime trade corridor',
      },
      {
        chapterId: 'c12-t01-bricks-beads-bones',
        grade: 12,
        slug: 'bricks-beads-and-bones',
        title: 'Bricks, Beads and Bones',
        relation: 'Comparative Bronze Age seals, weights & urbanism',
      },
    ],
  },
  {
    id: 'c11-t02-empire-three-continents',
    grade: 11,
    slug: 'empire-across-three-continents',
    chapterNumber: 'Theme 2',
    title: 'An Empire Across Three Continents',
    era: '27 BCE – 630 CE',
    arcId: 'ancient-roots',
    plateIds: ['roman-amphora-mediterranean'],
    sparkHook: 'Follow Dressel 2-4 wine amphorae from Mediterranean estates through Berenike to Muziris and Arikamedu.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t02-kings-farmers-towns',
        grade: 12,
        slug: 'kings-farmers-and-towns',
        title: 'Kings, Farmers and Towns',
        relation: 'Indo-Roman gold coinage and Sangam port trade records',
      },
    ],
  },
  {
    id: 'c11-t03-nomadic-empires',
    grade: 11,
    slug: 'nomadic-empires',
    chapterNumber: 'Theme 3',
    title: 'Nomadic Empires',
    era: '1206–1368 CE',
    arcId: 'ancient-roots',
    plateIds: ['roman-amphora-mediterranean', 'kabir-bhakti-manuscript'],
    sparkHook: 'Yam courier relays, decimal tumans, and Silk Road passports knit Eurasia together under Mongol rule.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t05-eyes-of-travellers',
        grade: 12,
        slug: 'through-the-eyes-of-travellers',
        title: 'Through the Eyes of Travellers',
        relation: 'Eurasian travel corridors documented by Ibn Battuta',
      },
    ],
  },
  {
    id: 'c12-t01-bricks-beads-bones',
    grade: 12,
    slug: 'bricks-beads-and-bones',
    chapterNumber: 'Theme 1',
    title: 'Bricks, Beads and Bones',
    era: 'c. 2600–1900 BCE',
    arcId: 'ancient-roots',
    plateIds: ['harappan-unicorn-seal', 'lothal-dockyard-plan', 'dholavira-reservoirs'],
    sparkHook: 'Identical 1:2:4 bricks span 1,000 km without a royal palace. How did archaeologists piece it together?',
    defaultLessonTitles: [
      'Stratigraphy & Reading Buried Soil Layers',
      'Craft Workshops, Chert Weights & Seals',
      'Why Mature Harappan Cities Transformed',
      'Chapter Synthesis Lab: Stratigraphic Evidence Review',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch06-beginnings-civilisation',
        grade: 6,
        slug: 'beginnings-of-indian-civilisation',
        title: 'Beginnings of Indian Civilisation',
        relation: 'Foundational Indus & Ghaggar urban survey',
      },
      {
        chapterId: 'c11-t01-writing-city-life',
        grade: 11,
        slug: 'writing-and-city-life',
        title: 'Writing and City Life (Uruk)',
        relation: 'Omani copper & Mesopotamian seal parallels',
      },
    ],
  },
  {
    id: 'c12-t02-kings-farmers-towns',
    grade: 12,
    slug: 'kings-farmers-and-towns',
    chapterNumber: 'Theme 2',
    title: 'Kings, Farmers and Towns',
    era: 'c. 600 BCE – 600 CE',
    arcId: 'ancient-roots',
    plateIds: ['ashoka-rock-edict', 'magadha-iron-ganga'],
    sparkHook: 'Prinsep deciphers Brahmi in 1837—unlocking Mauryan rock edicts, Guilds (shrenis), and Prabhavati Gupta’s copperplates.',
    defaultCrossLinks: [
      {
        chapterId: 'c7-p1-ch05-rise-of-empires',
        grade: 7,
        slug: 'rise-of-empires',
        title: 'The Rise of Empires',
        relation: 'Middle-stage introduction to Magadha and Ashokan dhamma',
      },
    ],
  },
  {
    id: 'c12-t03-kinship-caste-class',
    grade: 12,
    slug: 'kinship-caste-and-class',
    chapterNumber: 'Theme 3',
    title: 'Kinship, Caste and Class',
    era: 'c. 600 BCE – 600 CE',
    arcId: 'ancient-roots',
    plateIds: ['vedic-pgw-kashi-jar', 'sanchi-torana'],
    sparkHook: 'How did V.S. Sukthankar’s 47-year Critical Edition of the Mahabharata compare regional manuscripts and social norms?',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t04-thinkers-beliefs-buildings',
        grade: 12,
        slug: 'thinkers-beliefs-and-buildings',
        title: 'Thinkers, Beliefs and Buildings',
        relation: 'Philosophical critiques of birth hierarchy in early texts',
      },
    ],
  },
  {
    id: 'c12-t04-thinkers-beliefs-buildings',
    grade: 12,
    slug: 'thinkers-beliefs-and-buildings',
    chapterNumber: 'Theme 4',
    title: 'Thinkers, Beliefs and Buildings',
    era: 'c. 600 BCE – 600 CE',
    arcId: 'ancient-roots',
    plateIds: ['sanchi-torana', 'bhimbetka-rock-shelter'],
    sparkHook: 'Why did the Begums of Bhopal safeguard Sanchi Stupa’s carved toranas while casting replicas instead of shipping originals?',
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch07-cultural-roots',
        grade: 6,
        slug: 'indias-cultural-roots',
        title: "India's Cultural Roots",
        relation: 'Foundational survey of Upanishadic, Buddhist, and Jaina ideas',
      },
    ],
  },

  // =========================================================================
  // ARC II · KINGDOMS, BHAKTI & RESILIENCE (14 Chapters)
  // =========================================================================
  {
    id: 'c7-p2-ch03-empires-6th-10th',
    grade: 7,
    slug: 'empires-and-kingdoms-6th-10th',
    chapterNumber: 'Part 2 Ch. 3',
    title: 'Empires and Kingdoms: 6th to 10th Centuries',
    era: 'c. 550–1000 CE',
    arcId: 'medieval-resilience',
    plateIds: ['chola-nataraja-bronze', 'nalanda-gupta-coin'],
    sparkHook: 'Kanauj’s Tripartite Struggle, Chalukya rock-cut halls, and Chola kudavolai village assemblies reshape India.',
    defaultCrossLinks: [
      {
        chapterId: 'c7-p2-ch04-turning-tides',
        grade: 7,
        slug: 'turning-tides-11th-12th-centuries',
        title: 'Turning Tides: 11th and 12th Centuries',
        relation: 'Follows maritime networks and regional temple patronage after 1000 CE',
      },
    ],
  },
  {
    id: 'c7-p2-ch04-turning-tides',
    grade: 7,
    slug: 'turning-tides-11th-12th-centuries',
    chapterNumber: 'Part 2 Ch. 4',
    title: 'Turning Tides: 11th and 12th Centuries',
    era: '1000–1200 CE',
    arcId: 'medieval-resilience',
    plateIds: ['chola-nataraja-bronze', 'kabir-bhakti-manuscript'],
    sparkHook: 'Chola naval expeditions, Basavanna’s Anubhava Mantapa, and Central Asian frontier shifts transform the 12th century.',
    defaultCrossLinks: [
      {
        chapterId: 'c9-p2-ch03-resistance-resilience',
        grade: 9,
        slug: 'resistance-and-resilience',
        title: 'Resistance and Resilience (1000–1700 CE)',
        relation: 'Secondary synthesis of post-1000 CE regional autonomy',
      },
    ],
  },
  {
    id: 'c7-p2-ch05-home-to-many',
    grade: 7,
    slug: 'india-a-home-to-many',
    chapterNumber: 'Part 2 Ch. 5',
    title: 'India, a Home to Many',
    era: '1st–18th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['kabir-bhakti-manuscript', 'chola-nataraja-bronze'],
    sparkHook: 'Syrian Christian, Parsi, Jewish, Arab, and Tibetan communities settled on Indian coasts with royal copperplate charters.',
    defaultCrossLinks: [
      {
        chapterId: 'c6-ch08-unity-in-diversity',
        grade: 6,
        slug: 'unity-in-diversity',
        title: "Unity in Diversity, or 'Many in the One'",
        relation: 'Deepens cultural pluralism through verified historical migrations',
      },
    ],
  },
  {
    id: 'c8-p1-ch02-reshaping-political-map',
    grade: 8,
    slug: 'reshaping-indias-political-map',
    chapterNumber: 'Part 1 Ch. 2',
    title: "Reshaping India's Political Map",
    era: '13th–17th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['mughal-ain-miniature', 'vijayanagara-lotus-mahal'],
    sparkHook: 'How did the Delhi Sultanate, Vijayanagara, Ahoms, and Mughals balance central taxes against regional autonomy?',
    defaultCrossLinks: [
      {
        chapterId: 'c8-p1-ch03-rise-of-marathas',
        grade: 8,
        slug: 'rise-of-the-marathas',
        title: 'The Rise of the Marathas',
        relation: 'Traces Deccan power shifts leading to Swarajya',
      },
    ],
  },
  {
    id: 'c8-p1-ch03-rise-of-marathas',
    grade: 8,
    slug: 'rise-of-the-marathas',
    chapterNumber: 'Part 1 Ch. 3',
    title: 'The Rise of the Marathas',
    era: 'c. 1645–1761 CE',
    arcId: 'medieval-resilience',
    plateIds: ['maratha-raigad-bastion'],
    sparkHook: 'Hill forts guard every Deccan pass. How did Swarajya combine sea power and cabinet rule?',
    defaultLessonTitles: [
      'Sahyadri Hill Forts & Swarajya Foundations',
      'Ashta Pradhan Cabinet, Bargirs & Revenue',
      'Konkan Sea Forts & Maratha Expansion',
      'Chapter Synthesis Lab: Ajnapatra Statecraft',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c9-p2-ch03-resistance-resilience',
        grade: 9,
        slug: 'resistance-and-resilience',
        title: 'Resistance and Resilience (1000–1700 CE)',
        relation: 'Regional autonomy & cultural continuity across India',
      },
    ],
  },
  {
    id: 'c8-p2-ch03-indian-architecture',
    grade: 8,
    slug: 'journey-through-indian-architecture',
    chapterNumber: 'Part 2 Ch. 3',
    title: 'A Journey Through Indian Architecture',
    era: 'c. 300 BCE – 1800 CE',
    arcId: 'medieval-resilience',
    plateIds: ['vijayanagara-lotus-mahal', 'chola-nataraja-bronze', 'sanchi-torana'],
    sparkHook: 'From Ellora’s top-down basalt carving to Nagara shikharas, Dravida vimanas, and Hampi’s cusped arches—read stone engineering.',
    edition_status: 'under_revision',
    statusNote:
      'Advisory: Part 2 volume under revision following NCERT’s Supreme Court Judiciary-chapter recall; architectural plates remain valid primary references.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t07-vijayanagara',
        grade: 12,
        slug: 'imperial-capital-vijayanagara',
        title: 'An Imperial Capital: Vijayanagara',
        relation: 'Class 12 deep dive into Hampi monuments and waterworks',
      },
    ],
  },
  {
    id: 'c8-p2-ch08-cultural-currents',
    grade: 8,
    slug: 'cultural-currents-13th-17th-centuries',
    chapterNumber: 'Part 2 Ch. 8',
    title: 'Cultural Currents (13th-17th Centuries)',
    era: '13th–17th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['kabir-bhakti-manuscript', 'vijayanagara-lotus-mahal'],
    sparkHook: 'Vernacular poets, Sufi hospices, and regional music traditions reshaped everyday devotion across India.',
    edition_status: 'under_revision',
    statusNote:
      'Advisory: Part 2 volume under revision following NCERT’s Supreme Court Judiciary-chapter recall; Bhakti and regional literary sources remain verified.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t06-bhakti-sufi-traditions',
        grade: 12,
        slug: 'bhakti-sufi-traditions',
        title: 'Bhakti-Sufi Traditions',
        relation: 'Class 12 manuscript study of Kabir, Mirabai, Nanak, and Chishti silsilas',
      },
    ],
  },
  {
    id: 'c9-p2-ch03-resistance-resilience',
    grade: 9,
    slug: 'resistance-and-resilience',
    chapterNumber: 'Part 2 Ch. 3',
    title: 'Resistance and Resilience (1000-1700 CE)',
    era: '1000–1700 CE',
    arcId: 'medieval-resilience',
    plateIds: ['vijayanagara-lotus-mahal', 'chola-nataraja-bronze', 'maratha-raigad-bastion'],
    sparkHook: 'From Vijayanagara canals to Ahom river fleets, local communities defended autonomy.',
    defaultLessonTitles: [
      'Chola Tank Committees & Village Self-Rule',
      'Hampi’s Seven Fort Rings & Hydraulic Belts',
      'Ahom Paiks, Buranjis & Khalsa Resilience',
      'Chapter Synthesis Lab: Comparing Regional States',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c8-p1-ch03-rise-of-marathas',
        grade: 8,
        slug: 'rise-of-the-marathas',
        title: 'The Rise of the Marathas',
        relation: 'Swarajya forts and decentralized regional defence',
      },
    ],
  },
  {
    id: 'c11-t04-three-orders',
    grade: 11,
    slug: 'the-three-orders',
    chapterNumber: 'Theme 4',
    title: 'The Three Orders',
    era: '9th–16th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['gutenberg-renaissance-folio'],
    sparkHook: 'How did heavy iron ploughs, watermills, and cathedral towns slowly fracture Europe’s feudal Three Orders?',
    defaultCrossLinks: [
      {
        chapterId: 'c11-t05-changing-cultural-traditions',
        grade: 11,
        slug: 'changing-cultural-traditions',
        title: 'Changing Cultural Traditions',
        relation: 'Urban guild growth leads directly into Renaissance humanism',
      },
    ],
  },
  {
    id: 'c11-t05-changing-cultural-traditions',
    grade: 11,
    slug: 'changing-cultural-traditions',
    chapterNumber: 'Theme 5',
    title: 'Changing Cultural Traditions',
    era: '14th–17th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['gutenberg-renaissance-folio'],
    sparkHook: 'Arab translations, Florence’s civic humanists, and Gutenberg’s Mainz press spark a new scientific spirit.',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch05-print-culture',
        grade: 10,
        slug: 'print-culture-modern-world',
        title: 'Print Culture and the Modern World',
        relation: 'Traces movable type from Mainz into global print culture',
      },
    ],
  },
  {
    id: 'c12-t05-eyes-of-travellers',
    grade: 12,
    slug: 'through-the-eyes-of-travellers',
    chapterNumber: 'Theme 5',
    title: 'Through the Eyes of Travellers',
    era: '10th–17th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['kabir-bhakti-manuscript', 'roman-amphora-mediterranean'],
    sparkHook: 'Compare Al-Biruni’s Sanskrit philology, Ibn Battuta’s Rihla postal roads, and François Bernier’s Mughal court letters.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t08-peasants-zamindars-state',
        grade: 12,
        slug: 'peasants-zamindars-and-the-state',
        title: 'Peasants, Zamindars and the State',
        relation: 'Tests Bernier’s crown-ownership claim against Ain-i-Akbari records',
      },
    ],
  },
  {
    id: 'c12-t06-bhakti-sufi-traditions',
    grade: 12,
    slug: 'bhakti-sufi-traditions',
    chapterNumber: 'Theme 6',
    title: 'Bhakti-Sufi Traditions',
    era: '8th–18th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['kabir-bhakti-manuscript', 'chola-nataraja-bronze'],
    sparkHook: 'Alvar and Nayanar hymns, Virashaiva vachanas, Chishti khanqahs, and the 1604 Adi Granth weave devotional history.',
    defaultCrossLinks: [
      {
        chapterId: 'c8-p2-ch08-cultural-currents',
        grade: 8,
        slug: 'cultural-currents-13th-17th-centuries',
        title: 'Cultural Currents (13th–17th Centuries)',
        relation: 'Middle-stage foundation on devotional poetry and syncretism',
      },
    ],
  },
  {
    id: 'c12-t07-vijayanagara',
    grade: 12,
    slug: 'imperial-capital-vijayanagara',
    chapterNumber: 'Theme 7',
    title: 'An Imperial Capital: Vijayanagara',
    era: '14th–16th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['vijayanagara-lotus-mahal'],
    sparkHook: 'Colin Mackenzie’s 1800 survey and John Fritz’s grid-mapping reveal how Tungabhadra canals sustained Hampi.',
    defaultCrossLinks: [
      {
        chapterId: 'c9-p2-ch03-resistance-resilience',
        grade: 9,
        slug: 'resistance-and-resilience',
        title: 'Resistance and Resilience (1000–1700 CE)',
        relation: 'Connects Vijayanagara fortifications to broader regional polities',
      },
    ],
  },
  {
    id: 'c12-t08-peasants-zamindars-state',
    grade: 12,
    slug: 'peasants-zamindars-and-the-state',
    chapterNumber: 'Theme 8',
    title: 'Peasants, Zamindars and the State',
    era: '16th–17th Century CE',
    arcId: 'medieval-resilience',
    plateIds: ['mughal-ain-miniature'],
    sparkHook: 'Abu’l Fazl’s Ain-i-Akbari records crop rates, khud-kashta peasants, panchayats, and silver inflow across Mughal provinces.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t09-colonialism-countryside',
        grade: 12,
        slug: 'colonialism-and-the-countryside',
        title: 'Colonialism and the Countryside',
        relation: 'Contrasts Mughal jama-hasil revenue with the 1793 Permanent Settlement',
      },
    ],
  },

  // =========================================================================
  // ARC III · PRINT, MASS PROTEST & SWARAJ (13 Chapters)
  // =========================================================================
  {
    id: 'c8-p1-ch04-colonial-era',
    grade: 8,
    slug: 'colonial-era-in-india',
    chapterNumber: 'Part 1 Ch. 4',
    title: 'The Colonial Era in India',
    era: '1757–1858 CE',
    arcId: 'modern-swaraj',
    plateIds: ['calico-weaver-loom', 'revolt-1857-proclamation'],
    sparkHook: 'How did chartered trading companies turn weavers, artisans, and revenue records into instruments of empire?',
    traumaAdvisory: true,
    defaultCrossLinks: [
      {
        chapterId: 'c12-t09-colonialism-countryside',
        grade: 12,
        slug: 'colonialism-and-the-countryside',
        title: 'Colonialism and the Countryside',
        relation: 'Detailed archival examination of Bengal revenue settlements',
      },
    ],
  },
  {
    id: 'c8-p2-ch02-long-road-independence',
    grade: 8,
    slug: 'indias-long-road-to-independence',
    chapterNumber: 'Part 2 Ch. 2',
    title: "India's Long Road to Independence",
    era: '1857–1950 CE',
    arcId: 'modern-swaraj',
    plateIds: ['dandi-salt-march-1930', 'constitution-calligraphy-1949'],
    sparkHook: 'Trace the arc from early constitutional petitions and mass satyagraha to the Constituent Assembly of 1946–1949.',
    edition_status: 'under_revision',
    statusNote: SC_RECALL_NOTE,
    traumaAdvisory: true,
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch02-nationalism-india',
        grade: 10,
        slug: 'nationalism-in-india',
        title: 'Nationalism in India',
        relation: 'Class 10 Board focus on Non-Cooperation and Civil Disobedience',
      },
    ],
  },
  {
    id: 'c10-ch01-nationalism-europe',
    grade: 10,
    slug: 'rise-of-nationalism-in-europe',
    chapterNumber: 'Ch. 1',
    title: 'The Rise of Nationalism in Europe',
    era: '1789–1871 CE',
    arcId: 'modern-swaraj',
    plateIds: ['europe-1848-charter'],
    sparkHook: 'From Sorrieu’s 1848 utopian print and the Zollverein to Frankfurt’s Paulskirche and Italian-German unification.',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch02-nationalism-india',
        grade: 10,
        slug: 'nationalism-in-india',
        title: 'Nationalism in India',
        relation: 'Contrasts European nation-states with anti-colonial nationalism in India',
      },
    ],
  },
  {
    id: 'c10-ch02-nationalism-india',
    grade: 10,
    slug: 'nationalism-in-india',
    chapterNumber: 'Ch. 2',
    title: 'Nationalism in India',
    era: '1917–1934 CE',
    arcId: 'modern-swaraj',
    plateIds: ['dandi-salt-march-1930', 'print-vernacular-broadsheet'],
    sparkHook: 'Seventy-eight volunteers walk 240 miles to lift sea salt—challenging empire with a kitchen mineral.',
    traumaAdvisory: true,
    defaultLessonTitles: [
      'Satyagraha, Rowlatt Hartal & 1919 Depositions',
      'Non-Cooperation, Khilafat & Divergent Hopes',
      'Purna Swaraj, the Salt March & Poona Pact',
      'Chapter Synthesis Lab: CBSE Board Map & Dispatches',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch05-print-culture',
        grade: 10,
        slug: 'print-culture-modern-world',
        title: 'Print Culture and the Modern World',
        relation: 'Broadsides & Young India dispatches bypassed censorship',
      },
      {
        chapterId: 'c12-t11-mahatma-gandhi',
        grade: 12,
        slug: 'mahatma-gandhi-nationalist-movement',
        title: 'Mahatma Gandhi & the Nationalist Movement',
        relation: 'Class 12 archival deep dive (1915–1948)',
      },
    ],
  },
  {
    id: 'c10-ch03-making-global-world',
    grade: 10,
    slug: 'making-of-a-global-world',
    chapterNumber: 'Ch. 3',
    title: 'The Making of a Global World',
    era: 'Pre-Modern – 1945 CE',
    arcId: 'modern-swaraj',
    plateIds: ['europe-1848-charter', 'calico-weaver-loom'],
    sparkHook: 'Silk Routes, Columbian crop exchanges, indentured labour, and Bretton Woods show how global markets grew interconnected.',
    statusNote:
      'Board exam tests Subtopics 1 to 1.3 (Pre-modern world to Conquest, Disease and Trade); full chapter included for interdisciplinary synthesis.',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch04-age-of-industrialisation',
        grade: 10,
        slug: 'age-of-industrialisation',
        title: 'The Age of Industrialisation',
        relation: 'Examines textile factories and colonial ports in the global market',
      },
    ],
  },
  {
    id: 'c10-ch04-age-of-industrialisation',
    grade: 10,
    slug: 'age-of-industrialisation',
    chapterNumber: 'Ch. 4',
    title: 'The Age of Industrialisation',
    era: '1730–1930 CE',
    arcId: 'modern-swaraj',
    plateIds: ['calico-weaver-loom', 'print-vernacular-broadsheet'],
    sparkHook: 'Proto-industrial guild weavers, Bombay spinning mills, and fly-shuttle handlooms coexisted longer than steam myths suggest.',
    statusNote:
      'Periodic Assessment Only: assessed in internal school periodic assessments and not in the Year-End Board Examination.',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch03-making-global-world',
        grade: 10,
        slug: 'making-of-a-global-world',
        title: 'The Making of a Global World',
        relation: 'Connects Surat, Bombay, and Lancashire trade corridors',
      },
    ],
  },
  {
    id: 'c10-ch05-print-culture',
    grade: 10,
    slug: 'print-culture-modern-world',
    chapterNumber: 'Ch. 5',
    title: 'Print Culture and the Modern World',
    era: '868–1920 CE',
    arcId: 'modern-swaraj',
    plateIds: ['print-vernacular-broadsheet'],
    sparkHook: 'Cheap lithographs reach bazaar tea-stalls. How did printed broadsheets spark mass debate?',
    defaultLessonTitles: [
      'Woodblocks, Scrolls & Early East Asian Print',
      'Movable Type, Chapbooks & Europe’s Print Boom',
      'Lithography, Reform & the Vernacular Press Act',
      'Chapter Synthesis Lab: Broadsheet Pressroom',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch02-nationalism-india',
        grade: 10,
        slug: 'nationalism-in-india',
        title: 'Nationalism in India',
        relation: 'Vernacular newspapers mobilised 1920–1932 mass movements',
      },
    ],
  },
  {
    id: 'c11-t06-displacing-indigenous',
    grade: 11,
    slug: 'displacing-indigenous-peoples',
    chapterNumber: 'Theme 6',
    title: 'Displacing Indigenous Peoples',
    era: '1770–1992 CE',
    arcId: 'modern-swaraj',
    plateIds: ['modern-east-asia-rail', 'europe-1848-charter'],
    sparkHook: 'Examine treaties, railway land grants, and the 1992 Mabo judgment through indigenous testimony and legal archives.',
    traumaAdvisory: true,
    defaultCrossLinks: [
      {
        chapterId: 'c11-t07-paths-modernisation',
        grade: 11,
        slug: 'paths-to-modernisation',
        title: 'Paths to Modernisation',
        relation: 'Compares 19th-century railways and state transformation in East Asia',
      },
    ],
  },
  {
    id: 'c11-t07-paths-modernisation',
    grade: 11,
    slug: 'paths-to-modernisation',
    chapterNumber: 'Theme 7',
    title: 'Paths to Modernisation',
    era: '1868–1990s CE',
    arcId: 'modern-swaraj',
    plateIds: ['modern-east-asia-rail'],
    sparkHook: 'How did Meiji Japan’s 1872 railway and China’s 1911–1978 transformations chart starkly different paths to modernity?',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch04-age-of-industrialisation',
        grade: 10,
        slug: 'age-of-industrialisation',
        title: 'The Age of Industrialisation',
        relation: 'Compares East Asian industrial policy with colonial Bombay and Calcutta',
      },
    ],
  },
  {
    id: 'c12-t09-colonialism-countryside',
    grade: 12,
    slug: 'colonialism-and-the-countryside',
    chapterNumber: 'Theme 9',
    title: 'Colonialism and the Countryside',
    era: '1793–1875 CE',
    arcId: 'modern-swaraj',
    plateIds: ['calico-weaver-loom', 'mughal-ain-miniature'],
    sparkHook: 'Read the 1813 Fifth Report, Paharia and Santhal petitions, and Deccan Riots Commission files against zamindari auctions.',
    defaultCrossLinks: [
      {
        chapterId: 'c12-t10-rebels-and-raj',
        grade: 12,
        slug: 'rebels-and-the-raj',
        title: 'Rebels and the Raj',
        relation: 'Agrarian grievances fed directly into the 1857 uprising',
      },
    ],
  },
  {
    id: 'c12-t10-rebels-and-raj',
    grade: 12,
    slug: 'rebels-and-the-raj',
    chapterNumber: 'Theme 10',
    title: 'Rebels and the Raj',
    era: '1857–1858 CE',
    arcId: 'modern-swaraj',
    plateIds: ['revolt-1857-proclamation'],
    sparkHook: 'Read the 25 August 1857 Azamgarh Proclamation alongside Delhi, Lucknow, and Jhansi records—with care for civilian tragedy.',
    traumaAdvisory: true,
    defaultCrossLinks: [
      {
        chapterId: 'c12-t11-mahatma-gandhi',
        grade: 12,
        slug: 'mahatma-gandhi-nationalist-movement',
        title: 'Mahatma Gandhi and the Nationalist Movement',
        relation: 'Traces the long shift from 1857 to 20th-century mass civil resistance',
      },
    ],
  },
  {
    id: 'c12-t11-mahatma-gandhi',
    grade: 12,
    slug: 'mahatma-gandhi-nationalist-movement',
    chapterNumber: 'Theme 11',
    title: 'Mahatma Gandhi and the Nationalist Movement',
    era: '1915–1948 CE',
    arcId: 'modern-swaraj',
    plateIds: ['dandi-salt-march-1930', 'print-vernacular-broadsheet'],
    sparkHook: 'Compare police intelligence files against village petitions to trace how mass swaraj unfolded.',
    traumaAdvisory: true,
    defaultLessonTitles: [
      'From Champaran & Kheda to Mass Politics',
      'Reading Fortnightly Reports vs. Dandi Dispatches',
      '1942 Quit India & Parallel Prati Sarkars',
      'Chapter Synthesis Lab: Archival Source Corroboration',
    ],
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch02-nationalism-india',
        grade: 10,
        slug: 'nationalism-in-india',
        title: 'Nationalism in India',
        relation: 'Class 10 Board Map & Non-Cooperation foundation',
      },
      {
        chapterId: 'c12-t12-framing-constitution',
        grade: 12,
        slug: 'framing-of-the-constitution',
        title: 'Framing of the Constitution',
        relation: 'Leads into Constituent Assembly debates of 1946–1949',
      },
    ],
  },
  {
    id: 'c12-t12-framing-constitution',
    grade: 12,
    slug: 'framing-of-the-constitution',
    chapterNumber: 'Theme 12',
    title: 'Framing of the Constitution',
    era: '1946–1950 CE',
    arcId: 'modern-swaraj',
    plateIds: ['constitution-calligraphy-1949'],
    sparkHook: 'Enter the Constituent Assembly Chamber (1946–1949) as Ambedkar, Hansa Mehta, Jaipal Singh, and Nehru debate rights and federalism.',
    defaultCrossLinks: [
      {
        chapterId: 'c8-p2-ch02-long-road-independence',
        grade: 8,
        slug: 'indias-long-road-to-independence',
        title: "India's Long Road to Independence",
        relation: 'Connects middle-stage constitutional history with primary Assembly debates',
      },
    ],
  },
] as const;

export const CHAPTER_ARC_MAP: Readonly<Record<string, ArcId>> = Object.fromEntries(
  CANONICAL_UNITS.map((u) => [u.id, u.arcId]),
);

const DEFAULT_ADVISORY: ContentAdvisory = {
  required: true,
  summary:
    'This historical unit examines human suffering, colonial repression, or conflict using primary archives without competitive arcade scoring.',
  reflectionPrompt:
    'What do primary testimonies reveal about resilience, accountability, and human dignity during this period?',
};

export function buildFourLessons(
  spec: CanonicalUnitSpec,
  lessonsFile?: ChapterLessonsFile | null,
): PathNode[] {
  if (lessonsFile && lessonsFile.lessons.length > 0) {
    return lessonsFile.lessons.map((lesson, idx) => ({
      index: lesson.lessonIndex ?? idx,
      kind: lesson.kind,
      lessonKind: lesson.kind,
      title: lesson.title,
      subtitle: lesson.subtitle,
      durationMin: lesson.durationMin,
      pedagogicalGoal:
        lesson.kind === 'synthesis'
          ? 'Chapter Synthesis & Board Readiness'
          : 'Concept Reading & Guided Retrieval',
      challengeCount: Math.max(1, lesson.retentionCards.length),
    }));
  }

  const defaultTitles: readonly [string, string, string, string] = spec.defaultLessonTitles ?? [
    `${spec.title}: Context & Inquiry`,
    'Primary Sources & Material Evidence',
    'Historical Turning Points & Debates',
    `Chapter Synthesis Lab: ${spec.title}`,
  ];

  return [0, 1, 2, 3].map((idx) => {
    const isSynthesis = idx === 3;
    return {
      index: idx,
      kind: isSynthesis ? 'synthesis' : 'concept',
      lessonKind: isSynthesis ? 'synthesis' : 'concept',
      title: defaultTitles[idx],
      subtitle: isSynthesis
        ? 'Primary chronicle dilemma, map synthesis & exam bridge'
        : 'Plain-English story beats, interactive visual & quick retention',
      durationMin: isSynthesis ? 6 : 5,
      pedagogicalGoal: isSynthesis
        ? 'Chapter Synthesis & Exam Precision'
        : 'Concept Understanding & Retention',
      challengeCount: isSynthesis ? 3 : 2,
    };
  });
}

export function buildPathUnits(options?: {
  syllabusChapters?: SyllabusChapter[];
  chaptersIndex?: PlayableUnitSummary[];
  overridesByChapterId?: Record<string, UnitOverrides>;
  advisoriesByChapterId?: Record<string, ContentAdvisory>;
  lessonsByChapterId?: Record<string, ChapterLessonsFile>;
}): PathUnit[] {
  const syllabusMap = new Map<string, SyllabusChapter>();
  for (const ch of options?.syllabusChapters ?? []) {
    syllabusMap.set(ch.id, ch);
  }

  const indexMap = new Map<string, PlayableUnitSummary>();
  for (const idxItem of options?.chaptersIndex ?? []) {
    if (idxItem.id) indexMap.set(idxItem.id, idxItem);
  }

  return CANONICAL_UNITS.map((spec) => {
    const syl = syllabusMap.get(spec.id);
    const idxEntry = indexMap.get(spec.id);
    const ov = options?.overridesByChapterId?.[spec.id];
    const lf = options?.lessonsByChapterId?.[spec.id];

    const crossLinks: CrossLink[] = lf?.crossChapterLinks?.length
      ? lf.crossChapterLinks
      : ov?.crossLinks?.length
        ? ov.crossLinks
        : idxEntry?.crossLinks?.length
          ? idxEntry.crossLinks
          : spec.defaultCrossLinks
            ? [...spec.defaultCrossLinks]
            : [];

    const editionStatus: EditionStatus =
      syl?.edition_status ?? idxEntry?.edition_status ?? spec.edition_status ?? 'active';
    const statusNote = syl?.statusNote ?? idxEntry?.statusNote ?? spec.statusNote;
    const contentAdvisoryRequired = Boolean(
      options?.advisoriesByChapterId?.[spec.id]?.required ||
        idxEntry?.contentAdvisoryRequired ||
        spec.traumaAdvisory,
    );
    const contentAdvisory =
      options?.advisoriesByChapterId?.[spec.id] ??
      (contentAdvisoryRequired ? DEFAULT_ADVISORY : undefined);

    const plateIds =
      idxEntry?.plateIds && idxEntry.plateIds.length > 0
        ? [...idxEntry.plateIds]
        : [...spec.plateIds];

    return {
      id: spec.id,
      grade: syl?.grade ?? idxEntry?.grade ?? spec.grade,
      slug: syl?.slug ?? idxEntry?.slug ?? spec.slug,
      chapterNumber: syl?.chapterNumber ?? idxEntry?.chapterNumber ?? spec.chapterNumber,
      title: syl?.title ?? idxEntry?.title ?? spec.title,
      subtitle: idxEntry?.subtitle || undefined,
      era: ov?.eraTag ?? idxEntry?.era ?? spec.era,
      region: idxEntry?.region || undefined,
      arcId: spec.arcId,
      arcTitle: ARC_META[spec.arcId].title,
      edition_status: editionStatus,
      statusNote,
      contentAdvisoryRequired,
      plateIds,
      crossLinks,
      nodes: buildFourLessons(spec, lf),
      sparkHook: ov?.sparkHook || idxEntry?.sparkHook || spec.sparkHook,
      contentAdvisory,
    };
  });
}

export function buildPathArcs(options?: {
  syllabusChapters?: SyllabusChapter[];
  chaptersIndex?: PlayableUnitSummary[];
  overridesByChapterId?: Record<string, UnitOverrides>;
  advisoriesByChapterId?: Record<string, ContentAdvisory>;
  lessonsByChapterId?: Record<string, ChapterLessonsFile>;
}): PathArc[] {
  const units = buildPathUnits(options);
  const arcOrder: ArcId[] = ['ancient-roots', 'medieval-resilience', 'modern-swaraj'];

  return arcOrder.map((arcId) => ({
    id: arcId,
    title: ARC_META[arcId].title,
    subtitle: ARC_META[arcId].subtitle,
    eraSpan: ARC_META[arcId].eraSpan,
    units: units.filter((u) => u.arcId === arcId),
  }));
}

export interface NodeVisualState {
  index: number;
  status: 'completed' | 'current' | 'available';
  bestAccuracy: number;
  xpEarned: number;
}

/**
 * Computes soft progression states for a unit's lessons.
 * ZERO hard locks: every lesson is always accessible ('available' or 'current' or 'completed').
 */
export function computeUnitNodeStates(
  unit: PathUnit,
  chapterNodeProgress: NodeProgress[],
  _mode?: LearningMode,
): NodeVisualState[] {
  const byIndex = new Map<number, NodeProgress>();
  for (const np of chapterNodeProgress) {
    byIndex.set(np.nodeIndex, np);
  }

  let firstIncompleteFound = false;
  return unit.nodes.map((node) => {
    const rec = byIndex.get(node.index);
    const completed = Boolean(rec?.completed);

    let status: NodeVisualState['status'];
    if (completed) {
      status = 'completed';
    } else if (!firstIncompleteFound) {
      status = 'current';
      firstIncompleteFound = true;
    } else {
      status = 'available';
    }

    return {
      index: node.index,
      status,
      bestAccuracy: rec?.bestAccuracy ?? 0,
      xpEarned: rec?.xpEarned ?? 0,
    };
  });
}

export type CompletedLessonMap =
  | Map<string, boolean>
  | Record<string, boolean>
  | NodeProgress[];

export interface RecommendedLesson {
  arcId: ArcId;
  arcTitle: string;
  unit: PathUnit;
  lesson: PathNode;
  lessonIndex: number;
  isReview: boolean;
}

function isLessonCompleted(
  completedLessonMap: CompletedLessonMap,
  chapterId: string,
  lessonIndex: number,
): boolean {
  if (Array.isArray(completedLessonMap)) {
    return completedLessonMap.some(
      (np) => np.chapterId === chapterId && np.nodeIndex === lessonIndex && np.completed,
    );
  }
  const keyDouble = `${chapterId}::${lessonIndex}`;
  const keySingle = `${chapterId}:${lessonIndex}`;
  if (completedLessonMap instanceof Map) {
    return Boolean(completedLessonMap.get(keyDouble) || completedLessonMap.get(keySingle));
  }
  return Boolean(completedLessonMap[keyDouble] || completedLessonMap[keySingle]);
}

/**
 * Finds the next recommended lesson across all 3 Arcs without enforcing hard locks.
 * Falls back to the first lesson in review mode if every lesson is completed.
 */
export function getRecommendedNextLesson(
  arcs: PathArc[],
  completedLessonMap: CompletedLessonMap,
): RecommendedLesson | null {
  for (const arc of arcs) {
    for (const unit of arc.units) {
      for (const lesson of unit.nodes) {
        if (!isLessonCompleted(completedLessonMap, unit.id, lesson.index)) {
          return {
            arcId: arc.id,
            arcTitle: arc.title,
            unit,
            lesson,
            lessonIndex: lesson.index,
            isReview: false,
          };
        }
      }
    }
  }

  const firstArc = arcs[0];
  const firstUnit = firstArc?.units[0];
  const firstLesson = firstUnit?.nodes[0];
  if (!firstArc || !firstUnit || !firstLesson) return null;

  return {
    arcId: firstArc.id,
    arcTitle: firstArc.title,
    unit: firstUnit,
    lesson: firstLesson,
    lessonIndex: firstLesson.index,
    isReview: true,
  };
}
