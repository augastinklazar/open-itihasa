<script lang="ts">
  import { computeSrsSchedule } from '../lib/assessment';
  import { playChime } from '../lib/audio';
  import {
    loadChapterRetrievalCards,
    loadDailyManifest,
    loadMediaManifest,
    loadSyllabus,
    plateImageUrl,
  } from '../lib/contentLoader';
  import { getDueSRSItems, unlockMuseumPlate, upsertSRSItem } from '../lib/db';
  import { routeHref } from '../lib/router';
  import { settings } from '../lib/settings.svelte';
  import type {
    ChallengeMode,
    DailyManifest,
    DailyPuzzle,
    MediaPlate,
    RetrievalCard,
    SRSItem,
    SyllabusChapter,
  } from '../lib/types';

  interface DrawnFlashcard {
    card: RetrievalCard;
    chapterId: string;
    chapterTitle: string;
    existingSrs?: SRSItem;
  }

  interface CardAnswerState {
    selected: string | null;
    skipped: boolean;
    isCorrect: boolean;
    nextIntervalDays?: 1 | 3 | 7 | 21;
  }

  const ERA_PRESETS = [
    { label: 'Harappan (2400 BCE)', year: -2400 },
    { label: 'Mauryan (250 BCE)', year: -250 },
    { label: 'Chola (1010 CE)', year: 1010 },
    { label: 'Maratha (1674 CE)', year: 1674 },
    { label: '1920–1930 CE', year: 1925 },
  ] as const;

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let dailyManifest = $state<DailyManifest | null>(null);
  let mediaPlates = $state<Record<string, MediaPlate>>({});
  let selectedPuzzleIdx = $state(0);

  // Daily TimeGuessr puzzle state
  let revealedHintsCount = $state(0);
  let guessYear = $state(1800);
  let selectedRegionOption = $state('');
  let puzzleSubmitted = $state(false);
  let museumUnlockedNow = $state(false);

  // SRS 3-card state
  let dueCount = $state(0);
  let allChapterCards = $state<DrawnFlashcard[]>([]);
  let cardAnswers = $state<Record<string, CardAnswerState>>({});
  let copiedScorecard = $state(false);
  let copyFallbackVisible = $state(false);

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    loading = true;
    loadError = null;

    (async () => {
      try {
        const [dManifest, mManifest, dueItems, syllabus] = await Promise.all([
          loadDailyManifest(),
          loadMediaManifest(),
          getDueSRSItems(profileId),
          loadSyllabus('ncert-2026-27'),
        ]);
        if (cancelled) return;

        dailyManifest = dManifest;
        const plateMap: Record<string, MediaPlate> = {};
        for (const plate of mManifest.plates) {
          plateMap[plate.id] = plate;
        }
        mediaPlates = plateMap;

        const puzzles = dManifest.puzzles;
        if (puzzles.length > 0) {
          const dayIdx = Math.floor(Date.now() / 86_400_000) % puzzles.length;
          selectedPuzzleIdx = dayIdx;
        }

        dueCount = dueItems.length;
        const dueByCard = new Map<string, SRSItem>();
        for (const item of dueItems) {
          dueByCard.set(item.cardId, item);
        }

        const playableChapters: SyllabusChapter[] = syllabus.chapters.filter(
          (c) => c.playable && Boolean(c.slug),
        );

        const loadedPools = await Promise.all(
          playableChapters.map(async (ch) => {
            try {
              const rc = await loadChapterRetrievalCards(ch.grade, ch.slug!);
              return rc.cards.map((card) => ({
                card,
                chapterId: ch.id,
                chapterTitle: ch.title,
                existingSrs: dueByCard.get(card.id),
              }));
            } catch {
              return [] as DrawnFlashcard[];
            }
          }),
        );
        if (cancelled) return;

        allChapterCards = loadedPools.flat();
        loading = false;
      } catch (err) {
        if (cancelled) return;
        loadError =
          err instanceof Error ? err.message : 'Unable to load Itihasa Daily challenge.';
        loading = false;
      }
    })();

    return () => {
      cancelled = true;
    };
  });

  const currentPuzzle = $derived.by((): DailyPuzzle | null => {
    if (!dailyManifest || dailyManifest.puzzles.length === 0) return null;
    return dailyManifest.puzzles[selectedPuzzleIdx] ?? dailyManifest.puzzles[0];
  });

  const currentPlateMeta = $derived.by((): MediaPlate | null => {
    if (!currentPuzzle) return null;
    return mediaPlates[currentPuzzle.plateId] ?? null;
  });

  const puzzleEval = $derived.by(() => {
    if (!currentPuzzle || !puzzleSubmitted) return null;
    const yearDelta = Math.abs(guessYear - currentPuzzle.year);
    const eraStatus: 'exact' | 'close' | 'far' =
      yearDelta <= 50 ? 'exact' : yearDelta <= 250 ? 'close' : 'far';
    const regionCorrect = selectedRegionOption === currentPuzzle.answer;
    return { yearDelta, eraStatus, regionCorrect };
  });

  const drawnFlashcards = $derived.by((): DrawnFlashcard[] => {
    if (allChapterCards.length === 0) return [];
    const challenge = settings.challengeMode;
    const dueFirst = allChapterCards.filter((item) => Boolean(item.existingSrs));
    const remaining = allChapterCards.filter((item) => !item.existingSrs);

    const prioritizedRemaining = [
      ...remaining.filter((item) => item.card.difficulty === challenge),
      ...remaining.filter((item) => item.card.difficulty !== challenge),
    ];

    const combined = [...dueFirst, ...prioritizedRemaining];
    // Deterministic daily rotation when not strictly due
    if (dueFirst.length >= 3 || combined.length <= 3) {
      return combined.slice(0, 3);
    }
    const daySeed = (Math.floor(Date.now() / 86_400_000) + selectedPuzzleIdx) % prioritizedRemaining.length;
    const picked: DrawnFlashcard[] = [...dueFirst];
    for (let i = 0; i < prioritizedRemaining.length && picked.length < 3; i++) {
      const candidate = prioritizedRemaining[(daySeed + i) % prioritizedRemaining.length];
      if (!picked.some((p) => p.card.id === candidate.card.id)) {
        picked.push(candidate);
      }
    }
    return picked;
  });

  const srsSummary = $derived.by(() => {
    const cards = drawnFlashcards;
    let answered = 0;
    let correct = 0;
    let netScore = 0;
    for (const item of cards) {
      const st = cardAnswers[item.card.id];
      if (!st) continue;
      answered++;
      if (st.isCorrect) {
        correct++;
        netScore += settings.challengeMode === 'cuet_upsc' ? 5 : 1;
      } else if (!st.skipped && settings.challengeMode === 'cuet_upsc') {
        netScore -= 1;
      }
    }
    return {
      total: cards.length,
      answered,
      correct,
      netScore,
    };
  });

  const scorecardText = $derived.by(() => {
    const puzzleNum = String(selectedPuzzleIdx + 1).padStart(2, '0');
    const eraEmoji = !puzzleEval
      ? '⬛'
      : puzzleEval.eraStatus === 'exact'
        ? '🟩'
        : puzzleEval.eraStatus === 'close'
          ? '🟨'
          : '⬜';
    const regionEmoji = !puzzleEval ? '⬛' : puzzleEval.regionCorrect ? '🟩' : '⬜';

    const srsEmojis = drawnFlashcards
      .map((item) => {
        const st = cardAnswers[item.card.id];
        if (!st) return '⬛';
        if (st.isCorrect) return '🟩';
        if (st.skipped) return '🟨';
        return '⬜';
      })
      .join(' ');

    const modeLabel = settings.challengeMode === 'cuet_upsc' ? 'CUET/UPSC Rigor' : 'Standard';
    return [
      `Open Itihasa Daily #${puzzleNum}`,
      `Era: ${eraEmoji}${puzzleEval ? ` (Δ ${puzzleEval.yearDelta} yrs)` : ''}`,
      `Site: ${regionEmoji}`,
      `Retrieval (${drawnFlashcards.length}): ${srsEmojis}`,
      `Streak: ${srsSummary.correct}/${drawnFlashcards.length} • ${modeLabel}`,
      `#OpenItihasa`,
    ].join('\n');
  });

  function formatYear(year: number): string {
    if (year < 0) return `${Math.abs(year)} BCE`;
    if (year === 0) return '1 BCE';
    return `${year} CE`;
  }

  function switchPuzzle(idx: number) {
    selectedPuzzleIdx = idx;
    revealedHintsCount = 0;
    guessYear = 500;
    selectedRegionOption = '';
    puzzleSubmitted = false;
    museumUnlockedNow = false;
    copiedScorecard = false;
    playChime('tap');
  }

  function revealNextHint() {
    if (!currentPuzzle) return;
    if (revealedHintsCount < currentPuzzle.hints.length) {
      revealedHintsCount += 1;
      playChime('tap');
    }
  }

  async function submitDailyPuzzle() {
    if (!currentPuzzle || !selectedRegionOption) return;
    puzzleSubmitted = true;

    const yearDelta = Math.abs(guessYear - currentPuzzle.year);
    const regionOk = selectedRegionOption === currentPuzzle.answer;
    playChime(regionOk && yearDelta <= 250 ? 'discover' : 'tap');

    await unlockMuseumPlate({
      profileId: settings.activeProfileId,
      plateId: currentPuzzle.plateId,
      chapterId: currentPuzzle.chapterId,
      unlockedVia: 'daily',
    });
    museumUnlockedNow = true;
  }

  async function answerFlashcard(item: DrawnFlashcard, option: string | null, skipped: boolean) {
    if (cardAnswers[item.card.id]) return;
    const isCorrect = !skipped && option === item.card.answer;
    const quality: 0 | 1 | 2 | 3 | 4 | 5 = isCorrect ? 4 : skipped ? 2 : 1;

    const nextSrs = computeSrsSchedule(
      item.existingSrs,
      quality,
      settings.activeProfileId,
      item.card.id,
      item.chapterId,
    );
    await upsertSRSItem(nextSrs);

    cardAnswers = {
      ...cardAnswers,
      [item.card.id]: {
        selected: option,
        skipped,
        isCorrect,
        nextIntervalDays: nextSrs.intervalDays,
      },
    };
    playChime(isCorrect ? 'corroborate' : skipped ? 'tap' : 'error');
  }

  function setChallenge(mode: ChallengeMode) {
    settings.setChallengeMode(mode);
    cardAnswers = {};
    playChime('tap');
  }

  async function copyScorecard() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(scorecardText);
        copiedScorecard = true;
        copyFallbackVisible = false;
        playChime('discover');
        return;
      }
    } catch {
      // Fallback below
    }
    copyFallbackVisible = true;
  }
</script>

<section class="container-lab daily-engine" aria-labelledby="daily-heading">
  <header class="folio-card daily-header">
    <div class="header-top">
      <div>
        <span class="brass-badge">TimeGuessr-Inspired History Challenge + 1–3–7–21 SRS</span>
        <h1 id="daily-heading">Itihasa Daily</h1>
        <p class="subtitle">
          Date &amp; geolocate an archival primary plate, then clear 3 spaced-retrieval cards.
        </p>
      </div>

      <div class="header-controls">
        {#if dailyManifest && dailyManifest.puzzles.length > 1}
          <label class="puzzle-picker">
            <span>Daily Plate:</span>
            <select
              value={selectedPuzzleIdx}
              onchange={(e) => switchPuzzle(Number((e.currentTarget as HTMLSelectElement).value))}
            >
              {#each dailyManifest.puzzles as p, i (p.id)}
                <option value={i}>#{i + 1} — {p.title}</option>
              {/each}
            </select>
          </label>
        {/if}

        <div class="challenge-toggle" role="group" aria-label="Exam Rigor Mode">
          <button
            type="button"
            class={settings.challengeMode === 'standard' ? 'btn-primary kbd-btn' : 'btn-secondary kbd-btn'}
            aria-pressed={settings.challengeMode === 'standard'}
            onclick={() => setChallenge('standard')}
          >
            Standard Mode
          </button>
          <button
            type="button"
            class={settings.challengeMode === 'cuet_upsc' ? 'btn-primary kbd-btn' : 'btn-secondary kbd-btn'}
            aria-pressed={settings.challengeMode === 'cuet_upsc'}
            onclick={() => setChallenge('cuet_upsc')}
          >
            CUET / UPSC Rigor
          </button>
        </div>
      </div>
    </div>
  </header>

  {#if loading}
    <div class="folio-card" role="status">Loading Itihasa Daily plate &amp; SRS queue...</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else}
    <div class="daily-grid">
      <!-- Left Column: Daily Plate Puzzle -->
      {#if currentPuzzle}
        <article class="folio-card puzzle-panel" aria-label="Daily Archival Plate Puzzle">
          <div class="panel-top">
            <span class="brass-badge">Plate #{selectedPuzzleIdx + 1}</span>
            {#if currentPlateMeta}
              <span class="brass-badge">{currentPlateMeta.accession_id} • {currentPlateMeta.license}</span>
            {/if}
          </div>

          <h2>{currentPuzzle.title}</h2>

          <figure class="plate-frame">
            <img
              src={plateImageUrl(currentPuzzle.plateId)}
              alt={currentPlateMeta?.alt_text ?? currentPuzzle.title}
            />
            {#if currentPlateMeta}
              <figcaption>
                {currentPlateMeta.attribution}
              </figcaption>
            {/if}
          </figure>

          <!-- Non-Punitive Hints -->
          <div class="hints-box">
            <div class="hints-bar">
              <strong>Archival Clues ({revealedHintsCount}/{currentPuzzle.hints.length})</strong>
              {#if revealedHintsCount < currentPuzzle.hints.length}
                <button type="button" class="btn-secondary kbd-btn" onclick={revealNextHint}>
                  Reveal Hint {revealedHintsCount + 1} (No Penalty)
                </button>
              {/if}
            </div>
            {#if revealedHintsCount > 0}
              <ul class="hints-list">
                {#each currentPuzzle.hints.slice(0, revealedHintsCount) as hint, hi (hi)}
                  <li>{hint}</li>
                {/each}
              </ul>
            {/if}
          </div>

          <!-- Step 1: Era Slider -->
          <div class="guess-block">
            <div class="slider-header">
              <label for="era-year-slider"><strong>1. Estimate Era / Year:</strong></label>
              <span class="year-readout">{formatYear(guessYear)}</span>
            </div>
            <input
              id="era-year-slider"
              type="range"
              min="-3400"
              max="1950"
              step="25"
              disabled={puzzleSubmitted}
              bind:value={guessYear}
            />
            <div class="preset-row">
              {#each ERA_PRESETS as preset (preset.label)}
                <button
                  type="button"
                  class="preset-chip"
                  disabled={puzzleSubmitted}
                  onclick={() => (guessYear = preset.year)}
                >
                  {preset.label}
                </button>
              {/each}
            </div>
          </div>

          <!-- Step 2: Site / Region Selection -->
          <fieldset class="guess-block options-fieldset" disabled={puzzleSubmitted}>
            <legend><strong>2. Identify Site / Origin:</strong></legend>
            <div class="options-grid">
              {#each currentPuzzle.options ?? [currentPuzzle.answer] as opt (opt)}
                <label class="option-card" class:selected-opt={selectedRegionOption === opt}>
                  <input
                    type="radio"
                    name="daily-region-option"
                    value={opt}
                    bind:group={selectedRegionOption}
                  />
                  <span>{opt}</span>
                </label>
              {/each}
            </div>
          </fieldset>

          {#if !puzzleSubmitted}
            <button
              type="button"
              class="btn-primary"
              disabled={!selectedRegionOption}
              onclick={submitDailyPuzzle}
            >
              Lock Daily Deduction
            </button>
          {:else if puzzleEval}
            <div class="result-panel">
              <div class="result-badges">
                <span class="brass-badge">
                  Era: {puzzleEval.eraStatus === 'exact' ? '🟩 Exact' : puzzleEval.eraStatus === 'close' ? '🟨 Close' : '⬜ Distant'} (Actual: {formatYear(currentPuzzle.year)}, Δ {puzzleEval.yearDelta} yrs)
                </span>
                <span class="brass-badge">
                  Site: {puzzleEval.regionCorrect ? '🟩 Correct' : '⬜ Missed'} ({currentPuzzle.answer})
                </span>
              </div>
              <p><strong>Historical Context:</strong> {currentPuzzle.explanation}</p>
              <p class="coord-note">
                Region: {currentPuzzle.region} • Coordinates: {currentPuzzle.coordinates[1].toFixed(2)}°N, {currentPuzzle.coordinates[0].toFixed(2)}°E
              </p>
              {#if museumUnlockedNow}
                <p class="unlock-msg">
                  ✓ Plate unlocked in Sangrahalaya!
                  <a href={routeHref({ name: 'museum' })}>Open Museum Vault →</a>
                </p>
              {/if}
            </div>
          {/if}
        </article>
      {/if}

      <!-- Right Column: 3 Spaced-Retrieval Flashcards + Emoji Scorecard -->
      <div class="side-column">
        <section class="folio-card srs-panel" aria-label="Spaced Retrieval Flashcards">
          <div class="panel-top">
            <span class="brass-badge">
              {dueCount > 0 ? `${dueCount} Due in SRS Queue` : 'Fresh Practice Draw (1–3–7–21d)'}
            </span>
            <span class="brass-badge">
              Score: {srsSummary.correct}/{srsSummary.total}
              {#if settings.challengeMode === 'cuet_upsc'}
                • Net {srsSummary.netScore} (+5/−1)
              {/if}
            </span>
          </div>

          <h2>3 Spaced-Retrieval Cards</h2>

          {#if settings.challengeMode === 'cuet_upsc'}
            <div class="advisory-banner rigor-note">
              <strong>CUET 314 / UPSC Negative-Marking Awareness:</strong> Correct = +5, Incorrect = −1, Unattempted Skip = 0. Practice skipping uncertain traps!
            </div>
          {/if}

          <div class="cards-stack">
            {#each drawnFlashcards as item, idx (item.card.id)}
              {@const state = cardAnswers[item.card.id]}
              <div class="srs-card">
                <div class="srs-card-meta">
                  <span class="brass-badge">Card {idx + 1} • {item.card.questionType.replace('_', ' ')}</span>
                  <span class="chapter-tag">{item.chapterTitle}</span>
                </div>
                <p class="srs-prompt">{item.card.prompt}</p>

                <div class="srs-options">
                  {#each item.card.options ?? [item.card.answer] as opt (opt)}
                    <button
                      type="button"
                      class="srs-opt-btn"
                      class:opt-correct={state && opt === item.card.answer}
                      class:opt-wrong={state && state.selected === opt && !state.isCorrect}
                      disabled={Boolean(state)}
                      onclick={() => answerFlashcard(item, opt, false)}
                    >
                      {opt}
                    </button>
                  {/each}
                  {#if settings.challengeMode === 'cuet_upsc' && !state}
                    <button
                      type="button"
                      class="btn-secondary kbd-btn"
                      onclick={() => answerFlashcard(item, null, true)}
                    >
                      Skip Question (0 Penalty)
                    </button>
                  {/if}
                </div>

                {#if state}
                  <div class="srs-feedback">
                    <strong>
                      {#if state.isCorrect}
                        ✓ Verified
                      {:else if state.skipped}
                        ↷ Skipped (Negative mark avoided)
                      {:else}
                        ✕ Correct Answer: {item.card.answer}
                      {/if}
                    </strong>
                    <p>{item.card.explanation}</p>
                    {#if state.nextIntervalDays}
                      <span class="brass-badge">
                        Next SRS Review: {state.nextIntervalDays} day{state.nextIntervalDays > 1 ? 's' : ''}
                      </span>
                    {/if}
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </section>

        <!-- Spoiler-Free Emoji Scorecard -->
        <section class="folio-card scorecard-panel" aria-label="Spoiler-Free Daily Scorecard">
          <h2>Spoiler-Free Scorecard</h2>
          <p class="scorecard-desc">
            Zero spoilers, zero PII — ready for WhatsApp or Telegram study groups.
          </p>
          <pre class="scorecard-preview">{scorecardText}</pre>
          <div class="scorecard-actions">
            <button type="button" class="btn-primary" onclick={copyScorecard}>
              {copiedScorecard ? '✓ Copied to Clipboard' : 'Copy Scorecard'}
            </button>
          </div>
          {#if copyFallbackVisible}
            <textarea
              class="copy-fallback"
              readonly
              rows="5"
              value={scorecardText}
              aria-label="Selectable scorecard text"
            ></textarea>
          {/if}
        </section>
      </div>
    </div>
  {/if}
</section>

<style>
  .daily-engine {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .header-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  .subtitle {
    margin: 0.2rem 0 0;
    color: var(--ink-secondary);
  }

  .header-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .puzzle-picker {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .puzzle-picker select {
    min-height: 38px;
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background: var(--bg-card);
    color: var(--ink-primary);
    max-width: 240px;
  }

  .challenge-toggle {
    display: flex;
    gap: 0.4rem;
  }

  .kbd-btn {
    min-height: 38px;
    padding: 0.35rem 0.75rem;
    font-size: 0.86rem;
  }

  .daily-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 1.1rem;
    align-items: start;
  }

  @media (max-width: 920px) {
    .daily-grid {
      grid-template-columns: 1fr;
    }
  }

  .puzzle-panel,
  .srs-panel,
  .scorecard-panel {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .side-column {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .panel-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.4rem;
  }

  .plate-frame {
    margin: 0;
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.65rem;
  }

  .plate-frame img {
    width: 100%;
    max-height: 320px;
    object-fit: contain;
    display: block;
    margin-inline: auto;
  }

  .plate-frame figcaption {
    margin-top: 0.45rem;
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .hints-box {
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.8rem;
  }

  .hints-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }

  .hints-list {
    margin: 0.55rem 0 0;
    padding-inline-start: 1.2rem;
    font-size: 0.9rem;
  }

  .guess-block {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    border: 0;
    padding: 0;
    margin: 0;
  }

  .slider-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .year-readout {
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 1.05rem;
    color: var(--brand-indigo);
  }

  .guess-block input[type='range'] {
    width: 100%;
    accent-color: var(--brand-indigo);
  }

  .preset-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .preset-chip {
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: 999px;
    padding: 0.2rem 0.6rem;
    font-size: 0.78rem;
    color: var(--ink-primary);
    cursor: pointer;
  }

  .options-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 0.5rem;
  }

  .option-card {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.55rem 0.7rem;
    min-height: 44px;
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 0.92rem;
  }

  .option-card.selected-opt {
    border-color: var(--brand-indigo);
    border-inline-start: 4px solid var(--brand-indigo);
    font-weight: 600;
  }

  .result-panel {
    background: var(--bg-folio);
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .result-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .coord-note,
  .unlock-msg {
    margin: 0;
    font-size: 0.86rem;
    color: var(--ink-secondary);
  }

  .unlock-msg {
    color: var(--accent-emerald);
    font-weight: 600;
  }

  .rigor-note {
    padding: 0.65rem 0.85rem;
    font-size: 0.88rem;
  }

  .cards-stack {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .srs-card {
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .srs-card-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.4rem;
  }

  .chapter-tag {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .srs-prompt {
    margin: 0;
    font-weight: 600;
    white-space: pre-line;
  }

  .srs-options {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .srs-opt-btn {
    text-align: start;
    padding: 0.55rem 0.75rem;
    min-height: 42px;
    background: var(--bg-card);
    color: var(--ink-primary);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 0.9rem;
  }

  .srs-opt-btn:hover:not(:disabled) {
    border-color: var(--brand-indigo);
  }

  .srs-opt-btn.opt-correct {
    border-color: var(--accent-emerald);
    border-inline-start: 4px solid var(--accent-emerald);
    font-weight: 600;
  }

  .srs-opt-btn.opt-wrong {
    border-color: var(--accent-terracotta);
    border-inline-start: 4px solid var(--accent-terracotta);
  }

  .srs-feedback {
    background: var(--bg-card);
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.75rem;
    font-size: 0.88rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .srs-feedback p {
    margin: 0;
  }

  .scorecard-desc {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.9rem;
  }

  .scorecard-preview {
    margin: 0;
    padding: 0.75rem;
    background: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    font-size: 0.86rem;
    white-space: pre-wrap;
  }

  .copy-fallback {
    width: 100%;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    padding: 0.5rem;
  }
</style>
