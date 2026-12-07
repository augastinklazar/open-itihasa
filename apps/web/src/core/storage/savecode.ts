import type {
  ChapterProgress,
  MuseumUnlock,
  NodeProgress,
  ProfileStats,
  SRSItem,
  SupportedLang,
} from '../curriculum/schemas';
import {
  db,
  getAllNodeProgress,
  getAllProgress,
  getProfileStats,
  listMuseumUnlocks,
  museumKey,
  nodeProgressKey,
  progressKey,
  srsKey,
} from './db';

interface CompactSavePayloadV2 {
  v: 1 | 2;
  exportedAt: number;
  lang?: SupportedLang;
  progress: Array<Omit<ChapterProgress, 'id' | 'profileId'>>;
  museum: Array<Omit<MuseumUnlock, 'id' | 'profileId'>>;
  srs: Array<Omit<SRSItem, 'id' | 'profileId'>>;
  nodeProgress?: Array<Omit<NodeProgress, 'id' | 'profileId'>>;
  profileStats?: Omit<ProfileStats, 'profileId'>;
}

function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressString(raw: string): Promise<string> {
  const encoded = new TextEncoder().encode(raw);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([encoded]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const buf = await new Response(stream).arrayBuffer();
      return `OIZ1.${bytesToBase64Url(new Uint8Array(buf))}`;
    } catch {
      // Fallback to uncompressed UTF-8 payload.
    }
  }
  return `OIJ1.${bytesToBase64Url(encoded)}`;
}

async function decompressString(code: string): Promise<string> {
  const trimmed = code.trim();
  if (trimmed.startsWith('OIZ1.')) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Compressed save codes require DecompressionStream support in this browser.');
    }
    const bytes = base64UrlToBytes(trimmed.slice(5));
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const buf = await new Response(stream).arrayBuffer();
    return new TextDecoder().decode(buf);
  }
  if (trimmed.startsWith('OIJ1.')) {
    const bytes = base64UrlToBytes(trimmed.slice(5));
    return new TextDecoder().decode(bytes);
  }
  throw new Error('Unrecognized Open Itihasa save code format.');
}

/**
 * Exports zero-PII progress, node progress, stats, museum unlocks, and SRS schedule.
 * Profile names, personal notes, and journal reflections are deliberately excluded.
 */
export async function exportSaveCode(profileId: string): Promise<string> {
  const [progressRows, museumRows, srsRows, nodeRows, stats] = await Promise.all([
    getAllProgress(profileId),
    listMuseumUnlocks(profileId),
    db.srs.where('profileId').equals(profileId).toArray(),
    getAllNodeProgress(profileId),
    getProfileStats(profileId),
  ]);

  const { profileId: _statsPid, ...statsRest } = stats;

  const payload: CompactSavePayloadV2 = {
    v: 2,
    exportedAt: Date.now(),
    progress: progressRows.map(({ id: _id, profileId: _pid, ...rest }) => rest),
    museum: museumRows.map(({ id: _id, profileId: _pid, personalNote: _note, ...rest }) => rest),
    srs: srsRows.map(({ id: _id, profileId: _pid, ...rest }) => rest),
    nodeProgress: nodeRows.map(({ id: _id, profileId: _pid, ...rest }) => rest),
    profileStats: statsRest,
  };

  return compressString(JSON.stringify(payload));
}

export async function importSaveCode(
  code: string,
  targetProfileId: string,
): Promise<{
  importedChapters: number;
  importedMuseum: number;
  importedSrs: number;
  importedNodes: number;
}> {
  const json = await decompressString(code);
  const parsed = JSON.parse(json) as Partial<CompactSavePayloadV2>;

  if ((parsed.v !== 1 && parsed.v !== 2) || !Array.isArray(parsed.progress)) {
    throw new Error('Invalid or unsupported save code version.');
  }

  const progressRecords: ChapterProgress[] = clonePlain(
    parsed.progress.map((item) => ({
      ...item,
      id: progressKey(targetProfileId, item.chapterId),
      profileId: targetProfileId,
    })),
  );

  const museumRecords: MuseumUnlock[] = clonePlain(
    (parsed.museum ?? []).map((item) => ({
      ...item,
      id: museumKey(targetProfileId, item.plateId),
      profileId: targetProfileId,
    })),
  );

  const srsRecords: SRSItem[] = clonePlain(
    (parsed.srs ?? []).map((item) => ({
      ...item,
      id: srsKey(targetProfileId, item.cardId),
      profileId: targetProfileId,
    })),
  );

  const nodeRecords: NodeProgress[] = clonePlain(
    (parsed.nodeProgress ?? []).map((item) => ({
      ...item,
      id: nodeProgressKey(targetProfileId, item.chapterId, item.nodeIndex),
      profileId: targetProfileId,
    })),
  );

  const statsRecord: ProfileStats | null = parsed.profileStats
    ? clonePlain({
        ...parsed.profileStats,
        profileId: targetProfileId,
      })
    : null;

  await db.transaction(
    'rw',
    [db.progress, db.museum, db.srs, db.nodeProgress, db.profileStats],
    async () => {
      if (progressRecords.length > 0) await db.progress.bulkPut(progressRecords);
      if (museumRecords.length > 0) await db.museum.bulkPut(museumRecords);
      if (srsRecords.length > 0) await db.srs.bulkPut(srsRecords);
      if (nodeRecords.length > 0) await db.nodeProgress.bulkPut(nodeRecords);
      if (statsRecord) await db.profileStats.put(statsRecord);
    },
  );

  return {
    importedChapters: progressRecords.length,
    importedMuseum: museumRecords.length,
    importedSrs: srsRecords.length,
    importedNodes: nodeRecords.length,
  };
}

/**
 * Lazily imports `qrcode` only when user opens QR export.
 */
export async function generateSaveQrDataUrl(saveCode: string): Promise<string> {
  const QRCode = await import('qrcode');
  return QRCode.toDataURL(saveCode, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 280,
    color: {
      dark: '#1B365D',
      light: '#FBF7EE',
    },
  });
}
