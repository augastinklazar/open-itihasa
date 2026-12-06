import { assetUrl } from './contentLoader';
import type { GradeLevel, SyllabusManifest } from './types';

export const PACK_CACHE_NAME = 'open-itihasa-grade-packs-v1';

export function isCacheApiAvailable(): boolean {
  return typeof caches !== 'undefined';
}

export function buildGradePackUrls(grade: GradeLevel, manifest: SyllabusManifest): string[] {
  const urls = new Set<string>([
    assetUrl('content/syllabi/ncert-2026-27.json'),
    assetUrl('content/daily/manifest.json'),
    assetUrl('media/manifest.json'),
    assetUrl('maps/india-soi-verified.topo.json'),
    assetUrl('maps/india-physical-relief.topo.json'),
    assetUrl('maps/world-trade-routes.topo.json'),
  ]);

  const playable = manifest.chapters.filter((ch) => ch.grade === grade && ch.playable && ch.slug);
  for (const ch of playable) {
    const base = `content/chapters/class-${grade}/${ch.slug}`;
    urls.add(assetUrl(`${base}/meta.yaml`));
    urls.add(assetUrl(`${base}/sources.json`));
    urls.add(assetUrl(`${base}/map_points.json`));
    urls.add(assetUrl(`${base}/timeline.json`));
    urls.add(assetUrl(`${base}/retrieval_cards.json`));
    urls.add(assetUrl(`${base}/story.ink.json`));
    urls.add(assetUrl(`${base}/teacher_guide.md`));
  }

  return [...urls];
}

export async function prefetchUrls(
  urls: string[],
  cacheName: string = PACK_CACHE_NAME,
  onProgress?: (completed: number, total: number) => void,
): Promise<{ cached: number; failed: number }> {
  if (!isCacheApiAvailable()) {
    return { cached: 0, failed: urls.length };
  }

  const cache = await caches.open(cacheName);
  let cached = 0;
  let failed = 0;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      const response = await fetch(url);
      if (response.ok) {
        await cache.put(url, response.clone());
        cached++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
    onProgress?.(i + 1, urls.length);
  }

  return { cached, failed };
}

export async function prefetchGradePack(
  grade: GradeLevel,
  manifest: SyllabusManifest,
  onProgress?: (completed: number, total: number) => void,
): Promise<{ cached: number; failed: number }> {
  const urls = buildGradePackUrls(grade, manifest);
  return prefetchUrls(urls, PACK_CACHE_NAME, onProgress);
}

export async function getCachedGradeStatus(
  grade: GradeLevel,
  manifest: SyllabusManifest,
): Promise<{ cached: number; total: number }> {
  const urls = buildGradePackUrls(grade, manifest);
  if (!isCacheApiAvailable()) {
    return { cached: 0, total: urls.length };
  }
  const cache = await caches.open(PACK_CACHE_NAME);
  let cached = 0;
  for (const url of urls) {
    const match = await cache.match(url);
    if (match) cached++;
  }
  return { cached, total: urls.length };
}

export async function clearOfflinePackCache(): Promise<void> {
  if (!isCacheApiAvailable()) return;
  await caches.delete(PACK_CACHE_NAME);
}
