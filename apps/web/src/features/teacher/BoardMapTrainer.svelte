<script lang="ts">
  import { routeHref } from '../../app/router';
  import { capWords } from '../../core/curriculum/lessonCompiler';
  import {
    loadChapterMapPoints,
    loadChapterMeta,
    plateImageUrl,
  } from '../../core/curriculum/loader';
  import type { ChapterMeta, MapPoint, MapPointsData } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import {
    computeCompositeScore,
    computeMasteryRank,
    createEmptyBigSix,
    recordEvidence,
  } from '../../core/progression/mastery';
  import { settings } from '../../core/settings.svelte';
  import {
    addJournalEntry,
    awardLessonCompletion,
    getChapterProgress,
    listMuseumUnlocks,
    unlockMuseumPlate,
    upsertChapterProgress,
  } from '../../core/storage/db';
  import RouteWeaver from '../../games/mechanics/RouteWeaver.svelte';
  import type { ChallengeCard, ChallengeOutcome, RouteWeaverPayload } from '../../games/types';
  import Drawer from '../../ui/Drawer.svelte';
  import TopoMapCanvas from '../../ui/TopoMapCanvas.svelte';

  const CHAPTER_GRADE = 10 as const;
  const CHAPTER_SLUG = 'nationalism-in-india';
  const SPECIMEN_PLATE_ID = 'dandi-salt-march-1930';

  let chapterMeta = $state<ChapterMeta | null>(null);
  let mapData = $state<MapPointsData | null>(null);
  let loading = $state(true);
  let loadError = $state<string | null>(null);

  let mode = $state<'drill' | 'overview'>('drill');
  let activePointIndex = $state(0);
  let solvedPointIds = $state<string[]>([]);
  let attemptedCount = $state(0);
  let correctCount = $state(0);
  let activeOutcome = $state<ChallengeOutcome | null>(null);
  let examExpanded = $state(false);

  let bestAccuracy = $state(0);
  let specimenUnlocked = $state(false);
  let reflectionText = $state('');
  let reflectionSaved = $state(false);
  let reflectionSaving = $state(false);

  function tr(key: string, fallback: string, params?: Record<string, string | number>): string {
    const res = t(key, params, $i18n.dict);
    if (res !== key) return res;
    if (!params) return fallback;
    let out = fallback;
    for (const [k, v] of Object.entries(params)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
    return out;
  }

  $effect(() => {
    void activeOutcome;
    examExpanded = settings.learningMode === 'exam';
  });

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    loading = true;
    loadError = null;

    void Promise.all([
      loadChapterMeta(CHAPTER_GRADE, CHAPTER_SLUG),
      loadChapterMapPoints(CHAPTER_GRADE, CHAPTER_SLUG),
      getChapterProgress(profileId, 'c10-ch02-nationalism-india'),
      listMuseumUnlocks(profileId),
    ])
      .then(([meta, points, existingProgress, unlocks]) => {
        if (cancelled) return;
        chapterMeta = meta;
        mapData = points;
        bestAccuracy = existingProgress?.mapAccuracy ?? 0;
        specimenUnlocked = unlocks.some((u) => u.plateId === SPECIMEN_PLATE_ID);
        loading = false;
      })
      .catch((err) => {
        if (cancelled) return;
        loadError =
          err instanceof Error
            ? err.message
            : tr('boardMap.loadError', 'Could not load CBSE Class 10 Board Map data.');
        loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  const boardPoints: MapPoint[] = $derived.by(() => {
    const pts = mapData?.points ?? [];
    const flagged = pts.filter((p) => p.isBoardMapPoint);
    return flagged.length > 0 ? flagged : pts.slice(0, 8);
  });

  const activePoint = $derived(boardPoints[activePointIndex] ?? null);

  const activeCard: ChallengeCard<'route-weaver', RouteWeaverPayload> | null = $derived.by(() => {
    if (!chapterMeta || !mapData || !activePoint) return null;
    return {
      id: `board-map-${activePoint.id}`,
      type: 'route-weaver',
      chapterId: chapterMeta.id,
      difficulty: settings.learningMode,
      prompt: activePoint.boardPrompt
        ? `Pin on CBSE Board Map: ${activePoint.boardPrompt}`
        : `Locate ${activePoint.name} on the Survey of India map.`,
      payload: {
        basemap: 'india-soi-verified',
        mode: 'pinpoint',
        points: mapData.points,
        routes: mapData.routes ?? [],
        targetPointId: activePoint.id,
        toleranceKm: 165,
      },
      takeaway: activePoint.significance ?? activePoint.description,
      examFact: `${activePoint.name} (${activePoint.lat.toFixed(2)}°N, ${activePoint.lon.toFixed(2)}°E): ${activePoint.description}`,
      bigSixTag: 'significance',
    };
  });

  async function recordDrillOutcome(outcome: ChallengeOutcome) {
    if (!chapterMeta || !activePoint) return;
    attemptedCount += 1;
    if (outcome.correct) {
      correctCount += 1;
      if (!solvedPointIds.includes(activePoint.id)) {
        solvedPointIds = [...solvedPointIds, activePoint.id];
      }
      playChime('corroborate');
    } else {
      playChime('error');
    }

    const sessionAcc = Math.round((correctCount / Math.max(1, attemptedCount)) * 100);
    const completionPct = Math.round(
      (solvedPointIds.length / Math.max(1, boardPoints.length)) * 100,
    );
    const nextAccuracy = Math.max(bestAccuracy, sessionAcc, completionPct);
    bestAccuracy = nextAccuracy;

    const profileId = settings.activeProfileId;
    const existing = await getChapterProgress(profileId, chapterMeta.id);
    const completedArchetypes = Array.from(
      new Set([
        ...(existing?.completedArchetypes ?? []),
        ...(nextAccuracy >= 60 ? (['board-map'] as const) : []),
      ]),
    );
    const bigSix = recordEvidence(
      existing?.bigSix ?? createEmptyBigSix(),
      'significance',
      outcome.correct ? 12 : 4,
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

    if (outcome.correct) {
      await awardLessonCompletion({
        profileId,
        xpEarned: 15,
        shieldsUsed: 0,
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('oi-stats-updated'));
      }
    }

    if (nextAccuracy >= 50 && !specimenUnlocked) {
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

  function handleComplete(outcome: ChallengeOutcome) {
    if (activeOutcome) return;
    activeOutcome = outcome;
    void recordDrillOutcome(outcome);
  }

  function handleContinue() {
    activeOutcome = null;
    if (boardPoints.length > 0) {
      activePointIndex = (activePointIndex + 1) % boardPoints.length;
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
        <span class="brass-badge">{tr('boardMap.badge', 'CBSE Class 10 History · 2-Mark Board Map Wedge')}</span>
        <h1 id="board-map-heading">{t('boardMap.title', undefined, $i18n.dict)}</h1>
        <p class="subtitle">
          {t('boardMap.subtitle', undefined, $i18n.dict)}
        </p>
      </div>
      <div class="hero-actions no-print">
        <a
          class="btn-secondary"
          href={routeHref({
            name: 'lesson',
            grade: CHAPTER_GRADE,
            slug: CHAPTER_SLUG,
            lessonIndex: 0,
          })}
        >
          {tr('boardMap.openLessonsBtn', 'Open Chapter Lessons')}
        </a>
        <a
          class="btn-secondary"
          href={routeHref({ name: 'teacher', grade: CHAPTER_GRADE, slug: CHAPTER_SLUG })}
        >
          {tr('boardMap.teacherKitBtn', '40-Min Teacher Kit')}
        </a>
        <button type="button" class="btn-primary" onclick={printChecklist}>
          {tr('boardMap.printChecklistBtn', 'Print 8-Point Checklist')}
        </button>
      </div>
    </div>

    <div class="status-strip">
      <span class="brass-badge tabular-num">
        {t('boardMap.scoreLabel', undefined, $i18n.dict)}: {bestAccuracy}%
      </span>
      <span class="brass-badge tabular-num">
        {tr('boardMap.solvedCounter', 'Solved: {solved} / {total} Sites', {
          solved: solvedPointIds.length,
          total: boardPoints.length,
        })}
      </span>
      {#if specimenUnlocked}
        <span class="brass-badge unlocked-pill">
          ✓ {tr('boardMap.unlockedPill', 'Sangrahalaya Unlocked: Dandi Salt-Pan Dispatch')}
        </span>
        <a class="link-inline no-print" href={routeHref({ name: 'museum' })}>
          {tr('boardMap.viewInMuseum', 'View in Sangrahalaya →')}
        </a>
      {:else}
        <span class="brass-badge">
          {tr('boardMap.unlockHint', 'Reach ≥50% accuracy to unlock the Dandi Salt-Pan Museum Plate')}
        </span>
      {/if}
    </div>
  </header>

  {#if loading}
    <div class="folio-card" role="status">{tr('boardMap.loading', 'Loading CBSE 8-Point Board Map data…')}</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else if chapterMeta && mapData}
    <div class="mode-bar folio-card no-print">
      <div class="mode-tabs" role="tablist" aria-label={tr('boardMap.studyModeAria', 'Board Map Study Mode')}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'drill'}
          class="btn-secondary"
          class:active-tab={mode === 'drill'}
          onclick={() => {
            mode = 'drill';
            activeOutcome = null;
          }}
        >
          {tr('boardMap.drillTab', 'Pinpoint Drill (8 Sites)')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'overview'}
          class="btn-secondary"
          class:active-tab={mode === 'overview'}
          onclick={() => {
            mode = 'overview';
            activeOutcome = null;
          }}
        >
          {tr('boardMap.overviewTab', 'Reference Map Overview')}
        </button>
      </div>

      {#if mode === 'drill'}
        <div class="site-pills" role="group" aria-label={tr('boardMap.selectSiteAria', 'Select Board Map point')}>
          {#each boardPoints as pt, idx (pt.id)}
            {@const isSolved = solvedPointIds.includes(pt.id)}
            <button
              type="button"
              class="site-pill tabular-num"
              class:current={idx === activePointIndex}
              class:solved={isSolved}
              aria-pressed={idx === activePointIndex}
              onclick={() => {
                activePointIndex = idx;
                activeOutcome = null;
              }}
            >
              {idx + 1}. {pt.name.split(' (')[0]} {isSolved ? '✓' : ''}
            </button>
          {/each}
        </div>
      {/if}
    </div>

    {#if mode === 'drill' && activeCard}
      <div class="folio-card drill-stage mode-reveal">
        {#key activeCard.id}
          <RouteWeaver
            card={activeCard}
            lens={settings.learningMode}
            onComplete={handleComplete}
          />
        {/key}
      </div>
    {:else if mode === 'overview'}
      <div class="folio-card overview-stage mode-reveal">
        <h2>{tr('boardMap.overviewHeading', 'Survey of India Verified Reference Map (1917–1930)')}</h2>
        <TopoMapCanvas
          basemap="india-soi-verified"
          points={mapData.points}
          routes={mapData.routes ?? []}
          showLabels={true}
          solvedPointIds={solvedPointIds}
          ariaLabel="CBSE Class 10 Nationalism in India 8-Point Reference Map"
        />
      </div>
    {/if}

    {#if specimenUnlocked}
      <aside class="folio-card specimen-banner no-print" aria-label={tr('boardMap.unlockedSpecimenAria', 'Unlocked Museum Specimen')}>
        <img
          src={plateImageUrl(SPECIMEN_PLATE_ID)}
          alt="Dandi Salt-Pan Dispatch archival plate"
          class="specimen-thumb"
        />
        <div>
          <span class="brass-badge">{tr('boardMap.unlockedViaTrainer', 'Unlocked via Board Map Trainer')}</span>
          <h3>{tr('boardMap.dandiSpecimenTitle', 'Dandi Salt-Pan Dispatch & Coastal Satyagraha Route (1930)')}</h3>
          <p>
            {tr('boardMap.dandiSpecimenDesc', 'Added to your Sangrahalaya collection. Inspect its accession metadata and write a curation note anytime.')}
          </p>
        </div>
      </aside>
    {/if}

    <!-- Trauma-Informed Jallianwala Bagh Reflection Note -->
    <section class="advisory-banner" aria-label={tr('boardMap.reflectionAria', 'Trauma-Informed Documentary Reflection')}>
      <h2>{tr('boardMap.reflectionHeading', 'Trauma-Informed Reflection: 1919 Amritsar & Documentary Ethics')}</h2>
      <p>
        {chapterMeta.content_advisory?.summary ??
          'Jallianwala Bagh (13 April 1919) is studied through primary documentary testimony, press censorship orders, and civic accountability — never as scoreable conflict gameplay.'}
      </p>
      <p class="prompt-text">
        <strong>{tr('boardMap.reflectionPromptLabel', 'Reflection Prompt')}:</strong>
        {chapterMeta.content_advisory?.reflectionPrompt ??
          'How did eyewitness accounts of 1919 and the non-violent discipline of 1930 reshape ordinary citizens’ ideas of civic rights?'}
      </p>

      <div class="reflection-box no-print">
        <label for="jallianwala-reflection" class="sr-only">
          {tr('boardMap.reflectionInputLabel', 'Write your historical reflection note for your Field Journal')}
        </label>
        <textarea
          id="jallianwala-reflection"
          rows="3"
          bind:value={reflectionText}
          placeholder={tr('boardMap.reflectionPlaceholder', 'Optional Field Journal note (ungraded): Note one documentary or ethical insight from 1919–1930...')}
        ></textarea>
        <div class="reflection-actions">
          <button
            type="button"
            class="btn-secondary"
            disabled={reflectionSaving || reflectionText.trim().length === 0}
            onclick={() => void saveReflection()}
          >
            {reflectionSaving
              ? tr('boardMap.savingReflection', 'Saving…')
              : tr('boardMap.saveReflectionBtn', 'Save Reflection to Field Journal')}
          </button>
          {#if reflectionSaved}
            <span class="saved-confirm" role="status">✓ {tr('boardMap.savedReflection', 'Saved to Field Journal')}</span>
          {/if}
        </div>
      </div>
    </section>

    <!-- Printable 8-Point CBSE Board Map Checklist -->
    <section class="folio-card printable-sheet" aria-label={tr('boardMap.checklistAria', 'Official 8-Point CBSE Board Map Checklist')}>
      <div class="checklist-header">
        <div>
          <h2>{tr('boardMap.checklistTitle', 'Official 8-Point CBSE Class 10 History Board Map Checklist')}</h2>
          <p class="checklist-note">
            {tr('boardMap.checklistNote', 'Survey of India verified alignment • Locate and label all 3 INC Sessions & 5 Satyagraha / Historical Centres')}
          </p>
        </div>
        <button type="button" class="btn-secondary no-print" onclick={printChecklist}>
          {tr('boardMap.printSheetBtn', 'Print Checklist')}
        </button>
      </div>

      <div class="checklist-grid">
        <div>
          <h3>{tr('boardMap.incSessionsHeading', 'A. Indian National Congress Sessions (3)')}</h3>
          <ol class="board-list">
            {#each mapData.points.filter((p) => p.category === 'congress_session') as pt (pt.id)}
              <li>
                <strong>{pt.name}</strong>
                <span>{pt.boardPrompt ?? pt.description}</span>
                <small class="tabular-num">{pt.lat.toFixed(2)}°N, {pt.lon.toFixed(2)}°E — {pt.description}</small>
              </li>
            {/each}
          </ol>
        </div>
        <div>
          <h3>{tr('boardMap.centresHeading', 'B. Important Centres of Indian National Movement (5)')}</h3>
          <ol class="board-list">
            {#each mapData.points.filter((p) => p.category !== 'congress_session') as pt (pt.id)}
              <li>
                <strong>{pt.name}</strong>
                <span>{pt.boardPrompt ?? pt.description}</span>
                <small class="tabular-num">{pt.lat.toFixed(2)}°N, {pt.lon.toFixed(2)}°E — {pt.description}</small>
              </li>
            {/each}
          </ol>
        </div>
      </div>

      {#if chapterMeta.citations && chapterMeta.citations.length > 0}
        <div class="citations-footer">
          <h3>{tr('teacher.citationsHeading', 'Scholarly & Archival Citations')}</h3>
          <ul class="citations-list">
            {#each chapterMeta.citations as cit, idx (`${cit.title}-${idx}`)}
              <li>
                <strong>{cit.title}</strong> — {cit.authorOrBody}
                <span>({cit.archiveOrPublisher}, {cit.yearOrEdition})</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </section>
  {/if}
</section>

<Drawer
  open={Boolean(activeOutcome)}
  tone={activeOutcome?.correct ? 'correct' : 'shield'}
  role="status"
  ariaLabel={tr('boardMap.feedbackAria', 'Board Map feedback')}
  onClose={handleContinue}
>
  {#if activeOutcome}
    <div class="drawer-copy">
      <div class="verdict-row">
        <span class="verdict-icon" class:is-shield={!activeOutcome.correct} aria-hidden="true">
          {activeOutcome.correct ? '✓' : '🛡'}
        </span>
        <strong class="verdict-title">
          {activeOutcome.correct
            ? t('boardMap.correctFeedback', undefined, $i18n.dict)
            : t('boardMap.retryFeedback', undefined, $i18n.dict)}
        </strong>
        {#if activeOutcome.bigSixTag}
          <span class="brass-badge">{t(`bigSix.${activeOutcome.bigSixTag}`, undefined, $i18n.dict)}</span>
        {/if}
      </div>

      <p class="takeaway-text">{capWords(activeOutcome.takeaway, 35)}</p>

      {#if activeOutcome.examFact}
        <div class="exam-note-wrap">
          <button
            type="button"
            class="exam-pill-toggle"
            aria-expanded={examExpanded}
            onclick={() => {
              examExpanded = !examExpanded;
            }}
          >
            <span>{tr('boardMap.examNoteToggle', 'Board Map Note (NCERT / CBSE)')}</span>
            <span aria-hidden="true">{examExpanded ? '▲' : '▼'}</span>
          </button>
          {#if examExpanded}
            <p class="exam-fact-body">{activeOutcome.examFact}</p>
          {/if}
        </div>
      {/if}
    </div>
  {/if}

  {#snippet actions()}
    <button type="button" class="btn-primary" onclick={handleContinue}>
      {tr('boardMap.nextSiteBtn', 'Next Site →')}
    </button>
  {/snippet}
</Drawer>

<style>
  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .board-trainer {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    min-width: 0;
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
    min-height: var(--touch-target);
    display: inline-flex;
    align-items: center;
  }

  .mode-bar {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .mode-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .active-tab {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .active-tab {
    color: #0b0f14;
  }

  .site-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .site-pill {
    min-height: var(--touch-target);
    padding: 0.35rem 0.78rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-elevated);
    color: var(--ink-primary);
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
    transition: border-color var(--transition-fast), background-color var(--transition-fast),
      transform 140ms var(--ease-out-quint);
  }

  .site-pill:active {
    transform: scale(0.97);
  }

  .site-pill.current {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  .site-pill.solved {
    border-color: var(--accent-emerald);
  }

  :global([data-theme='high-contrast']) .site-pill.current {
    color: #0b0f14;
  }

  .mode-reveal {
    animation: modeReveal 240ms var(--ease-out-quint) both;
  }

  @keyframes modeReveal {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .overview-stage h2 {
    font-size: 1.15rem;
    margin-bottom: 0.75rem;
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
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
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

  .citations-footer {
    margin-top: 1rem;
    padding-top: 0.85rem;
    border-top: 1px solid var(--border-manuscript);
  }

  .citations-footer h3 {
    font-size: 0.96rem;
    margin: 0 0 0.45rem;
  }

  .citations-list {
    margin: 0;
    padding-inline-start: 1.2rem;
    display: grid;
    gap: 0.3rem;
    font-size: 0.84rem;
    color: var(--ink-secondary);
  }

  .drawer-copy {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .verdict-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .verdict-icon {
    display: inline-grid;
    place-items: center;
    width: 1.7rem;
    height: 1.7rem;
    border-radius: 50%;
    font-weight: 800;
    background-color: var(--accent-emerald);
    color: #ffffff;
  }

  .verdict-icon.is-shield {
    background-color: var(--accent-terracotta);
  }

  .verdict-title {
    font-size: 1.02rem;
    color: var(--ink-primary);
  }

  .takeaway-text {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 500;
  }

  .exam-note-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
  }

  .exam-pill-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.78rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass);
    background-color: var(--bg-card);
    color: var(--brand-indigo);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    min-height: var(--touch-target);
  }

  .exam-fact-body {
    margin: 0;
    padding: 0.5rem 0.7rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    border-inline-start: 3px solid var(--brand-indigo);
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }
</style>
