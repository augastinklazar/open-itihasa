import type { GradeLevel, RouteMatch } from '../core/curriculum/schemas';

type Subscriber = (route: RouteMatch) => void;

const VALID_GRADES = new Set<number>([6, 7, 8, 9, 10, 11, 12]);

function parseGrade(raw: string): GradeLevel | null {
  const normalized = raw.replace(/^class-/, '');
  const num = Number.parseInt(normalized, 10);
  if (VALID_GRADES.has(num)) {
    return num as GradeLevel;
  }
  return null;
}

function parseLessonIndex(raw: string | undefined): number {
  if (!raw) return 0;
  const num = Number.parseInt(raw, 10);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(9, num));
}

export function parseHash(rawHash: string): RouteMatch {
  const cleaned = rawHash.replace(/^#/, '').replace(/\/+$/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 0) {
    return { name: 'home' };
  }

  const [head, second, third, fourth] = parts;

  if (head === 'board-map') {
    return { name: 'board-map' };
  }
  if (head === 'daily') {
    return { name: 'daily' };
  }
  if (head === 'museum') {
    return { name: 'museum' };
  }
  if (head === 'journal') {
    return { name: 'journal' };
  }

  if (head === 'lesson' && second && third) {
    const grade = parseGrade(second);
    if (grade) {
      return {
        name: 'lesson',
        grade,
        slug: decodeURIComponent(third),
        lessonIndex: parseLessonIndex(fourth),
      };
    }
  }

  if (head === 'chapter' && second && third) {
    const grade = parseGrade(second);
    if (grade) {
      return {
        name: 'lesson',
        grade,
        slug: decodeURIComponent(third),
        lessonIndex: 0,
      };
    }
  }

  if (head === 'teacher' && second && third) {
    const grade = parseGrade(second);
    if (grade) {
      return { name: 'teacher', grade, slug: decodeURIComponent(third) };
    }
  }

  return { name: 'home' };
}

let currentRoute: RouteMatch =
  typeof window !== 'undefined' ? parseHash(window.location.hash) : { name: 'home' };

const subscribers = new Set<Subscriber>();

function notifyAll() {
  for (const fn of subscribers) {
    fn(currentRoute);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    currentRoute = parseHash(window.location.hash);
    notifyAll();
  });
}

export function getCurrentRoute(): RouteMatch {
  return currentRoute;
}

export function routeHref(target: RouteMatch): string {
  switch (target.name) {
    case 'home':
      return '#/';
    case 'lesson':
      return `#/lesson/${target.grade}/${encodeURIComponent(target.slug)}/${target.lessonIndex}`;
    case 'board-map':
      return '#/board-map';
    case 'daily':
      return '#/daily';
    case 'museum':
      return '#/museum';
    case 'journal':
      return '#/journal';
    case 'chapter':
      return `#/chapter/${target.grade}/${encodeURIComponent(target.slug)}`;
    case 'teacher':
      return `#/teacher/${target.grade}/${encodeURIComponent(target.slug)}`;
  }
}

export function navigate(target: string | RouteMatch): void {
  const hash =
    typeof target === 'string'
      ? target.startsWith('#')
        ? target
        : `#${target}`
      : routeHref(target);
  if (typeof window !== 'undefined') {
    if (window.location.hash === hash) {
      currentRoute = parseHash(hash);
      notifyAll();
    } else {
      window.location.hash = hash;
    }
  } else {
    currentRoute = parseHash(hash);
    notifyAll();
  }
}

/**
 * Svelte store-compatible reactive route handle (`$route` in `.svelte` components).
 */
export const route = {
  subscribe(fn: Subscriber): () => void {
    subscribers.add(fn);
    fn(currentRoute);
    return () => {
      subscribers.delete(fn);
    };
  },
};
