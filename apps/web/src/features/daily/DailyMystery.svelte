<script lang="ts">
  import {
    loadAllPlayableUnitsSummary,
    loadChapterMeta,
    loadChapterRetrievalCards,
    loadDailyManifest,
    loadMediaManifest,
    plateImageUrl,
  } from '../../core/curriculum/loader';
  import type {
    DailyManifest,
    DailyPuzzle,
    MediaPlate,
    SRSItem,
  } from '../../core/curriculum/schemas';
  import { playChime } from '../../core/media/audio';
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
  import type { Component } from 'svelte';
  import TopoMapCanvas from '../../ui/TopoMapCanvas.svelte';

  const CLUE_STEPS = [
    { step: 1, label: 'Plate' },
    { step: 2, label: 'Map' },
    { step: 3, label: 'Source' },
    { step: 4, label: 'Era' },
    { step: 5, label: 'Site' },
  ] as const;

  const ERA_BANDS = [
    { id: 'bronze', label: 'Bronze Age Urbanism (c. 3500–1900 BCE)', min: -4000, max: -1500 },
    { id: 'early-historic', label: 'Empires, Epigraphy & Stupas (c. 600 BCE–300 CE)', min: -1499, max: 600 },
    { id: 'medieval', label: 'Regional Kingdoms & Swarajya (c. 600–1750 CE)', min: 601, max: 1750 },
    { id: 'modern', label: 'Print, Reform & Mass Nationalism (1750–1947 CE)', min: 1751, max: 2000 },
  ] as const;

  type EraBandId = (typeof ERA_BANDS)[number]['id'];

  let loading = $state(true);
  let loadError = $state<string | null>(null);
  let manifest = $state<DailyManifest | null>(null);
  let platesById = $state<Record<string, MediaPlate>>({});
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

  // 3-card Daily SM-2 Bonus Sprint
  let dueItems = $state<SRSItem[]>([]);
  let sprintCards = $state<AnyChallengeCard[]>([]);
  let sprintActive = $state(false);
  let sprintIdx = $state(0);
  let sprintScore = $state(0);
  let sprintDone = $state(false);
  let sprintFeedback = $state<ChallengeOutcome | null>(null);
  let ActiveSprintGame = $state<Component<GameComponentProps<any>> | null>(null);

  $effect(() => {
    const profileId = settings.activeProfileId;
    let cancelled = false;
    loading = true;
    loadError = null;

    Promise.all([loadDailyManifest(), loadMediaManifest(), getDueSRSItems(profileId)])
      .then(([dailyData, mediaData, due]) => {
        if (cancelled) return;
        manifest = dailyData;
        const map: Record<string, MediaPlate> = {};
        for (const p of mediaData.plates) map[p.id] = p;
        platesById = map;
        dueItems = due;

        if (dailyData.puzzles.length > 0) {
          selectedIdx = Math.floor(Date.now() / 86_400_000) % dailyData.puzzles.length;
        }
        loading = false;
      })
      .catch((err) => {
        if (cancelled) return;
        loadError = err instanceof Error ? err.message : 'Could not load Daily Mystery.';
        loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  const puzzle = $derived<DailyPuzzle | null>(
    manifest && manifest.puzzles.length > 0
      ? (manifest.puzzles[selectedIdx] ?? manifest.puzzles[0])
      : null,
  );

  const plateMeta = $derived<MediaPlate | null>(
    puzzle ? (platesById[puzzle.plateId] ?? null) : null,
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
    selectedIdx = nextIdx;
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
    return `Open Itihasa Daily #${selectedIdx + 1}\n${clueIcons} ${resultIcons}\nScore: ${earnedPoints}/500`;
  });

  async function copyShareGrid() {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      copiedShare = true;
      shareFallback = false;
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
    const candidates: RestorationCandidate[] = [];
    for (const u of units.slice(0, 4)) {
      try {
        const [meta, rc] = await Promise.all([
          loadChapterMeta(u.grade, u.slug),
          loadChapterRetrievalCards(u.grade, u.slug),
        ]);
        for (const card of rc.cards) {
          candidates.push({
            card,
            meta,
            srs: dueItems.find((d) => d.cardId === card.id),
          });
        }
      } catch {
        // Skip unreadable chapter pack cleanly.
      }
    }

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
      <span class="brass-badge">5-Clue Historical Deduction</span>
      <h1 id="daily-mystery-heading">Itihasa Daily Mystery</h1>
      <p class="subtitle">
        Deduce the archival relic and its century with as few clues as possible (max 500 pts).
      </p>
    </div>

    {#if manifest && manifest.puzzles.length > 1}
      <div class="puzzle-switcher">
        <label for="daily-puzzle-select">Archive Day:</label>
        <select
          id="daily-puzzle-select"
          value={selectedIdx}
          onchange={(e) => resetPuzzleState(Number((e.currentTarget as HTMLSelectElement).value))}
        >
          {#each manifest.puzzles as p, idx (p.id)}
            <option value={idx}>Day {idx + 1}: {p.title}</option>
          {/each}
        </select>
      </div>
    {/if}
  </header>

  {#if loading}
    <div class="folio-card" role="status">Loading today's archival mystery…</div>
  {:else if loadError}
    <div class="advisory-banner" role="alert">{loadError}</div>
  {:else if puzzle}
    <div class="mystery-grid">
      <div class="clues-column">
        <div class="clue-bar folio-card">
          <div class="clue-bar-top">
            <div class="clue-status">
              <strong>Clues Revealed: {revealedClues} / 5</strong>
              <span class="score-pill">{solved ? `Scored ${earnedPoints}/500` : `Potential: ${potentialPoints} pts`}</span>
            </div>

            {#if !solved && revealedClues < 5}
              <button type="button" class="btn-secondary" onclick={revealNextClue}>
                Reveal Clue {revealedClues + 1} (−80 pts)
              </button>
            {/if}
          </div>

          <ol class="clue-pips" aria-label="Clue progression">
            {#each CLUE_STEPS as item (item.step)}
              {@const revealed = item.step <= revealedClues}
              {@const current = item.step === revealedClues}
              <li
                class="clue-pip"
                class:is-revealed={revealed}
                class:is-current={current}
                aria-current={current ? 'step' : undefined}
              >
                <span class="pip-num">{item.step}</span>
                <span class="pip-label">{item.label}</span>
              </li>
            {/each}
          </ol>
        </div>

        <!-- Clue 1: Blurred SVG Plate -->
        <article class="folio-card clue-card reveal-up">
          <div class="clue-title-row">
            <span class="brass-badge">Clue 1 · Visual Plate</span>
            {#if !solved}
              <span class="muted-note">Silhouetted until solved</span>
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
          <article class="folio-card clue-card reveal-up">
            <div class="clue-title-row">
              <span class="brass-badge">Clue 2 · Regional Heat-Ring</span>
              <span class="muted-note">Probable provenance radius</span>
            </div>
            <TopoMapCanvas
              basemap={basemapForPuzzle}
              heatRing={{
                lon: puzzle.coordinates[0],
                lat: puzzle.coordinates[1],
                radiusKm: basemapForPuzzle === 'world-trade-routes' ? 420 : 280,
                label: 'Provenance search zone',
              }}
              guessPin={solved ? { lon: puzzle.coordinates[0], lat: puzzle.coordinates[1], verdict: 'exact' } : null}
            />
          </article>
        {/if}

        <!-- Clue 3: Primary Source Hint -->
        {#if revealedClues >= 3}
          <article class="folio-card clue-card reveal-up">
            <span class="brass-badge">Clue 3 · Primary Source Clue</span>
            <p class="clue-copy">{puzzle.hints[0] ?? puzzle.title}</p>
          </article>
        {/if}

        <!-- Clue 4: Century Band & Region -->
        {#if revealedClues >= 4}
          <article class="folio-card clue-card reveal-up">
            <span class="brass-badge">Clue 4 · Century Band & Region</span>
            <p class="clue-copy"><strong>{puzzle.eraLabel}</strong> — {puzzle.region}</p>
          </article>
        {/if}

        <!-- Clue 5: Key Site / Figure Hint -->
        {#if revealedClues >= 5}
          <article class="folio-card clue-card reveal-up">
            <span class="brass-badge">Clue 5 · Key Site & Context</span>
            <p class="clue-copy">{puzzle.hints[1] ?? puzzle.hints[2] ?? puzzle.title}</p>
          </article>
        {/if}
      </div>

      <aside class="guess-column">
        <div class="folio-card guess-box">
          <h2>Identify the Relic</h2>

          <fieldset class="guess-fieldset" disabled={solved}>
            <legend>1. Select Site / Relic</legend>
            <div class="option-grid">
              {#each puzzleOptions as opt (opt)}
                <button
                  type="button"
                  class="guess-chip"
                  class:is-chosen={selectedOption === opt}
                  aria-pressed={selectedOption === opt}
                  onclick={() => { selectedOption = opt; playChime('tap'); }}
                >
                  {opt}
                </button>
              {/each}
            </div>
          </fieldset>

          <fieldset class="guess-fieldset" disabled={solved}>
            <legend>2. Confirm Century / Era Band</legend>
            <div class="era-stack">
              {#each ERA_BANDS as band (band.id)}
                <button
                  type="button"
                  class="guess-chip"
                  class:is-chosen={selectedEraId === band.id}
                  aria-pressed={selectedEraId === band.id}
                  onclick={() => { selectedEraId = band.id; playChime('tap'); }}
                >
                  {band.label}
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
              Lock Daily Deduction
            </button>
          {:else}
            <div class="result-card" role="status">
              <h3>{siteCorrect && eraCorrect ? 'Exact Archival Match!' : `Answer: ${puzzle.answer}`}</h3>
              <p class="result-meta">
                {puzzle.eraLabel} · {puzzle.region} · <strong>{earnedPoints}/500 pts</strong>
              </p>
              <p>{puzzle.explanation}</p>
              {#if unlockedRelicNow}
                <p class="unlock-pill">🏺 Unlocked in Sangrahalaya ({plateMeta?.accession_id ?? puzzle.plateId})</p>
              {/if}

              <div class="share-box">
                <pre class="emoji-grid">{shareText}</pre>
                <button type="button" class="btn-secondary" onclick={copyShareGrid}>
                  {copiedShare ? 'Copied Scorecard ✓' : 'Copy Shareable Grid'}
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
              <span class="brass-badge">SM-2 Retrieval Bonus</span>
              <h3>3-Card Daily Sprint</h3>
            </div>
            <span class="muted-note">{dueItems.length} due</span>
          </div>

          {#if !sprintActive}
            <p class="muted-note">
              Sharpen long-term recall across chapters and refresh due SM-2 intervals.
            </p>
            <button type="button" class="btn-primary" onclick={startBonusSprint}>
              Start 3-Card SM-2 Bonus Sprint
            </button>
          {:else if sprintDone}
            <p class="result-meta" role="status">
              Sprint complete! {sprintScore}/{sprintCards.length} accurate · SM-2 intervals updated.
            </p>
            <button type="button" class="btn-secondary" onclick={() => { sprintActive = false; }}>
              Close Sprint
            </button>
          {:else if sprintCards[sprintIdx]}
            <p class="muted-note">Card {sprintIdx + 1} of {sprintCards.length}</p>
            {#if ActiveSprintGame}
              <ActiveSprintGame
                card={sprintCards[sprintIdx]}
                lens={settings.learningMode}
                onComplete={handleSprintOutcome}
              />
            {:else}
              <p role="status">Loading challenge…</p>
            {/if}

            {#if sprintFeedback}
              <div class="sprint-feedback" role="status">
                <strong>{sprintFeedback.correct ? 'Insight Confirmed' : 'Revision Note'}</strong>
                <p>{sprintFeedback.takeaway}</p>
                <button type="button" class="btn-primary" onclick={nextSprintCard}>
                  {sprintIdx + 1 >= sprintCards.length ? 'Finish Sprint' : 'Next Card →'}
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
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.88rem;
    font-weight: 700;
    min-width: 0;
    max-width: 100%;
  }

  .puzzle-switcher select {
    min-height: 40px;
    min-width: 0;
    max-width: 100%;
    flex: 1 1 200px;
    padding: 0.35rem 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-brass);
    background: var(--bg-folio);
    color: var(--ink-primary);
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
    padding: 0.34rem 0.25rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-folio);
    color: var(--ink-muted);
    font-size: 0.72rem;
    font-weight: 700;
    transition: background-color var(--transition-fast), border-color var(--transition-fast),
      color var(--transition-fast);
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
      padding: 0.3rem 0.15rem;
      font-size: 0.66rem;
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
    transition: filter 380ms ease;
  }

  .mystery-plate.is-blurred {
    filter: blur(10px) contrast(1.3);
  }

  .clue-copy {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.02rem;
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
    color: var(--accent-emerald);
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
