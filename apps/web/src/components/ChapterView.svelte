<script lang="ts">
  import {
    BIG_SIX_TAGS,
    computeCompositeScore,
    computeMasteryRank,
    createEmptyBigSix,
    recordEvidence,
  } from '../lib/assessment';
  import { playChime, speakText, stopSpeech } from '../lib/audio';
  import {
    loadFullChapterCartridge,
    loadMediaManifest,
    plateImageUrl,
  } from '../lib/contentLoader';
  import {
    addJournalEntry,
    getChapterProgress,
    listMuseumUnlocks,
    unlockMuseumPlate,
    upsertChapterProgress,
  } from '../lib/db';
  import { i18n, t } from '../lib/i18n';
  import { routeHref } from '../lib/router';
  import { settings } from '../lib/settings.svelte';
  import type {
    ArchetypeId,
    BigSixScores,
    BigSixTag,
    ChapterMeta,
    ChapterProgress,
    GradeLevel,
    MapPointsData,
    MediaPlate,
    RetrievalCardsData,
    SourcesData,
    TimelineData,
  } from '../lib/types';

  interface Props {
    grade: GradeLevel;
    slug: string;
  }

  type GameplayTab = 'source-detective' | 'chronicle' | 'map' | 'timeline' | 'teacher';

  let { grade, slug }: Props = $props();

  interface LoadedCartridge {
    meta: ChapterMeta;
    sources: SourcesData;
    mapPoints: MapPointsData;
    timeline: TimelineData;
    retrievalCards: RetrievalCardsData;
    inkStory: Record<string, unknown>;
    teacherGuide: string;
  }

  let cartridge = $state<LoadedCartridge | null>(null);
  let mediaPlates = $state<MediaPlate[]>([]);
  let progress = $state<ChapterProgress | null>(null);
  let unlockedPlateIds = $state<Set<string>>(new Set());
  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let activeTab = $state<GameplayTab>('source-detective');

  let reflectionDraft = $state('');
  let reflectionSaved = $state(false);

  const availableTabs = $derived.by(() => {
    const meta = cartridge?.meta;
    if (!meta) return [] as Array<{ id: GameplayTab; label: string }>;
    const arch = new Set(meta.archetypes);
    const tabs: Array<{ id: GameplayTab; label: string }> = [];

    if (arch.has('source-detective') || arch.has('artifact-lab')) {
      tabs.push({ id: 'source-detective', label: 'Source Detective' });
    }
    if (arch.has('chronicle') || arch.has('problem-space')) {
      tabs.push({ id: 'chronicle', label: 'Chronicle Simulator' });
    }
    if (arch.has('map-cartography') || arch.has('board-map')) {
      tabs.push({ id: 'map', label: 'Map & Trade Strategist' });
    }
    if (arch.has('timeline') || arch.has('continuity-change') || arch.has('retrieval')) {
      tabs.push({ id: 'timeline', label: 'Timeline & Retrieval Lab' });
    }
    tabs.push({ id: 'teacher', label: '40-Min Teacher Card' });
    return tabs;
  });

  $effect(() => {
    const g = grade;
    const s = slug;
    const profileId = settings.activeProfileId;
    let cancelled = false;

    loading = true;
    loadError = null;
    reflectionSaved = false;

    void Promise.all([loadFullChapterCartridge(g, s), loadMediaManifest()])
      .then(async ([loaded, manifest]) => {
        if (cancelled) return;
        cartridge = loaded;
        const plateSet = new Set(loaded.meta.plateIds ?? []);
        mediaPlates = manifest.plates.filter((p) => plateSet.has(p.id));

        const [existingProgress, museumRows] = await Promise.all([
          getChapterProgress(profileId, loaded.meta.id),
          listMuseumUnlocks(profileId),
        ]);
        if (cancelled) return;

        progress = existingProgress ?? null;
        unlockedPlateIds = new Set(museumRows.map((m) => m.plateId));

        const arch = new Set(loaded.meta.archetypes);
        if (arch.has('source-detective') || arch.has('artifact-lab')) {
          activeTab = 'source-detective';
        } else if (arch.has('chronicle') || arch.has('problem-space')) {
          activeTab = 'chronicle';
        } else if (arch.has('map-cartography') || arch.has('board-map')) {
          activeTab = 'map';
        } else {
          activeTab = 'timeline';
        }
        loading = false;
      })
      .catch((err) => {
        if (!cancelled) {
          loadError = err instanceof Error ? err.message : 'Unable to load chapter cartridge.';
          loading = false;
        }
      });

    return () => {
      cancelled = true;
    };
  });

  const bigQuestions = $derived.by(() => {
    if (!cartridge) return [] as string[];
    const list: string[] = [];
    if (cartridge.meta.subtitle) {
      list.push(`How do historians reconstruct ${cartridge.meta.title} (${cartridge.meta.subtitle})?`);
    }
    const firstReliability = cartridge.sources.sources[0]?.reliabilityPrompt;
    if (firstReliability) {
      list.push(firstReliability);
    }
    const firstCorrob = cartridge.sources.corroborations[0]?.prompt;
    if (firstCorrob) {
      list.push(firstCorrob);
    }
    return list;
  });

  async function ensureChapterPlatesUnlocked(meta: ChapterMeta) {
    const ids = meta.plateIds ?? [];
    if (ids.length === 0) return;
    const next = new Set(unlockedPlateIds);
    for (const plateId of ids) {
      await unlockMuseumPlate({
        profileId: settings.activeProfileId,
        plateId,
        chapterId: meta.id,
        unlockedVia: 'chapter',
      });
      next.add(plateId);
    }
    unlockedPlateIds = next;
  }

  async function persistProgressPatch(
    patch: Partial<ChapterProgress>,
    completedArchetype?: ArchetypeId,
    bigSixDelta?: Partial<BigSixScores>,
  ) {
    if (!cartridge) return;
    const meta = cartridge.meta;
    const profileId = settings.activeProfileId;

    const current: ChapterProgress = progress ?? {
      profileId,
      chapterId: meta.id,
      grade,
      slug,
      rank: 'Explorer',
      score: 0,
      completedArchetypes: [],
      sourcesSolved: 0,
      sourcesTotal: cartridge.sources.sources.length + cartridge.sources.corroborations.length,
      mapAccuracy: 0,
      timelineAccuracy: 0,
      retrievalAccuracy: 0,
      bigSix: createEmptyBigSix(),
      updatedAt: Date.now(),
    };

    const nextCompleted = new Set<ArchetypeId>(current.completedArchetypes);
    if (completedArchetype) {
      nextCompleted.add(completedArchetype);
    }

    let nextBigSix: BigSixScores = { ...current.bigSix };
    if (bigSixDelta) {
      for (const tag of BIG_SIX_TAGS) {
        const delta = bigSixDelta[tag];
        if (typeof delta === 'number' && delta !== 0) {
          nextBigSix = recordEvidence(nextBigSix, tag, delta);
        }
      }
    }

    const draft: ChapterProgress = {
      ...current,
      ...patch,
      completedArchetypes: [...nextCompleted],
      bigSix: nextBigSix,
      updatedAt: Date.now(),
    };

    draft.score = computeCompositeScore(draft);
    const nextRank = computeMasteryRank(draft.score, draft.completedArchetypes.length);
    const rankImproved = nextRank !== current.rank;
    draft.rank = nextRank;

    const plainDraft: ChapterProgress = JSON.parse(JSON.stringify(draft)) as ChapterProgress;
    const saved = await upsertChapterProgress(plainDraft);
    progress = saved;

    await ensureChapterPlatesUnlocked(meta);

    if (rankImproved) {
      playChime('rank_up');
    }
  }

  function handleSourcesProgress(update: {
    solved: number;
    total: number;
    bigSixDelta?: Partial<BigSixScores>;
  }) {
    const done = update.total > 0 && update.solved >= update.total;
    void persistProgressPatch(
      {
        sourcesSolved: update.solved,
        sourcesTotal: update.total,
      },
      done ? 'source-detective' : undefined,
      update.bigSixDelta,
    );
  }

  function handleChronicleProgress(update: { completed: boolean; meters: Record<string, number> }) {
    void persistProgressPatch(
      {
        inkCompleted: update.completed || Boolean(progress?.inkCompleted),
        inkMeters: update.meters,
      },
      update.completed ? 'chronicle' : undefined,
      update.completed ? { cause_consequence: 15, perspective: 15 } : { perspective: 5 },
    );
  }

  function handleMapProgress(update: { accuracy: number }) {
    const best = Math.max(progress?.mapAccuracy ?? 0, Math.round(update.accuracy));
    void persistProgressPatch(
      {
        mapAccuracy: best,
      },
      best >= 50 ? 'map-cartography' : undefined,
      { significance: 12, evidence: 8 },
    );
  }

  function handleTimelineProgress(update: { accuracy: number }) {
    const best = Math.max(progress?.timelineAccuracy ?? 0, Math.round(update.accuracy));
    void persistProgressPatch(
      {
        timelineAccuracy: best,
        retrievalAccuracy: Math.max(progress?.retrievalAccuracy ?? 0, best),
      },
      best >= 50 ? 'timeline' : undefined,
      { continuity_change: 15, cause_consequence: 10 },
    );
  }

  async function saveChapterReflection(e: Event) {
    e.preventDefault();
    if (!cartridge || !reflectionDraft.trim()) return;
    const tag: BigSixTag = cartridge.meta.bigSixFocus[0] ?? 'evidence';
    await addJournalEntry({
      profileId: settings.activeProfileId,
      chapterId: cartridge.meta.id,
      entryType: 'reflection',
      title: `Synthesis: ${cartridge.meta.title}`,
      body: reflectionDraft.trim(),
      bigSixTag: tag,
    });
    reflectionDraft = '';
    reflectionSaved = true;
    playChime('discover');
  }
</script>

<div class="container-lab chapter-layout">
  <div class="breadcrumb-row no-print">
    <a class="btn-secondary" href={routeHref({ name: 'home' })}>
      ← {t('nav.backToLab', undefined, $i18n.dict)}
    </a>
    {#if cartridge}
      <a class="btn-secondary" href={routeHref({ name: 'teacher', grade, slug })}>
        Printable 40-Min Teacher Card
      </a>
    {/if}
  </div>

  {#if loading}
    <div class="folio-card" role="status" aria-live="polite">
      <p>Loading chapter cartridge for Class {grade}...</p>
    </div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">
      <h2>Chapter Load Error</h2>
      <p>{loadError}</p>
    </div>
  {:else if cartridge}
    {@const meta = cartridge.meta}

    <!-- BEAT 1: WORKED IMMERSION -->
    <section class="folio-card immersion-beat" aria-labelledby="chapter-heading">
      <div class="immersion-meta-row">
        <span class="brass-badge">Beat 1 · Worked Immersion</span>
        <span class="brass-badge">{meta.era}</span>
        {#if meta.region}
          <span class="brass-badge">{meta.region}</span>
        {/if}
        {#if meta.estimatedMinutes}
          <span class="brass-badge">~{meta.estimatedMinutes} min</span>
        {/if}
      </div>

      <p class="chapter-kicker">
        Class {meta.grade} · {meta.book} · {meta.chapterNumber}
      </p>
      <div class="title-with-tts">
        <h1 id="chapter-heading">{meta.title}</h1>
        <button
          type="button"
          class="btn-secondary no-print"
          onclick={() => {
            speakText(`${meta.title}. ${meta.subtitle ?? ''}`, settings.language, true);
          }}
        >
          Read Intro Aloud
        </button>
      </div>

      {#if meta.subtitle}
        <p class="chapter-subtitle">{meta.subtitle}</p>
      {/if}

      {#if meta.content_advisory?.required}
        <div class="advisory-banner trauma-box" role="note">
          <h2>{t('advisories.traumaAdvisoryTitle', undefined, $i18n.dict)}</h2>
          <p>{meta.content_advisory.summary}</p>
          <p class="reflection-cue">
            <strong>Guiding Reflection:</strong> {meta.content_advisory.reflectionPrompt}
          </p>
        </div>
      {/if}

      <div class="big-questions-box">
        <h2>The Big Questions</h2>
        <ul>
          {#each bigQuestions as q (q)}
            <li>{q}</li>
          {/each}
        </ul>
      </div>

      <div class="pill-groups">
        <div>
          <span class="pill-label">NCF-SE Competencies:</span>
          <div class="pill-list">
            {#each meta.competencies as comp (comp)}
              <span class="code-chip">{comp}</span>
            {/each}
          </div>
        </div>
        <div>
          <span class="pill-label">Seixas Big Six Focus:</span>
          <div class="pill-list">
            {#each meta.bigSixFocus as tag (tag)}
              <span class="brass-badge">{t(`bigSix.${tag}`, undefined, $i18n.dict)}</span>
            {/each}
          </div>
        </div>
      </div>
    </section>

    <!-- BEAT 2: INTRINSIC GAMEPLAY TABS -->
    <section class="gameplay-beat" aria-label="Interactive Chapter Labs">
      <div class="beat-header">
        <span class="brass-badge">Beat 2 · Inquiry &amp; Simulation</span>
        {#if progress}
          <span class="progress-summary">
            {t(`ranks.${progress.rank}`, undefined, $i18n.dict)} · {progress.score}% Mastery
          </span>
        {/if}
      </div>

      <div class="lab-tablist" role="tablist" aria-label="Chapter Lab Modes">
        {#each availableTabs as tab (tab.id)}
          <button
            type="button"
            role="tab"
            class="lab-tab"
            class:selected={activeTab === tab.id}
            aria-selected={activeTab === tab.id}
            onclick={() => {
              stopSpeech();
              activeTab = tab.id;
            }}
          >
            {tab.label}
          </button>
        {/each}
      </div>

      <div class="lab-panel" role="tabpanel">
        {#if activeTab === 'source-detective'}
          {#await import('../engines/SourceDetective.svelte')}
            <div class="folio-card"><p>Loading Source Detective...</p></div>
          {:then mod}
            {@const SourceDetective = mod.default}
            <SourceDetective
              chapterMeta={meta}
              sourcesData={cartridge.sources}
              onProgress={handleSourcesProgress}
            />
          {/await}
        {:else if activeTab === 'chronicle'}
          {#await import('../engines/ChronicleSim.svelte')}
            <div class="folio-card"><p>Loading Chronicle Simulator...</p></div>
          {:then mod}
            {@const ChronicleSim = mod.default}
            <ChronicleSim
              chapterMeta={meta}
              inkStoryJson={cartridge.inkStory}
              onProgress={handleChronicleProgress}
            />
          {/await}
        {:else if activeTab === 'map'}
          {#await import('../engines/MapStrategist.svelte')}
            <div class="folio-card"><p>Loading Map &amp; Trade Strategist...</p></div>
          {:then mod}
            {@const MapStrategist = mod.default}
            <MapStrategist
              chapterMeta={meta}
              mapData={cartridge.mapPoints}
              boardMode={meta.archetypes.includes('board-map')}
              onProgress={handleMapProgress}
            />
          {/await}
        {:else if activeTab === 'timeline'}
          {#await import('../engines/TimelineLab.svelte')}
            <div class="folio-card"><p>Loading Timeline &amp; Retrieval Lab...</p></div>
          {:then mod}
            {@const TimelineLab = mod.default}
            <TimelineLab
              chapterMeta={meta}
              timelineData={cartridge.timeline}
              retrievalData={cartridge.retrievalCards}
              onProgress={handleTimelineProgress}
            />
          {/await}
        {:else if activeTab === 'teacher'}
          <div class="folio-card teacher-preview">
            <h2>40-Minute CBSE Classroom Lesson Card</h2>
            <p>
              Launch the dedicated printable Teacher Card or switch directly into Smartboard Mode for classroom projection.
            </p>
            <div class="teacher-actions">
              <a class="btn-primary" href={routeHref({ name: 'teacher', grade, slug })}>
                Open Full Printable Teacher Card
              </a>
              <button
                type="button"
                class="btn-secondary"
                onclick={() => {
                  settings.setSmartboardMode(!settings.smartboardMode);
                }}
              >
                {settings.smartboardMode ? 'Exit Smartboard Mode' : 'Enter Smartboard Mode'}
              </button>
            </div>
            <pre class="guide-excerpt">{cartridge.teacherGuide}</pre>
          </div>
        {/if}
      </div>
    </section>

    <!-- BEAT 3: SYNTHESIS & MUSEUM UNLOCK -->
    <section class="folio-card synthesis-beat" aria-labelledby="synthesis-heading">
      <div class="synthesis-head">
        <div>
          <span class="brass-badge">Beat 3 · Synthesis &amp; Museum Unlock</span>
          <h2 id="synthesis-heading">Chapter Mastery &amp; Sangrahalaya Specimens</h2>
        </div>
        <div class="rank-showcase">
          <span class="rank-label">Current Rank</span>
          <strong class="rank-value">
            {progress ? t(`ranks.${progress.rank}`, undefined, $i18n.dict) : 'Explorer'}
          </strong>
          <span>{progress ? `${progress.score}%` : '0%'} Composite</span>
        </div>
      </div>

      <div class="synthesis-grid">
        <div class="museum-unlocks-panel">
          <h3>Linked Sangrahalaya Plates</h3>
          {#if mediaPlates.length === 0}
            <p class="muted">No museum plates linked to this chapter yet.</p>
          {:else}
            <div class="mini-plate-grid">
              {#each mediaPlates as plate (plate.id)}
                {@const isUnlocked = unlockedPlateIds.has(plate.id)}
                <div class="mini-plate" class:locked={!isUnlocked}>
                  {#if isUnlocked}
                    <img
                      src={plateImageUrl(plate.id)}
                      alt={plate.alt_text}
                      class="mini-plate-img"
                    />
                    <div class="mini-plate-meta">
                      <strong>{plate.title}</strong>
                      <span>{plate.accession_id} · {plate.license}</span>
                    </div>
                  {:else}
                    <div class="locked-placeholder" aria-hidden="true">Locked Plate</div>
                    <div class="mini-plate-meta">
                      <strong>{plate.title}</strong>
                      <span>Complete an inquiry tab above to accession into Sangrahalaya.</span>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}
          <div class="synthesis-links">
            <a class="btn-secondary" href={routeHref({ name: 'museum' })}>
              Open Sangrahalaya Vault
            </a>
            <a class="btn-secondary" href={routeHref({ name: 'journal' })}>
              Open Field Journal
            </a>
          </div>
        </div>

        <form class="reflection-form" onsubmit={saveChapterReflection}>
          <h3>Record Historical Synthesis in Field Journal</h3>
          <p class="muted">
            {meta.content_advisory?.reflectionPrompt ??
              'Summarize one piece of primary evidence from this chapter and what it reveals about continuity or change.'}
          </p>
          <textarea
            rows="4"
            class="reflection-input"
            bind:value={reflectionDraft}
            placeholder="Write your evidence-based historical synthesis..."
            aria-label="Historical synthesis note"
          ></textarea>
          <div class="reflection-actions">
            <button type="submit" class="btn-primary" disabled={!reflectionDraft.trim()}>
              Save to Field Journal
            </button>
            {#if reflectionSaved}
              <span class="saved-notice" role="status">Saved to Field Journal.</span>
            {/if}
          </div>
        </form>
      </div>
    </section>
  {/if}
</div>

<style>
  .chapter-layout {
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
  }

  .breadcrumb-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .immersion-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 0.65rem;
  }

  .chapter-kicker {
    margin: 0 0 0.25rem;
    font-weight: 700;
    font-size: 0.9rem;
    color: var(--accent-terracotta-ink);
  }

  .title-with-tts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .title-with-tts h1 {
    margin: 0;
  }

  .chapter-subtitle {
    margin-top: 0.35rem;
    color: var(--ink-secondary);
    font-size: 1.05rem;
  }

  .trauma-box {
    margin-block: 0.85rem;
  }

  .reflection-cue {
    margin-bottom: 0;
  }

  .big-questions-box {
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-md);
    padding: 0.9rem 1.1rem;
    margin-block: 0.9rem;
  }

  .big-questions-box h2 {
    font-size: 1.02rem;
    margin-bottom: 0.4rem;
  }

  .big-questions-box ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }

  .pill-groups {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 2rem;
  }

  .pill-label {
    display: block;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--ink-muted);
    margin-bottom: 0.3rem;
  }

  .pill-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .code-chip {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    padding: 0.18rem 0.5rem;
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    font-weight: 600;
  }

  .beat-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.6rem;
  }

  .progress-summary {
    font-weight: 700;
    color: var(--brand-indigo);
  }

  .lab-tablist {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 0.9rem;
  }

  .lab-tab {
    min-height: var(--touch-target);
    padding-inline: 1rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    font-weight: 600;
    cursor: pointer;
  }

  .lab-tab.selected {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme="high-contrast"]) .lab-tab.selected {
    color: #0b0f14;
  }

  .teacher-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    margin-bottom: 1rem;
  }

  .guide-excerpt {
    white-space: pre-wrap;
    font-family: var(--font-sans);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 1rem;
    font-size: 0.92rem;
    margin: 0;
  }

  .synthesis-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .synthesis-head h2 {
    margin: 0.35rem 0 0;
  }

  .rank-showcase {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding: 0.6rem 1rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-md);
    background-color: var(--bg-folio);
  }

  .rank-label {
    font-size: 0.78rem;
    color: var(--ink-muted);
    font-weight: 700;
    text-transform: uppercase;
  }

  .rank-value {
    font-family: var(--font-serif);
    font-size: 1.25rem;
    color: var(--brand-indigo);
  }

  .synthesis-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 1.25rem;
  }

  .mini-plate-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
    margin-bottom: 0.9rem;
  }

  .mini-plate {
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    overflow: hidden;
  }

  .mini-plate.locked {
    border-style: dashed;
    border-color: var(--border-brass);
  }

  .mini-plate-img {
    width: 100%;
    height: 120px;
    object-fit: cover;
    display: block;
    background-color: var(--bg-folio);
  }

  .locked-placeholder {
    height: 120px;
    display: grid;
    place-items: center;
    background-color: var(--bg-folio);
    color: var(--ink-primary);
    font-weight: 700;
  }

  .mini-plate-meta {
    padding: 0.55rem 0.7rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.84rem;
  }

  .synthesis-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .reflection-form {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .reflection-form h3 {
    margin: 0;
  }

  .muted {
    color: var(--ink-muted);
    font-size: 0.9rem;
    margin: 0;
  }

  .reflection-input {
    width: 100%;
    padding: 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-family: inherit;
    font-size: 0.95rem;
  }

  .reflection-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .saved-notice {
    font-weight: 700;
    color: var(--accent-emerald);
  }
</style>
