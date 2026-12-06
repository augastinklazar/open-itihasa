<script lang="ts">
  import MapStrategist from '../engines/MapStrategist.svelte';
  import { createEmptyBigSix, computeCompositeScore, computeMasteryRank, recordEvidence } from '../lib/assessment';
  import { playChime } from '../lib/audio';
  import { loadChapterMapPoints, loadChapterMeta, plateImageUrl } from '../lib/contentLoader';
  import {
    addJournalEntry,
    getChapterProgress,
    listMuseumUnlocks,
    unlockMuseumPlate,
    upsertChapterProgress,
  } from '../lib/db';
  import { routeHref } from '../lib/router';
  import { settings } from '../lib/settings.svelte';
  import type { ChapterMeta, MapPointsData } from '../lib/types';

  const CHAPTER_GRADE = 10 as const;
  const CHAPTER_SLUG = 'nationalism-in-india';
  const SPECIMEN_PLATE_ID = 'dandi-salt-march-1930';

  let chapterMeta = $state<ChapterMeta | null>(null);
  let mapData = $state<MapPointsData | null>(null);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  let bestAccuracy = $state(0);
  let specimenUnlocked = $state(false);
  let reflectionText = $state('');
  let reflectionSaved = $state(false);
  let reflectionSaving = $state(false);

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    loading = true;
    loadError = null;

    (async () => {
      try {
        const [meta, points, existingProgress, unlocks] = await Promise.all([
          loadChapterMeta(CHAPTER_GRADE, CHAPTER_SLUG),
          loadChapterMapPoints(CHAPTER_GRADE, CHAPTER_SLUG),
          getChapterProgress(profileId, 'c10-ch02-nationalism-india'),
          listMuseumUnlocks(profileId),
        ]);
        if (cancelled) return;
        chapterMeta = meta;
        mapData = points;
        bestAccuracy = existingProgress?.mapAccuracy ?? 0;
        specimenUnlocked = unlocks.some((u) => u.plateId === SPECIMEN_PLATE_ID);
        loading = false;
      } catch (err) {
        if (cancelled) return;
        loadError =
          err instanceof Error ? err.message : 'Could not load CBSE Class 10 Board Map data.';
        loading = false;
      }
    })();

    return () => {
      cancelled = true;
    };
  });

  async function handleProgress(update: { accuracy: number }) {
    if (!chapterMeta) return;
    const nextAccuracy = Math.max(bestAccuracy, update.accuracy);
    bestAccuracy = nextAccuracy;

    const profileId = settings.activeProfileId;
    const existing = await getChapterProgress(profileId, chapterMeta.id);
    const completedArchetypes = Array.from(
      new Set([...(existing?.completedArchetypes ?? []), ...(update.accuracy >= 60 ? (['board-map'] as const) : [])]),
    );
    const bigSix = recordEvidence(
      existing?.bigSix ?? createEmptyBigSix(),
      'evidence',
      update.accuracy >= 60 ? 15 : 5,
    );

    const draft = {
      profileId,
      chapterId: chapterMeta.id,
      grade: CHAPTER_GRADE,
      slug: CHAPTER_SLUG,
      completedArchetypes,
      inkMeters: existing?.inkMeters,
      inkCompleted: existing?.inkCompleted ?? false,
      sourcesSolved: existing?.sourcesSolved ?? 0,
      sourcesTotal: existing?.sourcesTotal ?? 0,
      mapAccuracy: nextAccuracy,
      timelineAccuracy: existing?.timelineAccuracy ?? 0,
      retrievalAccuracy: existing?.retrievalAccuracy ?? 0,
      bigSix,
    };

    const score = computeCompositeScore(draft);
    const rank = computeMasteryRank(score, completedArchetypes.length);
    await upsertChapterProgress({ ...draft, score, rank });

    if (update.accuracy >= 50 && !specimenUnlocked) {
      await unlockMuseumPlate({
        profileId,
        plateId: SPECIMEN_PLATE_ID,
        chapterId: chapterMeta.id,
        unlockedVia: 'board_map',
      });
      specimenUnlocked = true;
      playChime('rank_up');
    }
  }

  async function saveReflection() {
    const trimmed = reflectionText.trim();
    if (!trimmed || !chapterMeta) return;
    reflectionSaving = true;
    try {
      await addJournalEntry({
        profileId: settings.activeProfileId,
        chapterId: chapterMeta.id,
        entryType: 'reflection',
        title: '1919 Amritsar Documentary Reflection (Board Map Trainer)',
        body: trimmed,
        bigSixTag: 'ethical_dimension',
      });
      reflectionSaved = true;
      reflectionText = '';
      playChime('corroborate');
    } finally {
      reflectionSaving = false;
    }
  }

  function printChecklist() {
    window.print();
  }
</script>

<section class="container-lab board-trainer" aria-labelledby="board-map-heading">
  <header class="hero-card folio-card">
    <div class="hero-top">
      <div>
        <span class="brass-badge">CBSE Class 10 History • 2-Mark Board Map Wedge</span>
        <h1 id="board-map-heading">8-Point CBSE Board Map Trainer</h1>
        <p class="subtitle">
          Nationalism in India (1917–1932) — Survey of India Verified Political Boundary
        </p>
      </div>
      <div class="hero-actions no-print">
        <a
          class="btn-secondary"
          href={routeHref({ name: 'chapter', grade: CHAPTER_GRADE, slug: CHAPTER_SLUG })}
        >
          Open Full Chapter Lab
        </a>
        <a
          class="btn-secondary"
          href={routeHref({ name: 'teacher', grade: CHAPTER_GRADE, slug: CHAPTER_SLUG })}
        >
          40-Min Teacher Kit
        </a>
        <button type="button" class="btn-primary" onclick={printChecklist}>
          Print 8-Point Checklist
        </button>
      </div>
    </div>

    <div class="status-strip">
      <span class="brass-badge">Best Map Accuracy: {bestAccuracy}%</span>
      {#if specimenUnlocked}
        <span class="brass-badge unlocked-pill">
          ✓ Sangrahalaya Specimen Unlocked: Dandi Salt-Pan Dispatch
        </span>
        <a class="link-inline no-print" href={routeHref({ name: 'museum' })}>
          View in Sangrahalaya →
        </a>
      {:else}
        <span class="brass-badge">
          Reach ≥50% pinpoint accuracy to unlock the Dandi Salt-Pan Museum Plate
        </span>
      {/if}
    </div>
  </header>

  {#if loading}
    <div class="folio-card" role="status">Loading CBSE 8-Point Board Map data...</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else if chapterMeta && mapData}
    <MapStrategist
      {chapterMeta}
      {mapData}
      boardMode={true}
      onProgress={handleProgress}
    />

    {#if specimenUnlocked}
      <aside class="folio-card specimen-banner no-print" aria-label="Unlocked Museum Specimen">
        <img
          src={plateImageUrl(SPECIMEN_PLATE_ID)}
          alt="Dandi Salt-Pan Dispatch archival plate"
          class="specimen-thumb"
        />
        <div>
          <span class="brass-badge">Unlocked via Board Map Trainer</span>
          <h3>Dandi Salt-Pan Dispatch &amp; Coastal Satyagraha Route (1930)</h3>
          <p>
            Added to your Sangrahalaya collection. Inspect its accession metadata and write a curation note anytime.
          </p>
        </div>
      </aside>
    {/if}

    <!-- Trauma-Informed Jallianwala Bagh Reflection Note -->
    <section class="advisory-banner" aria-label="Trauma-Informed Documentary Reflection">
      <h2>Trauma-Informed Reflection: 1919 Amritsar &amp; Documentary Ethics</h2>
      <p>
        {chapterMeta.content_advisory?.summary ??
          'Jallianwala Bagh (13 April 1919) is studied through primary documentary testimony, press censorship orders, and civic accountability — never as scoreable conflict gameplay.'}
      </p>
      <p class="prompt-text">
        <strong>Reflection Prompt:</strong>
        {chapterMeta.content_advisory?.reflectionPrompt ??
          'How did eyewitness accounts of 1919 and the non-violent discipline of 1930 reshape ordinary citizens’ ideas of civic rights?'}
      </p>

      <div class="reflection-box no-print">
        <label for="jallianwala-reflection" class="sr-only">
          Write your historical reflection note for your Field Journal
        </label>
        <textarea
          id="jallianwala-reflection"
          rows="3"
          bind:value={reflectionText}
          placeholder="Optional Field Journal note (ungraded): Note one documentary or ethical insight from 1919–1930..."
        ></textarea>
        <div class="reflection-actions">
          <button
            type="button"
            class="btn-secondary"
            disabled={reflectionSaving || reflectionText.trim().length === 0}
            onclick={saveReflection}
          >
            {reflectionSaving ? 'Saving...' : 'Save Reflection to Field Journal'}
          </button>
          {#if reflectionSaved}
            <span class="saved-confirm">✓ Saved to Field Journal</span>
          {/if}
        </div>
      </div>
    </section>

    <!-- Printable 8-Point CBSE Board Map Checklist -->
    <section class="folio-card printable-sheet" aria-label="Official 8-Point CBSE Board Map Checklist">
      <div class="checklist-header">
        <div>
          <h2>Official 8-Point CBSE Class 10 History Board Map Checklist</h2>
          <p class="checklist-note">
            Survey of India verified alignment • Locate and label all 3 INC Sessions &amp; 5 Satyagraha / Historical Centres
          </p>
        </div>
        <button type="button" class="btn-secondary no-print" onclick={printChecklist}>
          Print Checklist
        </button>
      </div>

      <div class="checklist-grid">
        <div>
          <h3>A. Indian National Congress Sessions (3)</h3>
          <ol class="board-list">
            {#each mapData.points.filter((p) => p.category === 'congress_session') as pt (pt.id)}
              <li>
                <strong>{pt.name}</strong>
                <span>{pt.boardPrompt ?? pt.description}</span>
                <small>{pt.lat.toFixed(2)}°N, {pt.lon.toFixed(2)}°E — {pt.description}</small>
              </li>
            {/each}
          </ol>
        </div>
        <div>
          <h3>B. Important Centres of Indian National Movement (5)</h3>
          <ol class="board-list">
            {#each mapData.points.filter((p) => p.category !== 'congress_session') as pt (pt.id)}
              <li>
                <strong>{pt.name}</strong>
                <span>{pt.boardPrompt ?? pt.description}</span>
                <small>{pt.lat.toFixed(2)}°N, {pt.lon.toFixed(2)}°E — {pt.description}</small>
              </li>
            {/each}
          </ol>
        </div>
      </div>
    </section>
  {/if}
</section>

<style>
  .board-trainer {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .hero-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  .subtitle {
    margin: 0.2rem 0 0.75rem;
    color: var(--ink-secondary);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .hero-actions a {
    text-decoration: none;
  }

  .status-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding-top: 0.6rem;
    border-top: 1px solid var(--border-manuscript);
  }

  .unlocked-pill {
    border-color: var(--accent-emerald);
    color: var(--accent-emerald);
  }

  .link-inline {
    font-weight: 600;
    font-size: 0.9rem;
  }

  .specimen-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    border-inline-start-color: var(--accent-emerald);
  }

  .specimen-thumb {
    width: 110px;
    height: 80px;
    object-fit: contain;
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.25rem;
  }

  .prompt-text {
    margin-bottom: 0.75rem;
  }

  .reflection-box {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .reflection-box textarea {
    width: 100%;
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background: var(--bg-card);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 0.95rem;
    resize: vertical;
  }

  .reflection-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .saved-confirm {
    font-weight: 600;
    color: var(--accent-emerald);
  }

  .checklist-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .checklist-note {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.9rem;
  }

  .checklist-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.25rem;
  }

  .board-list {
    margin: 0.4rem 0 0;
    padding-inline-start: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .board-list li {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .board-list small {
    color: var(--ink-muted);
  }
</style>
