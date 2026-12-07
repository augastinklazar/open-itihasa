import Dexie, { type Table } from 'dexie';
import type {
  ChapterProgress,
  JournalEntry,
  MuseumUnlock,
  NodeProgress,
  Profile,
  ProfileStats,
  SRSItem,
  SupportedLang,
} from '../curriculum/schemas';
import { isoDateFor, updateDailyStreak } from '../progression/mastery';

function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class OpenItihasaDB extends Dexie {
  profiles!: Table<Profile, string>;
  progress!: Table<ChapterProgress, string>;
  journal!: Table<JournalEntry, number>;
  museum!: Table<MuseumUnlock, string>;
  srs!: Table<SRSItem, string>;
  nodeProgress!: Table<NodeProgress, string>;
  profileStats!: Table<ProfileStats, string>;

  constructor() {
    super('open-itihasa-db');
    this.version(1).stores({
      profiles: 'id, name, lastActiveAt',
      progress: 'id, profileId, chapterId, [profileId+chapterId], grade, rank, updatedAt',
      journal: '++id, profileId, chapterId, [profileId+chapterId], entryType, createdAt',
      museum: 'id, profileId, plateId, [profileId+plateId], unlockedAt',
      srs: 'id, profileId, cardId, chapterId, [profileId+cardId], dueAt',
    });

    this.version(2).stores({
      profiles: 'id, name, lastActiveAt',
      progress: 'id, profileId, chapterId, [profileId+chapterId], grade, rank, updatedAt',
      journal: '++id, profileId, chapterId, [profileId+chapterId], entryType, createdAt',
      museum: 'id, profileId, plateId, [profileId+plateId], unlockedAt',
      srs: 'id, profileId, cardId, chapterId, [profileId+cardId], dueAt',
      nodeProgress: 'id, profileId, chapterId, [profileId+chapterId], nodeIndex, completed, updatedAt',
      profileStats: 'profileId, xp, streakDays, lastPlayedDate',
    });
  }
}

export const db = new OpenItihasaDB();

export const DEFAULT_PROFILE_ID = 'learner-1';

const AVATAR_PALETTE = [
  '#1B365D',
  '#B84A27',
  '#9E7B2F',
  '#2E5A44',
  '#5B3A6B',
  '#7A3E26',
];

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
      return false;
    }
    const already = await navigator.storage.persisted();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function ensureDefaultProfile(): Promise<Profile> {
  const existing = await db.profiles.toArray();
  if (existing.length > 0) {
    existing.sort((a, b) => b.lastActiveAt - a.lastActiveAt);
    return existing[0];
  }
  const now = Date.now();
  const profile: Profile = {
    id: DEFAULT_PROFILE_ID,
    name: 'Learner 1',
    avatarColor: AVATAR_PALETTE[0],
    createdAt: now,
    lastActiveAt: now,
    preferredLanguage: 'en',
  };
  await db.profiles.put(clonePlain(profile));
  return profile;
}

export async function listProfiles(): Promise<Profile[]> {
  return db.profiles.orderBy('lastActiveAt').reverse().toArray();
}

export async function createProfile(
  name: string,
  preferredLanguage: SupportedLang = 'en',
): Promise<Profile> {
  const cleanName = name.trim().slice(0, 40) || 'Learner';
  const count = await db.profiles.count();
  const now = Date.now();
  const profile: Profile = {
    id: `learner-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    avatarColor: AVATAR_PALETTE[count % AVATAR_PALETTE.length],
    createdAt: now,
    lastActiveAt: now,
    preferredLanguage,
  };
  await db.profiles.put(clonePlain(profile));
  return profile;
}

export async function touchProfile(profileId: string): Promise<void> {
  await db.profiles.update(profileId, { lastActiveAt: Date.now() });
}

export async function deleteProfile(profileId: string): Promise<void> {
  await db.transaction(
    'rw',
    [db.profiles, db.progress, db.journal, db.museum, db.srs, db.nodeProgress, db.profileStats],
    async () => {
      await db.profiles.delete(profileId);
      await db.progress.where('profileId').equals(profileId).delete();
      await db.journal.where('profileId').equals(profileId).delete();
      await db.museum.where('profileId').equals(profileId).delete();
      await db.srs.where('profileId').equals(profileId).delete();
      await db.nodeProgress.where('profileId').equals(profileId).delete();
      await db.profileStats.delete(profileId);
    },
  );
}

export function progressKey(profileId: string, chapterId: string): string {
  return `${profileId}::${chapterId}`;
}

export function museumKey(profileId: string, plateId: string): string {
  return `${profileId}::${plateId}`;
}

export function srsKey(profileId: string, cardId: string): string {
  return `${profileId}::${cardId}`;
}

export function nodeProgressKey(profileId: string, chapterId: string, nodeIndex: number): string {
  return `${profileId}::${chapterId}::${nodeIndex}`;
}

export async function getChapterProgress(
  profileId: string,
  chapterId: string,
): Promise<ChapterProgress | undefined> {
  return db.progress.get(progressKey(profileId, chapterId));
}

export async function getAllProgress(profileId: string): Promise<ChapterProgress[]> {
  return db.progress.where('profileId').equals(profileId).toArray();
}

export async function upsertChapterProgress(
  entry: Omit<ChapterProgress, 'id' | 'updatedAt'> & { updatedAt?: number },
): Promise<ChapterProgress> {
  const record: ChapterProgress = clonePlain({
    ...entry,
    id: progressKey(entry.profileId, entry.chapterId),
    updatedAt: entry.updatedAt ?? Date.now(),
  });
  await db.progress.put(record);
  return record;
}

export async function getChapterNodeProgress(
  profileId: string,
  chapterId: string,
): Promise<NodeProgress[]> {
  return db.nodeProgress
    .where('[profileId+chapterId]')
    .equals([profileId, chapterId])
    .sortBy('nodeIndex');
}

export async function getAllNodeProgress(profileId: string): Promise<NodeProgress[]> {
  return db.nodeProgress.where('profileId').equals(profileId).toArray();
}

export async function upsertNodeProgress(
  entry: Omit<NodeProgress, 'id' | 'updatedAt'> & { updatedAt?: number },
): Promise<NodeProgress> {
  const id = nodeProgressKey(entry.profileId, entry.chapterId, entry.nodeIndex);
  const existing = await db.nodeProgress.get(id);
  const record: NodeProgress = clonePlain({
    ...entry,
    id,
    completed: Boolean(existing?.completed || entry.completed),
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, entry.bestAccuracy),
    xpEarned: Math.max(existing?.xpEarned ?? 0, entry.xpEarned),
    updatedAt: entry.updatedAt ?? Date.now(),
  });
  await db.nodeProgress.put(record);
  return record;
}

export function createDefaultProfileStats(profileId: string): ProfileStats {
  return {
    profileId,
    xp: 0,
    streakDays: 0,
    lastPlayedDate: '',
    shieldsUsed: 0,
    lessonsCompleted: 0,
  };
}

export async function getProfileStats(profileId: string): Promise<ProfileStats> {
  const existing = await db.profileStats.get(profileId);
  if (existing) return existing;
  const fresh = createDefaultProfileStats(profileId);
  await db.profileStats.put(clonePlain(fresh));
  return fresh;
}

export async function upsertProfileStats(stats: ProfileStats): Promise<ProfileStats> {
  const clean = clonePlain(stats);
  await db.profileStats.put(clean);
  return clean;
}

export async function awardLessonCompletion(params: {
  profileId: string;
  xpEarned: number;
  shieldsUsed?: number;
  now?: number;
}): Promise<ProfileStats> {
  const now = params.now ?? Date.now();
  const current = await getProfileStats(params.profileId);
  const streaked = updateDailyStreak(current, now);
  const next: ProfileStats = {
    ...streaked,
    xp: streaked.xp + Math.max(0, Math.round(params.xpEarned)),
    shieldsUsed: streaked.shieldsUsed + (params.shieldsUsed ?? 0),
    lessonsCompleted: streaked.lessonsCompleted + 1,
    lastPlayedDate: streaked.lastPlayedDate || isoDateFor(now),
  };
  return upsertProfileStats(next);
}

export async function addJournalEntry(
  entry: Omit<JournalEntry, 'id' | 'createdAt'> & { createdAt?: number },
): Promise<number> {
  return db.journal.add(
    clonePlain({
      ...entry,
      createdAt: entry.createdAt ?? Date.now(),
    }),
  );
}

export async function listJournalEntries(
  profileId: string,
  chapterId?: string,
): Promise<JournalEntry[]> {
  if (chapterId) {
    return db.journal
      .where('[profileId+chapterId]')
      .equals([profileId, chapterId])
      .reverse()
      .sortBy('createdAt');
  }
  return db.journal.where('profileId').equals(profileId).reverse().sortBy('createdAt');
}

export async function deleteJournalEntry(id: number): Promise<void> {
  await db.journal.delete(id);
}

export async function unlockMuseumPlate(
  unlock: Omit<MuseumUnlock, 'id' | 'unlockedAt'> & { unlockedAt?: number },
): Promise<MuseumUnlock> {
  const id = museumKey(unlock.profileId, unlock.plateId);
  const existing = await db.museum.get(id);
  if (existing) return existing;
  const record: MuseumUnlock = clonePlain({
    ...unlock,
    id,
    unlockedAt: unlock.unlockedAt ?? Date.now(),
  });
  await db.museum.put(record);
  return record;
}

export async function polishMuseumRelic(
  profileId: string,
  plateId: string,
  now: number = Date.now(),
): Promise<void> {
  await db.museum.update(museumKey(profileId, plateId), { unlockedAt: now });
}

export async function listMuseumUnlocks(profileId: string): Promise<MuseumUnlock[]> {
  return db.museum.where('profileId').equals(profileId).reverse().sortBy('unlockedAt');
}

export async function updateMuseumNote(
  profileId: string,
  plateId: string,
  personalNote: string,
): Promise<void> {
  await db.museum.update(museumKey(profileId, plateId), { personalNote });
}

export async function upsertSRSItem(item: Omit<SRSItem, 'id'>): Promise<SRSItem> {
  const record: SRSItem = clonePlain({
    ...item,
    id: srsKey(item.profileId, item.cardId),
  });
  await db.srs.put(record);
  return record;
}

export async function getDueSRSItems(
  profileId: string,
  now: number = Date.now(),
): Promise<SRSItem[]> {
  const all = await db.srs.where('profileId').equals(profileId).toArray();
  return all.filter((item) => item.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt);
}

export async function getChapterSRSItems(
  profileId: string,
  chapterId: string,
): Promise<SRSItem[]> {
  const all = await db.srs.where('profileId').equals(profileId).toArray();
  return all.filter((item) => item.chapterId === chapterId);
}
