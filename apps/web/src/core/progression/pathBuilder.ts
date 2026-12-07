/**
 * Builds the 3 Chronological/Thematic Arcs and 9 Winding Path Units for Open Itihasa 2.0.
 */

import type {
  ArcId,
  ContentAdvisory,
  CrossLink,
  GradeLevel,
  LensMode,
  NodeProgress,
  PathNode,
  PathUnit,
  SyllabusChapter,
  UnitOverrides,
} from '../content/schemas';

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
  arcTitle: string;
  plateIds: string[];
  sparkHook: string;
  defaultCrossLinks: CrossLink[];
}

const ARC_META: Record<ArcId, { title: string; subtitle: string; eraSpan: string }> = {
  'ancient-roots': {
    title: 'Arc I · Ancient Roots & Bronze Cities',
    subtitle: 'Urban water engineering, early scripts, and Bronze Age sea corridors.',
    eraSpan: 'c. 3500 – 1900 BCE',
  },
  'medieval-resilience': {
    title: 'Arc II · Empires, Forts & Resilience',
    subtitle: 'Statecraft, dharma edicts, Sahyadri forts, and regional resistance.',
    eraSpan: 'c. 600 BCE – 1761 CE',
  },
  'modern-swaraj': {
    title: 'Arc III · Print, Mass Protest & Swaraj',
    subtitle: 'Vernacular presses, satyagraha mobilisation, and constitutional freedom.',
    eraSpan: '1800 – 1948 CE',
  },
};

const CANONICAL_UNITS: readonly CanonicalUnitSpec[] = [
  {
    id: 'c6-ch06-beginnings-civilisation',
    grade: 6,
    slug: 'beginnings-of-indian-civilisation',
    chapterNumber: 'Theme B Ch. 6',
    title: 'The Beginnings of Indian Civilisation',
    era: 'c. 2600–1900 BCE',
    arcId: 'ancient-roots',
    arcTitle: ARC_META['ancient-roots'].title,
    plateIds: ['harappan-unicorn-seal', 'lothal-dockyard-plan', 'dholavira-reservoirs'],
    sparkHook: 'Monsoon streams swell around Dholavira. Will your reservoirs hold the dry summer?',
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
    id: 'c11-t01-writing-city-life',
    grade: 11,
    slug: 'writing-and-city-life',
    chapterNumber: 'Theme 1',
    title: 'Writing and City Life',
    era: 'c. 3500–1700 BCE',
    arcId: 'ancient-roots',
    arcTitle: ARC_META['ancient-roots'].title,
    plateIds: ['cuneiform-tablet-uruk'],
    sparkHook: 'Temple grain accounts exceed human memory. Impress the first wedge marks on wet clay.',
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
    id: 'c12-t01-bricks-beads-bones',
    grade: 12,
    slug: 'bricks-beads-and-bones',
    chapterNumber: 'Theme 1',
    title: 'Bricks, Beads and Bones',
    era: 'c. 2600–1900 BCE',
    arcId: 'ancient-roots',
    arcTitle: ARC_META['ancient-roots'].title,
    plateIds: ['harappan-unicorn-seal', 'lothal-dockyard-plan', 'dholavira-reservoirs'],
    sparkHook: 'Identical 1:2:4 bricks span 1,000 km without a palace. How did guilds keep order?',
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
    id: 'c7-p1-ch05-rise-of-empires',
    grade: 7,
    slug: 'rise-of-empires',
    chapterNumber: 'Part 1 Ch. 5',
    title: 'The Rise of Empires',
    era: 'c. 600–185 BCE',
    arcId: 'medieval-resilience',
    arcTitle: ARC_META['medieval-resilience'].title,
    plateIds: ['ashoka-rock-edict'],
    sparkHook: 'Iron ploughs and river highways unite Magadha. How do you govern a subcontinent?',
    defaultCrossLinks: [
      {
        chapterId: 'c8-p1-ch03-rise-of-marathas',
        grade: 8,
        slug: 'rise-of-the-marathas',
        title: 'The Rise of the Marathas',
        relation: 'From Mauryan roads to Sahyadri fort-state logistics',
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
    arcTitle: ARC_META['medieval-resilience'].title,
    plateIds: ['maratha-raigad-bastion'],
    sparkHook: 'Hill forts guard every Deccan pass. Can naval bastions and Ashtapradhan governance hold?',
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
    id: 'c9-p2-ch03-resistance-resilience',
    grade: 9,
    slug: 'resistance-and-resilience',
    chapterNumber: 'Part 2 Ch. 3',
    title: 'Resistance and Resilience (1000–1700 CE)',
    era: '1000–1700 CE',
    arcId: 'medieval-resilience',
    arcTitle: ARC_META['medieval-resilience'].title,
    plateIds: ['vijayanagara-lotus-mahal'],
    sparkHook: 'From Vijayanagara guilds to Lachit Borphukan’s river fleets, communities defended autonomy.',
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
    id: 'c10-ch05-print-culture',
    grade: 10,
    slug: 'print-culture-modern-world',
    chapterNumber: 'Ch. 5',
    title: 'Print Culture and the Modern World',
    era: '868–1920 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
    plateIds: ['print-vernacular-broadsheet'],
    sparkHook: 'Cheap lithographs reach bazaar tea-stalls. When the Vernacular Press Act strikes, how does print survive?',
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
    id: 'c10-ch02-nationalism-india',
    grade: 10,
    slug: 'nationalism-in-india',
    chapterNumber: 'Ch. 2',
    title: 'Nationalism in India',
    era: '1917–1934 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
    plateIds: ['dandi-salt-march-1930', 'print-vernacular-broadsheet'],
    sparkHook: 'Seventy-eight volunteers march 240 miles to lift natural sea salt—challenging empire with a kitchen mineral.',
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
    id: 'c12-t11-mahatma-gandhi',
    grade: 12,
    slug: 'mahatma-gandhi-nationalist-movement',
    chapterNumber: 'Theme 11',
    title: 'Mahatma Gandhi and the Nationalist Movement',
    era: '1915–1948 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
    plateIds: ['dandi-salt-march-1930', 'quit-india-1942-dispatch'],
    sparkHook: 'Compare police intelligence files against village petitions to trace how mass swaraj unfolded.',
    defaultCrossLinks: [
      {
        chapterId: 'c10-ch02-nationalism-india',
        grade: 10,
        slug: 'nationalism-in-india',
        title: 'Nationalism in India',
        relation: 'Class 10 Board Map & Non-Cooperation foundation',
      },
    ],
  },
] as const;

export function buildFiveNodes(): PathNode[] {
  return [
    {
      index: 0,
      kind: 'spark',
      title: '1. The Spark',
      subtitle: 'Step into the human dilemma',
      durationMin: 3,
      pedagogicalGoal: 'Historical Empathy & Hook',
      challengeCount: 6,
    },
    {
      index: 1,
      kind: 'evidence',
      title: '2. The Evidence',
      subtitle: 'X-ray relics & decode bias',
      durationMin: 4,
      pedagogicalGoal: 'Primary Source Corroboration',
      challengeCount: 7,
    },
    {
      index: 2,
      kind: 'space-time',
      title: '3. Space & Time',
      subtitle: 'Map corridors & dig strata',
      durationMin: 4,
      pedagogicalGoal: 'Spatial & Chronological Literacy',
      challengeCount: 6,
    },
    {
      index: 3,
      kind: 'crucible',
      title: '4. The Crucible',
      subtitle: 'Mixed rapid retrieval sprint',
      durationMin: 4,
      pedagogicalGoal: 'Spaced Retrieval & Causation',
      challengeCount: 8,
    },
    {
      index: 4,
      kind: 'boss',
      title: '5. Boss Trial',
      subtitle: 'Chronicle & Board Map capstone',
      durationMin: 5,
      pedagogicalGoal: 'Synthesis & Exam Readiness',
      challengeCount: 7,
    },
  ];
}

export function buildPathUnits(options?: {
  syllabusChapters?: SyllabusChapter[];
  overridesByChapterId?: Record<string, UnitOverrides>;
  advisoriesByChapterId?: Record<string, ContentAdvisory>;
}): PathUnit[] {
  const syllabusMap = new Map<string, SyllabusChapter>();
  for (const ch of options?.syllabusChapters ?? []) {
    syllabusMap.set(ch.id, ch);
  }

  return CANONICAL_UNITS.map((spec) => {
    const syl = syllabusMap.get(spec.id);
    const ov = options?.overridesByChapterId?.[spec.id];
    return {
      id: spec.id,
      grade: syl?.grade ?? spec.grade,
      slug: syl?.slug ?? spec.slug,
      chapterNumber: syl?.chapterNumber ?? spec.chapterNumber,
      title: syl?.title ?? spec.title,
      era: ov?.eraTag ?? spec.era,
      arcId: spec.arcId,
      arcTitle: spec.arcTitle,
      plateIds: [...spec.plateIds],
      crossLinks: ov?.crossLinks?.length ? ov.crossLinks : [...spec.defaultCrossLinks],
      nodes: buildFiveNodes(),
      sparkHook: ov?.sparkHook ?? spec.sparkHook,
      contentAdvisory: options?.advisoriesByChapterId?.[spec.id],
    };
  });
}

export function buildPathArcs(options?: {
  syllabusChapters?: SyllabusChapter[];
  overridesByChapterId?: Record<string, UnitOverrides>;
  advisoriesByChapterId?: Record<string, ContentAdvisory>;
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
  index: 0 | 1 | 2 | 3 | 4;
  status: 'completed' | 'current' | 'available' | 'locked';
  bestAccuracy: number;
  xpEarned: number;
}

export function computeUnitNodeStates(
  unit: PathUnit,
  chapterNodeProgress: NodeProgress[],
  lens: LensMode,
): NodeVisualState[] {
  const byIndex = new Map<number, NodeProgress>();
  for (const np of chapterNodeProgress) {
    byIndex.set(np.nodeIndex, np);
  }

  let firstIncompleteFound = false;
  return unit.nodes.map((node) => {
    const rec = byIndex.get(node.index);
    const completed = Boolean(rec?.completed);
    const prevCompleted = node.index === 0 || Boolean(byIndex.get(node.index - 1)?.completed);

    let status: NodeVisualState['status'];
    if (completed) {
      status = 'completed';
    } else if (!firstIncompleteFound && (prevCompleted || lens === 'exam')) {
      status = 'current';
      firstIncompleteFound = true;
    } else if (lens === 'exam' || prevCompleted) {
      status = 'available';
    } else {
      status = 'locked';
    }

    return {
      index: node.index,
      status,
      bestAccuracy: rec?.bestAccuracy ?? 0,
      xpEarned: rec?.xpEarned ?? 0,
    };
  });
}
