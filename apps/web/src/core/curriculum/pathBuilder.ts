/**
 * Builds the 3 Chronological Era Arcs and 9 Living Textbook Units for Open Itihasa 3.0.
 * Each unit carries 4 lessons (3 Concept Lessons + 1 Chapter Synthesis Lab) with soft progression
 * (zero hard locks) and explicit Cross-Chapter Mental Map links.
 */

import type {
  ArcId,
  ChapterLessonsFile,
  ContentAdvisory,
  CrossLink,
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
  arcTitle: string;
  plateIds: string[];
  sparkHook: string;
  defaultLessonTitles: [string, string, string, string];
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
    id: 'c11-t01-writing-city-life',
    grade: 11,
    slug: 'writing-and-city-life',
    chapterNumber: 'Theme 1',
    title: 'Writing and City Life',
    era: 'c. 3500–1700 BCE',
    arcId: 'ancient-roots',
    arcTitle: ARC_META['ancient-roots'].title,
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
    id: 'c12-t01-bricks-beads-bones',
    grade: 12,
    slug: 'bricks-beads-and-bones',
    chapterNumber: 'Theme 1',
    title: 'Bricks, Beads and Bones',
    era: 'c. 2600–1900 BCE',
    arcId: 'ancient-roots',
    arcTitle: ARC_META['ancient-roots'].title,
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
    id: 'c7-p1-ch05-rise-of-empires',
    grade: 7,
    slug: 'rise-of-empires',
    chapterNumber: 'Part 1 Ch. 5',
    title: 'The Rise of Empires',
    era: 'c. 600–185 BCE',
    arcId: 'medieval-resilience',
    arcTitle: ARC_META['medieval-resilience'].title,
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
    id: 'c9-p2-ch03-resistance-resilience',
    grade: 9,
    slug: 'resistance-and-resilience',
    chapterNumber: 'Part 2 Ch. 3',
    title: 'Resistance and Resilience (1000–1700 CE)',
    era: '1000–1700 CE',
    arcId: 'medieval-resilience',
    arcTitle: ARC_META['medieval-resilience'].title,
    plateIds: ['vijayanagara-lotus-mahal', 'chola-nataraja-bronze'],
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
    id: 'c10-ch05-print-culture',
    grade: 10,
    slug: 'print-culture-modern-world',
    chapterNumber: 'Ch. 5',
    title: 'Print Culture and the Modern World',
    era: '868–1920 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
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
    id: 'c10-ch02-nationalism-india',
    grade: 10,
    slug: 'nationalism-in-india',
    chapterNumber: 'Ch. 2',
    title: 'Nationalism in India',
    era: '1917–1934 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
    plateIds: ['dandi-salt-march-1930', 'print-vernacular-broadsheet'],
    sparkHook: 'Seventy-eight volunteers walk 240 miles to lift sea salt—challenging empire with a kitchen mineral.',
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
    id: 'c12-t11-mahatma-gandhi',
    grade: 12,
    slug: 'mahatma-gandhi-nationalist-movement',
    chapterNumber: 'Theme 11',
    title: 'Mahatma Gandhi and the Nationalist Movement',
    era: '1915–1948 CE',
    arcId: 'modern-swaraj',
    arcTitle: ARC_META['modern-swaraj'].title,
    plateIds: ['dandi-salt-march-1930', 'print-vernacular-broadsheet'],
    sparkHook: 'Compare police intelligence files against village petitions to trace how mass swaraj unfolded.',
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
    ],
  },
] as const;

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

  return [0, 1, 2, 3].map((idx) => {
    const isSynthesis = idx === 3;
    return {
      index: idx,
      kind: isSynthesis ? 'synthesis' : 'concept',
      lessonKind: isSynthesis ? 'synthesis' : 'concept',
      title: spec.defaultLessonTitles[idx],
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
  overridesByChapterId?: Record<string, UnitOverrides>;
  advisoriesByChapterId?: Record<string, ContentAdvisory>;
  lessonsByChapterId?: Record<string, ChapterLessonsFile>;
}): PathUnit[] {
  const syllabusMap = new Map<string, SyllabusChapter>();
  for (const ch of options?.syllabusChapters ?? []) {
    syllabusMap.set(ch.id, ch);
  }

  return CANONICAL_UNITS.map((spec) => {
    const syl = syllabusMap.get(spec.id);
    const ov = options?.overridesByChapterId?.[spec.id];
    const lf = options?.lessonsByChapterId?.[spec.id];
    const crossLinks = lf?.crossChapterLinks?.length
      ? lf.crossChapterLinks
      : ov?.crossLinks?.length
        ? ov.crossLinks
        : [...spec.defaultCrossLinks];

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
      crossLinks,
      nodes: buildFourLessons(spec, lf),
      sparkHook: ov?.sparkHook ?? spec.sparkHook,
      contentAdvisory: options?.advisoriesByChapterId?.[spec.id],
    };
  });
}

export function buildPathArcs(options?: {
  syllabusChapters?: SyllabusChapter[];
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
