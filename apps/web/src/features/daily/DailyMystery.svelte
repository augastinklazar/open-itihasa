<script lang="ts">
  import { routeHref } from '../../app/router';
  import {
    loadAllPlayableUnitsSummary,
    loadChapterMeta,
    loadChapterRetrievalCards,
    loadDailyManifest,
    loadMediaManifest,
    plateImageUrl,
    type PlayableUnitSummary,
  } from '../../core/curriculum/loader';
  import type {
    DailyManifest,
    DailyPuzzle,
    MediaPlate,
    SRSItem,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
  import { i18n, t } from '../../core/media/i18n';
  import { updateDailyStreak } from '../../core/progression/mastery';
  import {
    buildRestorationSprint,
    computeSrsSchedule,
    type RestorationCandidate,
  } from '../../core/progression/srs';
  import { settings } from '../../core/settings.svelte';
  import {
    getDueSRSItems,
    getProfileStats,
    unlockMuseumPlate,
    upsertProfileStats,
    upsertSRSItem,
  } from '../../core/storage/db';
  import { GAME_REGISTRY } from '../../games/registry';
  import type { AnyChallengeCard, ChallengeOutcome, GameComponentProps } from '../../games/types';
  import { onDestroy, type Component } from 'svelte';
  import TopoMapCanvas from '../../ui/TopoMapCanvas.svelte';

  const CLUE_STEPS = [
    { step: 1, key: 'dailyMystery.stepPlate', fallback: 'Plate' },
    { step: 2, key: 'dailyMystery.stepMap', fallback: 'Map' },
    { step: 3, key: 'dailyMystery.stepSource', fallback: 'Source' },
    { step: 4, key: 'dailyMystery.stepEra', fallback: 'Era' },
    { step: 5, key: 'dailyMystery.stepSite', fallback: 'Site' },
  ] as const;

  const ERA_BANDS = [
    {
      id: 'bronze',
      key: 'dailyMystery.eraBronze',
      label: 'Bronze Age Urbanism (c. 3500–1900 BCE)',
      min: -4000,
      max: -1500,
    },
    {
      id: 'early-historic',
      key: 'dailyMystery.eraEarlyHistoric',
      label: 'Empires, Epigraphy & Stupas (c. 600 BCE–600 CE)',
      min: -1499,
      max: 600,
    },
    {
      id: 'medieval',
      key: 'dailyMystery.eraMedieval',
      label: 'Regional Kingdoms & Swarajya (c. 600–1750 CE)',
      min: 601,
      max: 1750,
    },
    {
      id: 'modern',
      key: 'dailyMystery.eraModern',
      label: 'Print, Reform & Mass Nationalism (1750–1949 CE)',
      min: 1751,
      max: 2000,
    },
  ] as const;

  type EraBandId = (typeof ERA_BANDS)[number]['id'];

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let manifest = $state<DailyManifest | null>(null);
  let platesById = $state<Record<string, MediaPlate>>({});
  let unitsById = $state<Record<string, PlayableUnitSummary>>({});
  let selectedIdx = $state(0);

  // 5-Clue puzzle state
  let revealedClues = $state(1);
  let selectedOption = $state('');
  let selectedEraId = $state<EraBandId | ''>('');
  let solved = $state(false);
  let siteCorrect = $state(false);
  let eraCorrect = $state(false);
  let earnedPoints = $state(0);
  let unlockedRelicNow = $state(false);
  let copiedShare = $state(false);
  let shareFallback = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;

  onDestroy(() => {
    if (copyTimer) clearTimeout(copyTimer);
  });

  // 3-card Daily SM-2 Bonus Sprint
  let dueItems = $state<SRSItem[]>([]);
  let sprintCards = $state<AnyChallengeCard[]>([]);
  let sprintActive = $state(false);
  let sprintIdx = $state(0);
  let sprintScore = $state(0);
  let sprintDone = $state(false);
  let sprintFeedback = $state<ChallengeOutcome | null>(null);
  let ActiveSprintGame = $state<Component<GameComponentProps<any>> | null>(null);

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
    const profileId = settings.activeProfileId;
    let cancelled = false;
    loading = true;
    loadError = null;

    Promise.all([
      loadDailyManifest(),
      loadMediaManifest(),
      getDueSRSItems(profileId),
      loadAllPlayableUnitsSummary().catch(() => [] as PlayableUnitSummary[]),
    ])
      .then(([dailyData, mediaData, due, units]) => {
        if (cancelled) return;
        manifest = dailyData;
        const map: Record<string, MediaPlate> = {};
        for (const p of mediaData.plates) map[p.id] = p;
        platesById = map;
        const uMap: Record<string, PlayableUnitSummary> = {};
        for (const u of units) uMap[u.id] = u;
        unitsById = uMap;
        dueItems = due;

        if (dailyData.puzzles.length > 0) {
          selectedIdx = Math.floor(Date.now() / 86_400_000) % dailyData.puzzles.length;
        }
        loading = false;
      })
      .catch((err) => {
        if (cancelled) return;
        loadError =
          err instanceof Error
            ? err.message
            : tr('dailyMystery.loadError', 'Could not load Daily Mystery.');
        loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  const totalPuzzles = $derived(manifest?.puzzles.length ?? 0);

  const puzzle = $derived<DailyPuzzle | null>(
    manifest && manifest.puzzles.length > 0
      ? (manifest.puzzles[selectedIdx] ?? manifest.puzzles[0])
      : null,
  );

  const plateMeta = $derived<MediaPlate | null>(
    puzzle ? (platesById[puzzle.plateId] ?? null) : null,
  );

  const linkedUnit = $derived<PlayableUnitSummary | null>(
    puzzle?.chapterId ? (unitsById[puzzle.chapterId] ?? null) : null,
  );

  const puzzleOptions = $derived<string[]>(
    puzzle ? (puzzle.options && puzzle.options.length > 0 ? puzzle.options : [puzzle.answer]) : [],
  );

  const basemapForPuzzle = $derived<'india-soi-verified' | 'world-trade-routes'>(
    puzzle &&
      puzzle.coordinates[0] >= 66 &&
      puzzle.coordinates[0] <= 98 &&
      puzzle.coordinates[1] >= 6 &&
      puzzle.coordinates[1] <= 38
      ? 'india-soi-verified'
      : 'world-trade-routes',
  );

  const correctEraId = $derived.by((): EraBandId => {
    if (!puzzle) return 'early-historic';
    const match = ERA_BANDS.find((b) => puzzle.year >= b.min && puzzle.year <= b.max);
    return match?.id ?? 'early-historic';
  });

  const potentialPoints = $derived(Math.max(100, 500 - (revealedClues - 1) * 80));

  function resetPuzzleState(nextIdx: number) {
    if (totalPuzzles > 0) {
      selectedIdx = ((nextIdx % totalPuzzles) + totalPuzzles) % totalPuzzles;
    } else {
      selectedIdx = 0;
    }
    revealedClues = 1;
    selectedOption = '';
    selectedEraId = '';
    solved = false;
    siteCorrect = false;
    eraCorrect = false;
    earnedPoints = 0;
    unlockedRelicNow = false;
    copiedShare = false;
    shareFallback = false;
  }

  function revealNextClue() {
    if (solved || revealedClues >= 5) return;
    revealedClues += 1;
    playChime('discover');
  }

  async function awardDailyXp(xpDelta: number) {
    if (xpDelta <= 0) return;
    const stats = await getProfileStats(settings.activeProfileId);
    const streaked = updateDailyStreak(stats);
    await upsertProfileStats({
      ...streaked,
      xp: streaked.xp + xpDelta,
    });
  }

  async function submitDailyGuess() {
    if (!puzzle || !selectedOption || !selectedEraId || solved) return;
    solved = true;
    siteCorrect = selectedOption === puzzle.answer;
    eraCorrect = selectedEraId === correctEraId;

    const basePts = 500 - (revealedClues - 1) * 80;
    const siteScore = siteCorrect ? Math.round(basePts * 0.7) : Math.round(basePts * 0.15);
    const eraScore = eraCorrect ? Math.round(basePts * 0.3) : 0;
    earnedPoints = siteScore + eraScore;

    playChime(siteCorrect && eraCorrect ? 'rank_up' : siteCorrect ? 'corroborate' : 'error');

    await unlockMuseumPlate({
      profileId: settings.activeProfileId,
      plateId: puzzle.plateId,
      chapterId: puzzle.chapterId,
      unlockedVia: 'daily',
    });
    unlockedRelicNow = true;

    const xpBonus = Math.max(15, Math.round(earnedPoints / 10));
    await awardDailyXp(xpBonus);
  }

  const shareText = $derived.by(() => {
    if (!puzzle || !solved) return '';
    const clueIcons = ['🏺', '🗺️', '📜', '⏳', '🧭']
      .map((icon, idx) => (idx < revealedClues ? icon : '▫️'))
      .join('');
    const resultIcons = `${siteCorrect ? '✅' : '🔶'}${eraCorrect ? '⏳' : '▫️'}`;
    return `Open Itihasa Daily #${selectedIdx + 1}/${totalPuzzles}\n${clueIcons} ${resultIcons}\nScore: ${earnedPoints}/500`;
  });

  async function copyShareGrid() {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      copiedShare = true;
      shareFallback = false;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copiedShare = false;
      }, 3200);
      playChime('tap');
    } catch {
      shareFallback = true;
    }
  }

  async function startBonusSprint() {
    sprintActive = true;
    sprintDone = false;
    sprintIdx = 0;
    sprintScore = 0;
    sprintFeedback = null;
    ActiveSprintGame = null;

    const units = await loadAllPlayableUnitsSummary();
    const batches = await Promise.all(
      units.map(async (u) => {
        try {
          const [meta, rc] = await Promise.all([
            loadChapterMeta(u.grade, u.slug),
            loadChapterRetrievalCards(u.grade, u.slug),
          ]);
          return rc.cards.map((card): RestorationCandidate => ({
            card,
            meta,
            srs: dueItems.find((d) => d.cardId === card.id),
          }));
        } catch {
          // Skip unreadable chapter pack cleanly.
          return [] as RestorationCandidate[];
        }
      }),
    );
    const candidates: RestorationCandidate[] = batches.flat();

    sprintCards = buildRestorationSprint(dueItems, candidates, settings.learningMode);
    if (sprintCards.length > 0) {
      await loadSprintComponent(sprintCards[0]);
    } else {
      sprintDone = true;
    }
  }

  async function loadSprintComponent(card: AnyChallengeCard) {
    ActiveSprintGame = null;
    const mod = await GAME_REGISTRY[card.type].loader();
    ActiveSprintGame = mod.default;
  }

  async function handleSprintOutcome(outcome: ChallengeOutcome) {
    sprintFeedback = outcome;
    const card = sprintCards[sprintIdx];
    if (outcome.correct) sprintScore += 1;

    if (card) {
      const rawCardId = card.id.replace(/^.*?-ret-/, '');
      const prev = dueItems.find((d) => d.cardId === rawCardId);
      const next = computeSrsSchedule(
        prev,
        outcome.correct ? 5 : 2,
        settings.activeProfileId,
        rawCardId,
        card.chapterId,
      );
      await upsertSRSItem(next);
    }
  }

  async function nextSprintCard() {
    sprintFeedback = null;
    if (sprintIdx + 1 >= sprintCards.length) {
      sprintDone = true;
      await awardDailyXp(sprintScore * 12 + 10);
      dueItems = await getDueSRSItems(settings.activeProfileId);
      playChime('rank_up');
      return;
    }
    sprintIdx += 1;
    await loadSprintComponent(sprintCards[sprintIdx]);
  }
</script>

<section class="container-lab daily-shell" aria-labelledby="daily-mystery-heading">
  <header class="folio-card daily-header">
    <div>
      <span class="brass-badge">
        {tr('dailyMystery.badge', '5-Clue Historical Deduction')} ·
        <span class="tabular-num">{totalPuzzles}</span>
        {tr('dailyMystery.archiveCount', 'Archive Mysteries')}
      </span>
      <h1 id="daily-mystery-heading">{t('daily.title', undefined, $i18n.dict)}</h1>
      <p class="subtitle">
        {tr('dailyMystery.subtitlePrompt', 'Deduce the archival relic and its century with as few clues as possible (max 500 pts).')}
      </p>
    </div>

    {#if manifest && manifest.puzzles.length > 1}
      <div class="puzzle-switcher">
        <button
          type="button"
          class="btn-secondary day-step-btn"
          aria-label={tr('dailyMystery.prevDay', 'Previous mystery')}
          onclick={() => resetPuzzleState(selectedIdx - 1)}
        >
          ←
        </button>
        <div class="select-wrap">
          <label for="daily-puzzle-select" class="sr-only">
            {tr('dailyMystery.archiveDayLabel', 'Archive Day')}
          </label>
          <select
            id="daily-puzzle-select"
            value={selectedIdx}
            onchange={(e) => resetPuzzleState(Number((e.currentTarget as HTMLSelectElement).value))}
          >
            {#each manifest.puzzles as p, idx (p.id)}
              <option value={idx}>Day {idx + 1}/{totalPuzzles}: {p.title}</option>
            {/each}
          </select>
        </div>
        <button
          type="button"
          class="btn-secondary day-step-btn"
          aria-label={tr('dailyMystery.nextDay', 'Next mystery')}
          onclick={() => resetPuzzleState(selectedIdx + 1)}
        >
          →
        </button>
      </div>
    {/if}
  </header>

  {#if loading}
    <div class="folio-card" role="status">{tr('dailyMystery.loading', "Loading today's archival mystery…")}</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else if puzzle}
    <div class="mystery-grid">
      <div class="clues-column">
        <div class="clue-bar folio-card">
          <div class="clue-bar-top">
            <div class="clue-status">
              <strong class="tabular-num">
                {tr('dailyMystery.cluesRevealed', 'Clues Revealed: {count} / 5', { count: revealedClues })}
              </strong>
              <span class="score-pill tabular-num">
                {solved
                  ? tr('dailyMystery.scoredPts', 'Scored {pts}/500', { pts: earnedPoints })
                  : tr('dailyMystery.potentialPts', 'Potential: {pts} pts', { pts: potentialPoints })}
              </span>
            </div>

            {#if !solved && revealedClues < 5}
              <button type="button" class="btn-secondary reveal-clue-btn" onclick={revealNextClue}>
                {tr('dailyMystery.revealClueBtn', 'Reveal Clue {next} (−80 pts)', { next: revealedClues + 1 })}
              </button>
            {/if}
          </div>

          <ol class="clue-pips" aria-label={tr('dailyMystery.clueProgressAria', 'Clue progression')}>
            {#each CLUE_STEPS as item (item.step)}
              {@const revealed = item.step <= revealedClues}
              {@const current = item.step === revealedClues}
              <li
                class="clue-pip"
                class:is-revealed={revealed}
                class:is-current={current}
                aria-current={current ? 'step' : undefined}
              >
                <span class="pip-num tabular-num">{item.step}</span>
                <span class="pip-label">{tr(item.key, item.fallback)}</span>
              </li>
            {/each}
          </ol>
        </div>

        <!-- Clue 1: Blurred SVG Plate -->
        <article class="folio-card clue-card clue-drawer-enter">
          <div class="clue-title-row">
            <span class="brass-badge">{t('dailyMystery.clue1', undefined, $i18n.dict)}</span>
            {#if !solved}
              <span class="muted-note">{tr('dailyMystery.silhouetteHint', 'Silhouetted until solved')}</span>
            {:else if plateMeta}
              <span class="brass-badge tabular-num">{plateMeta.accession_id}</span>
            {/if}
          </div>
          <div class="plate-frame">
            <img
              src={puzzle.imageUrl ?? plateImageUrl(puzzle.plateId)}
              alt={solved && plateMeta ? plateMeta.alt_text : `Silhouetted archival plate: ${puzzle.title}`}
              class="mystery-plate"
              class:is-blurred={!solved}
            />
          </div>
        </article>

        <!-- Clue 2: Regional Heat-Ring on TopoMapCanvas -->
        {#if revealedClues >= 2}
          <article class="folio-card clue-card clue-drawer-enter">
            <div class="clue-title-row">
              <span class="brass-badge">{tr('dailyMystery.clue2Map', 'Clue 2 · Regional Heat-Ring')}</span>
              <span class="muted-note">{tr('dailyMystery.provenanceRadius', 'Probable provenance radius')}</span>
            </div>
            <TopoMapCanvas
              basemap={basemapForPuzzle}
              heatRing={{
                lon: puzzle.coordinates[0],
                lat: puzzle.coordinates[1],
                radiusKm: basemapForPuzzle === 'world-trade-routes' ? 420 : 280,
                label: tr('dailyMystery.searchZone', 'Provenance search zone'),
              }}
              guessPin={solved ? { lon: puzzle.coordinates[0], lat: puzzle.coordinates[1], verdict: 'exact' } : null}
            />
          </article>
        {/if}

        <!-- Clue 3: Primary Source Hint -->
        {#if revealedClues >= 3}
          <article class="folio-card clue-card clue-drawer-enter">
            <span class="brass-badge">{tr('dailyMystery.clue3Source', 'Clue 3 · Primary Source Clue')}</span>
            <p class="clue-copy">{puzzle.hints[0] ?? puzzle.title}</p>
          </article>
        {/if}

        <!-- Clue 4: Century Band & Region -->
        {#if revealedClues >= 4}
          <article class="folio-card clue-card clue-drawer-enter">
            <span class="brass-badge">{tr('dailyMystery.clue4Era', 'Clue 4 · Century Band & Region')}</span>
            <p class="clue-copy"><strong>{puzzle.eraLabel}</strong> — {puzzle.region}</p>
          </article>
        {/if}

        <!-- Clue 5: Key Site / Figure Hint -->
        {#if revealedClues >= 5}
          <article class="folio-card clue-card clue-drawer-enter">
            <span class="brass-badge">{tr('dailyMystery.clue5Site', 'Clue 5 · Key Site & Context')}</span>
            <p class="clue-copy">{puzzle.hints[1] ?? puzzle.hints[2] ?? puzzle.title}</p>
          </article>
        {/if}
      </div>

      <aside class="guess-column">
        <div class="folio-card guess-box">
          <h2>{t('dailyMystery.solve', undefined, $i18n.dict)}</h2>

          <fieldset class="guess-fieldset" disabled={solved}>
            <legend>{tr('dailyMystery.selectSiteLegend', '1. Select Site / Relic')}</legend>
            <div class="option-grid">
              {#each puzzleOptions as opt (opt)}
                {@const isAnswer = solved && opt === puzzle.answer}
                {@const isWrongPick = solved && selectedOption === opt && opt !== puzzle.answer}
                <button
                  type="button"
                  class="guess-chip"
                  class:is-chosen={selectedOption === opt}
                  class:is-answer={isAnswer}
                  class:is-wrong-pick={isWrongPick}
                  aria-pressed={selectedOption === opt}
                  onclick={() => {
                    selectedOption = opt;
                    playChime('tap');
                  }}
                >
                  {opt}
                </button>
              {/each}
            </div>
          </fieldset>

          <fieldset class="guess-fieldset" disabled={solved}>
            <legend>{tr('dailyMystery.selectEraLegend', '2. Confirm Century / Era Band')}</legend>
            <div class="era-stack">
              {#each ERA_BANDS as band (band.id)}
                {@const isAnswerEra = solved && band.id === correctEraId}
                {@const isWrongEra = solved && selectedEraId === band.id && band.id !== correctEraId}
                <button
                  type="button"
                  class="guess-chip"
                  class:is-chosen={selectedEraId === band.id}
                  class:is-answer={isAnswerEra}
                  class:is-wrong-pick={isWrongEra}
                  aria-pressed={selectedEraId === band.id}
                  onclick={() => {
                    selectedEraId = band.id;
                    playChime('tap');
                  }}
                >
                  {tr(band.key, band.label)}
                </button>
              {/each}
            </div>
          </fieldset>

          {#if !solved}
            <button
              type="button"
              class="btn-primary lock-btn"
              disabled={!selectedOption || !selectedEraId}
              onclick={submitDailyGuess}
            >
              {tr('dailyMystery.lockDeductionBtn', 'Lock Daily Deduction')}
            </button>
          {:else}
            <div class="result-card clue-drawer-enter" role="status">
              <h3>
                {siteCorrect && eraCorrect
                  ? tr('dailyMystery.exactMatch', 'Exact Archival Match!')
                  : tr('dailyMystery.answerLabel', 'Answer: {answer}', { answer: puzzle.answer })}
              </h3>
              <p class="result-meta tabular-num">
                {puzzle.eraLabel} · {puzzle.region} · <strong>{earnedPoints}/500 pts</strong>
              </p>
              <p>{puzzle.explanation}</p>

              {#if unlockedRelicNow}
                <p class="unlock-pill">
                  <a href={routeHref({ name: 'museum' })}>
                    {tr('dailyMystery.unlockedRelic', 'Unlocked in Sangrahalaya ({id})', {
                      id: plateMeta?.accession_id ?? puzzle.plateId,
                    })}
                  </a>
                </p>
              {/if}

              {#if linkedUnit}
                <a
                  class="chapter-jump-link"
                  href={routeHref({
                    name: 'lesson',
                    grade: linkedUnit.grade,
                    slug: linkedUnit.slug,
                    lessonIndex: 0,
                  })}
                >
                  {tr('dailyMystery.exploreChapter', 'Explore Class {grade}: {title} →', {
                    grade: linkedUnit.grade,
                    title: linkedUnit.title,
                  })}
                </a>
              {/if}

              <div class="share-box">
                <pre class="emoji-grid tabular-num">{shareText}</pre>
                <button
                  type="button"
                  class="btn-secondary copy-share-btn"
                  class:is-copied={copiedShare}
                  onclick={copyShareGrid}
                >
                  {copiedShare
                    ? tr('dailyMystery.copiedGrid', 'Copied Scorecard ✓')
                    : tr('dailyMystery.copyGrid', 'Copy Shareable Grid')}
                </button>
                {#if shareFallback}
                  <textarea readonly class="share-fallback" rows="3" value={shareText}></textarea>
                {/if}
              </div>
            </div>
          {/if}
        </div>

        <!-- 3-Card Daily SM-2 Bonus Sprint -->
        <div class="folio-card sprint-box">
          <div class="sprint-head">
            <div>
              <span class="brass-badge">{tr('dailyMystery.bonusBadge', 'SM-2 Retrieval Bonus')}</span>
              <h3>{tr('dailyMystery.bonusTitle', '3-Card Daily Sprint')}</h3>
            </div>
            <span class="muted-note tabular-num">
              {tr('dailyMystery.dueCount', '{count} due', { count: dueItems.length })}
            </span>
          </div>

          {#if !sprintActive}
            <p class="muted-note">
              {tr('dailyMystery.bonusDesc', 'Sharpen long-term recall across chapters and refresh due SM-2 intervals.')}
            </p>
            <button type="button" class="btn-primary" onclick={startBonusSprint}>
              {tr('dailyMystery.startBonusBtn', 'Start 3-Card SM-2 Bonus Sprint')}
            </button>
          {:else if sprintDone}
            <p class="result-meta tabular-num" role="status">
              {tr('dailyMystery.bonusComplete', 'Sprint complete! {score}/{total} accurate · SM-2 intervals updated.', {
                score: sprintScore,
                total: sprintCards.length,
              })}
            </p>
            <button
              type="button"
              class="btn-secondary"
              onclick={() => {
                sprintActive = false;
              }}
            >
              {tr('dailyMystery.closeSprintBtn', 'Close Sprint')}
            </button>
          {:else if sprintCards[sprintIdx]}
            <p class="muted-note tabular-num">
              {tr('dailyMystery.sprintCardCounter', 'Card {current} of {total}', {
                current: sprintIdx + 1,
                total: sprintCards.length,
              })}
            </p>
            {#if ActiveSprintGame}
              <ActiveSprintGame
                card={sprintCards[sprintIdx]}
                lens={settings.learningMode}
                onComplete={handleSprintOutcome}
              />
            {:else}
              <p role="status">{tr('dailyMystery.loadingChallenge', 'Loading challenge…')}</p>
            {/if}

            {#if sprintFeedback}
              <div class="sprint-feedback clue-drawer-enter" role="status">
                <strong>
                  {sprintFeedback.correct
                    ? tr('dailyMystery.insightConfirmed', 'Insight Confirmed')
                    : tr('dailyMystery.revisionNote', 'Revision Note')}
                </strong>
                <p>{sprintFeedback.takeaway}</p>
                <button type="button" class="btn-primary" onclick={nextSprintCard}>
                  {sprintIdx + 1 >= sprintCards.length
                    ? tr('dailyMystery.finishSprintBtn', 'Finish Sprint')
                    : tr('dailyMystery.nextCardBtn', 'Next Card →')}
                </button>
              </div>
            {/if}
          {/if}
        </div>
      </aside>
    </div>
  {/if}
</section>

<style>
  .tabular-num {
    font-variant-numeric: tabular-nums;
  }

  .daily-shell {
    display: grid;
    gap: 1.15rem;
    min-width: 0;
  }

  .daily-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 0.85rem;
    min-width: 0;
    max-width: 100%;
  }

  .daily-header > div {
    min-width: 0;
    max-width: 100%;
  }

  .subtitle {
    margin: 0;
    color: var(--ink-secondary);
  }

  .puzzle-switcher {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    max-width: 100%;
    flex: 1 1 280px;
    justify-content: flex-end;
  }

  .day-step-btn {
    min-height: var(--touch-target);
    min-width: var(--touch-target);
    padding: 0.35rem 0.65rem;
    flex-shrink: 0;
  }

  .select-wrap {
    min-width: 0;
    flex: 1 1 180px;
    max-width: 340px;
  }

  .puzzle-switcher select {
    width: 100%;
    min-height: var(--touch-target);
    min-width: 0;
    padding: 0.35rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background: var(--bg-folio);
    color: var(--ink-primary);
    font-weight: 600;
    text-overflow: ellipsis;
  }

  .mystery-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 1rem;
    align-items: start;
    min-width: 0;
  }

  .mystery-grid > * {
    min-width: 0;
    max-width: 100%;
  }

  @media (max-width: 900px) {
    .mystery-grid {
      grid-template-columns: 1fr;
    }

    .puzzle-switcher {
      justify-content: flex-start;
    }
  }

  .clues-column,
  .guess-column {
    display: grid;
    gap: 0.9rem;
    min-width: 0;
    max-width: 100%;
  }

  .clue-bar {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
    max-width: 100%;
  }

  .clue-bar-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.65rem;
    min-width: 0;
  }

  .clue-status {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }

  .score-pill {
    font-family: var(--font-mono);
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--brand-indigo);
  }

  .reveal-clue-btn {
    min-height: var(--touch-target);
  }

  .clue-pips {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.38rem;
    min-width: 0;
    max-width: 100%;
  }

  .clue-pip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.28rem;
    min-width: 0;
    padding: 0.38rem 0.25rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-muted);
    font-size: 0.72rem;
    font-weight: 700;
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      color var(--transition-fast), transform 180ms var(--ease-spring);
  }

  .clue-pip.is-revealed {
    background-color: var(--bg-elevated);
    border-color: var(--border-brass);
    color: var(--ink-primary);
  }

  .clue-pip.is-current {
    background-color: var(--brand-indigo);
    border-color: var(--brand-indigo-deep);
    color: #ffffff;
    transform: translateY(-1px);
  }

  :global([data-theme='high-contrast']) .clue-pip.is-current {
    color: #0b0f14;
  }

  .pip-num {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
  }

  .pip-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 440px) {
    .clue-pip {
      flex-direction: column;
      gap: 0.1rem;
      padding: 0.32rem 0.15rem;
      font-size: 0.66rem;
    }
  }

  .clue-drawer-enter {
    animation: clueDrawerReveal 280ms var(--ease-drawer) both;
  }

  @keyframes clueDrawerReveal {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.99);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .clue-card {
    display: grid;
    gap: 0.6rem;
    min-width: 0;
    max-width: 100%;
  }

  .clue-title-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .muted-note {
    font-size: 0.84rem;
    color: var(--ink-muted);
    margin: 0;
  }

  .plate-frame {
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border-manuscript);
    background: var(--bg-folio);
  }

  .mystery-plate {
    display: block;
    width: 100%;
    max-height: 300px;
    object-fit: contain;
    transition: filter 480ms var(--ease-out-quint);
  }

  .mystery-plate.is-blurred {
    filter: blur(10px) contrast(1.3);
  }

  .clue-copy {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.04rem;
    line-height: 1.55;
  }

  .guess-box,
  .sprint-box {
    display: grid;
    gap: 0.85rem;
    min-width: 0;
    max-width: 100%;
  }

  .guess-fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.45rem;
    min-width: 0;
    max-width: 100%;
  }

  .guess-fieldset legend {
    font-weight: 700;
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
    color: var(--ink-primary);
  }

  .option-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    min-width: 0;
  }

  @media (max-width: 520px) {
    .option-grid {
      grid-template-columns: 1fr;
    }
  }

  .era-stack {
    display: grid;
    gap: 0.45rem;
    min-width: 0;
  }

  .guess-chip {
    min-height: var(--touch-target);
    min-width: 0;
    max-width: 100%;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-manuscript);
    background: var(--bg-folio);
    color: var(--ink-primary);
    text-align: start;
    font-weight: 600;
    font-size: 0.88rem;
    cursor: pointer;
    overflow-wrap: anywhere;
    transition: border-color var(--transition-fast), background-color var(--transition-fast),
      transform 140ms var(--ease-out-quint);
  }

  .guess-chip:not(:disabled):hover {
    border-color: var(--border-brass);
  }

  .guess-chip:not(:disabled):active {
    transform: scale(0.97);
  }

  .guess-chip.is-chosen {
    border: 2px solid var(--brand-indigo);
    background: var(--bg-card);
    color: var(--brand-indigo);
    font-weight: 800;
  }

  .guess-chip.is-answer {
    border: 2px solid var(--accent-emerald);
    background: #eef7f2;
    color: var(--accent-emerald);
    font-weight: 800;
  }

  .guess-chip.is-wrong-pick {
    border: 2px solid var(--accent-terracotta);
    background: #fdf3ec;
    color: var(--accent-terracotta-ink);
  }

  :global([data-theme='high-contrast']) .guess-chip.is-answer,
  :global([data-theme='high-contrast']) .guess-chip.is-wrong-pick {
    background: var(--bg-elevated);
  }

  .lock-btn {
    width: 100%;
  }

  .result-card {
    display: grid;
    gap: 0.55rem;
    padding: 0.9rem;
    border-radius: var(--radius-md);
    background: var(--bg-folio);
    border: 1px solid var(--accent-emerald);
  }

  .result-meta {
    margin: 0;
    font-weight: 700;
    font-size: 0.9rem;
  }

  .unlock-pill {
    margin: 0;
    font-size: 0.86rem;
    font-weight: 700;
  }

  .unlock-pill a,
  .chapter-jump-link {
    color: var(--accent-emerald);
    font-weight: 700;
    font-size: 0.88rem;
  }

  .share-box {
    display: grid;
    gap: 0.45rem;
  }

  .emoji-grid {
    margin: 0;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--bg-card);
    border: 1px solid var(--border-manuscript);
    font-family: var(--font-mono);
    font-size: 0.86rem;
    white-space: pre-wrap;
  }

  .copy-share-btn.is-copied {
    border-color: var(--accent-emerald);
    color: var(--accent-emerald);
    transform: scale(0.98);
  }

  .share-fallback {
    width: 100%;
    font-family: var(--font-mono);
    font-size: 0.82rem;
  }

  .sprint-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .sprint-feedback {
    display: grid;
    gap: 0.45rem;
    padding: 0.75rem;
    border-radius: var(--radius-md);
    background: var(--bg-folio);
    border: 1px solid var(--border-brass);
  }

  .sprint-feedback p {
    margin: 0;
    font-size: 0.9rem;
  }
</style>
