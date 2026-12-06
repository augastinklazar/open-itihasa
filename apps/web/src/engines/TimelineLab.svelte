<script lang="ts">
  import { computeSrsSchedule } from '../lib/assessment';
  import { playChime } from '../lib/audio';
  import { getChapterSRSItems, upsertSRSItem } from '../lib/db';
  import { settings } from '../lib/settings.svelte';
  import type {
    ChapterMeta,
    ContinuityCard,
    MotifMatch,
    RetrievalCard,
    RetrievalCardsData,
    SRSItem,
    TimelineData,
    TimelineEvent,
  } from '../lib/types';

  interface Props {
    chapterMeta: ChapterMeta;
    timelineData: TimelineData;
    retrievalData?: RetrievalCardsData;
    onProgress?: (update: { accuracy: number }) => void;
  }

  type LabTab = 'chronology' | 'motifs' | 'continuity_retrieval';

  let { chapterMeta, timelineData, retrievalData, onProgress }: Props = $props();

  let activeTab = $state<LabTab>('chronology');

  // Tab 1: Chronology Sequencing
  let orderedEvents = $state<TimelineEvent[]>([]);
  let draggedIndex = $state<number | null>(null);
  let dragOverIndex = $state<number | null>(null);
  let chronologyChecked = $state(false);
  let chronologyAccuracy = $state(0);

  // Tab 2: Architectural Motif Matcher
  let shuffledRightMotifs = $state<MotifMatch[]>([]);
  let selectedLeftId = $state<string | null>(null);
  let selectedRightId = $state<string | null>(null);
  let solvedMotifIds = $state<Record<string, boolean>>({});
  let motifFeedback = $state<{ ok: boolean; text: string } | null>(null);
  let motifAttempts = $state(0);
  let motifCorrectAttempts = $state(0);

  // Tab 3: Continuity vs. Change + Active Retrieval
  let continuityAnswers = $state<Record<string, 'continuity' | 'change'>>({});
  let continuitySolvedIds = $state<Record<string, boolean>>({});
  let continuityFirstTryCorrect = $state<Record<string, boolean>>({});
  let continuityTriedWrong = $state<Record<string, boolean>>({});

  let includeCuetInStandard = $state(false);
  let retrievalSelected = $state<Record<string, string>>({});
  let retrievalSolvedIds = $state<Record<string, boolean>>({});
  let retrievalWrongIds = $state<Record<string, boolean>>({});
  let srsByCardId = $state<Record<string, SRSItem>>({});

  const canonicalEvents = $derived(
    [...(timelineData.events ?? [])].sort((a, b) => a.year - b.year),
  );
  const motifMatches = $derived(timelineData.motifMatches ?? []);
  const continuityCards = $derived(timelineData.continuityCards ?? []);
  const allRetrievalCards = $derived(retrievalData?.cards ?? []);

  const visibleRetrievalCards = $derived.by(() => {
    if (allRetrievalCards.length === 0) return [];
    if (settings.challengeMode === 'cuet_upsc' || includeCuetInStandard) {
      return [...allRetrievalCards].sort((a, b) => {
        if (settings.challengeMode === 'cuet_upsc') {
          if (a.difficulty === b.difficulty) return 0;
          return a.difficulty === 'cuet_upsc' ? -1 : 1;
        }
        return 0;
      });
    }
    const standardOnly = allRetrievalCards.filter((c) => c.difficulty === 'standard');
    return standardOnly.length > 0 ? standardOnly : allRetrievalCards;
  });

  const hiddenCuetCount = $derived(
    settings.challengeMode === 'standard' && !includeCuetInStandard
      ? allRetrievalCards.filter((c) => c.difficulty === 'cuet_upsc').length
      : 0,
  );

  const chronologyFullySolved = $derived(
    chronologyChecked &&
      orderedEvents.length > 0 &&
      orderedEvents.every((ev, idx) => canonicalEvents[idx]?.id === ev.id),
  );

  function shuffleDifferent<T>(items: readonly T[], sameOrderCheck: (a: T, b: T) => boolean): T[] {
    const copy = [...items];
    if (copy.length <= 1) return copy;
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    const unchanged = copy.every((item, idx) => sameOrderCheck(item, items[idx]));
    if (unchanged) {
      const first = copy[0];
      copy[0] = copy[1];
      copy[1] = first;
    }
    return copy;
  }

  function resetAllState(): void {
    const sorted = [...(timelineData.events ?? [])].sort((a, b) => a.year - b.year);
    orderedEvents = shuffleDifferent(sorted, (a, b) => a.id === b.id);
    draggedIndex = null;
    dragOverIndex = null;
    chronologyChecked = false;
    chronologyAccuracy = 0;

    const motifs = timelineData.motifMatches ?? [];
    shuffledRightMotifs = shuffleDifferent(motifs, (a, b) => a.id === b.id);
    selectedLeftId = null;
    selectedRightId = null;
    solvedMotifIds = {};
    motifFeedback = null;
    motifAttempts = 0;
    motifCorrectAttempts = 0;

    continuityAnswers = {};
    continuitySolvedIds = {};
    continuityFirstTryCorrect = {};
    continuityTriedWrong = {};

    retrievalSelected = {};
    retrievalSolvedIds = {};
    retrievalWrongIds = {};
    activeTab = 'chronology';
  }

  async function loadSrsState(): Promise<void> {
    try {
      const items = await getChapterSRSItems(settings.activeProfileId, chapterMeta.id);
      const map: Record<string, SRSItem> = {};
      for (const item of items) {
        map[item.cardId] = item;
      }
      srsByCardId = map;
    } catch {
      srsByCardId = {};
    }
  }

  let lastInitKey = '';
  $effect(() => {
    const key = `${chapterMeta.id}::${timelineData.chapterId}::${settings.activeProfileId}`;
    if (key !== lastInitKey) {
      lastInitKey = key;
      resetAllState();
      void loadSrsState();
    }
  });

  function emitOverallAccuracy(): void {
    const scores: number[] = [];

    if (orderedEvents.length > 0 && chronologyChecked) {
      scores.push(chronologyAccuracy);
    }

    if (motifMatches.length > 0 && motifAttempts > 0) {
      const solvedCount = motifMatches.filter((m) => solvedMotifIds[m.id]).length;
      const pct = Math.round((solvedCount / motifMatches.length) * 100);
      scores.push(pct);
    }

    if (continuityCards.length > 0 && Object.keys(continuitySolvedIds).length > 0) {
      const solvedCount = continuityCards.filter((c) => continuitySolvedIds[c.id]).length;
      scores.push(Math.round((solvedCount / continuityCards.length) * 100));
    }

    if (allRetrievalCards.length > 0 && Object.keys(retrievalSolvedIds).length > 0) {
      const solvedCount = allRetrievalCards.filter((c) => retrievalSolvedIds[c.id]).length;
      scores.push(Math.round((solvedCount / allRetrievalCards.length) * 100));
    }

    if (scores.length === 0) return;
    const avg = Math.round(scores.reduce((s, n) => s + n, 0) / scores.length);
    onProgress?.({ accuracy: Math.max(0, Math.min(100, avg)) });
  }

  // Chronology Handlers
  function moveEvent(index: number, delta: -1 | 1): void {
    const target = index + delta;
    if (target < 0 || target >= orderedEvents.length) return;
    const next = [...orderedEvents];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    orderedEvents = next;
    chronologyChecked = false;
    playChime('tap', settings.sfxVolume);
  }

  function handleDragStart(index: number, event: DragEvent): void {
    draggedIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  function handleDragOver(index: number, event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    dragOverIndex = index;
  }

  function handleDrop(targetIndex: number, event: DragEvent): void {
    event.preventDefault();
    const sourceIndex = draggedIndex;
    draggedIndex = null;
    dragOverIndex = null;
    if (sourceIndex === null || sourceIndex === targetIndex) return;

    const next = [...orderedEvents];
    const [moved] = next.splice(sourceIndex, 1);
    next.splice(targetIndex, 0, moved);
    orderedEvents = next;
    chronologyChecked = false;
    playChime('tap', settings.sfxVolume);
  }

  function handleDragEnd(): void {
    draggedIndex = null;
    dragOverIndex = null;
  }

  function checkChronology(): void {
    if (orderedEvents.length === 0) return;
    let matches = 0;
    for (let i = 0; i < orderedEvents.length; i++) {
      if (orderedEvents[i].id === canonicalEvents[i]?.id) {
        matches++;
      }
    }
    chronologyAccuracy = Math.round((matches / orderedEvents.length) * 100);
    chronologyChecked = true;

    if (matches === orderedEvents.length) {
      playChime('corroborate', settings.sfxVolume);
    } else {
      playChime('discover', settings.sfxVolume);
    }
    emitOverallAccuracy();
  }

  function reshuffleChronology(): void {
    orderedEvents = shuffleDifferent(canonicalEvents, (a, b) => a.id === b.id);
    chronologyChecked = false;
    chronologyAccuracy = 0;
    playChime('tap', settings.sfxVolume);
  }

  function slotHint(event: TimelineEvent, index: number): 'exact' | 'earlier' | 'later' {
    const targetIdx = canonicalEvents.findIndex((c) => c.id === event.id);
    if (targetIdx === index) return 'exact';
    return targetIdx < index ? 'earlier' : 'later';
  }

  // Motif Matcher Handlers
  function tryPairMotif(leftId: string, rightId: string): void {
    motifAttempts += 1;
    if (leftId === rightId) {
      motifCorrectAttempts += 1;
      solvedMotifIds = { ...solvedMotifIds, [leftId]: true };
      const match = motifMatches.find((m) => m.id === leftId);
      motifFeedback = {
        ok: true,
        text: match
          ? `${match.eraLabel}: ${match.explanation}`
          : 'Correct archival pairing!',
      };
      selectedLeftId = null;
      selectedRightId = null;
      playChime('corroborate', settings.sfxVolume);
      emitOverallAccuracy();
    } else {
      motifFeedback = {
        ok: false,
        text: 'Revision Shield (No penalty): Those two entries do not match. Compare the era and function clues and try again.',
      };
      selectedLeftId = null;
      selectedRightId = null;
      playChime('error', settings.sfxVolume);
      emitOverallAccuracy();
    }
  }

  function selectMotifLeft(id: string): void {
    if (solvedMotifIds[id]) return;
    if (selectedRightId) {
      tryPairMotif(id, selectedRightId);
    } else {
      selectedLeftId = selectedLeftId === id ? null : id;
      playChime('tap', settings.sfxVolume);
    }
  }

  function selectMotifRight(id: string): void {
    if (solvedMotifIds[id]) return;
    if (selectedLeftId) {
      tryPairMotif(selectedLeftId, id);
    } else {
      selectedRightId = selectedRightId === id ? null : id;
      playChime('tap', settings.sfxVolume);
    }
  }

  // Continuity vs Change Handlers
  function classifyContinuity(
    card: ContinuityCard,
    pick: 'continuity' | 'change',
  ): void {
    continuityAnswers = { ...continuityAnswers, [card.id]: pick };
    const isCorrect = pick === card.classification;

    if (isCorrect) {
      if (!continuitySolvedIds[card.id]) {
        continuitySolvedIds = { ...continuitySolvedIds, [card.id]: true };
        if (!continuityTriedWrong[card.id]) {
          continuityFirstTryCorrect = { ...continuityFirstTryCorrect, [card.id]: true };
        }
      }
      playChime('corroborate', settings.sfxVolume);
      emitOverallAccuracy();
    } else {
      continuityTriedWrong = { ...continuityTriedWrong, [card.id]: true };
      playChime('error', settings.sfxVolume);
    }
  }

  // Active Retrieval + SRS Handlers
  async function answerRetrieval(card: RetrievalCard, choice: string): Promise<void> {
    retrievalSelected = { ...retrievalSelected, [card.id]: choice };
    const isCorrect = choice === card.answer;
    const prevSrs = srsByCardId[card.id];

    if (isCorrect) {
      const hadWrongBefore = Boolean(retrievalWrongIds[card.id]);
      const quality: 3 | 5 = hadWrongBefore ? 3 : 5;
      retrievalSolvedIds = { ...retrievalSolvedIds, [card.id]: true };
      playChime('corroborate', settings.sfxVolume);

      const scheduled = computeSrsSchedule(
        prevSrs,
        quality,
        settings.activeProfileId,
        card.id,
        chapterMeta.id,
      );
      const saved = await upsertSRSItem(scheduled);
      srsByCardId = { ...srsByCardId, [card.id]: saved };
      emitOverallAccuracy();
    } else {
      retrievalWrongIds = { ...retrievalWrongIds, [card.id]: true };
      playChime('error', settings.sfxVolume);

      const scheduled = computeSrsSchedule(
        prevSrs,
        2,
        settings.activeProfileId,
        card.id,
        chapterMeta.id,
      );
      const saved = await upsertSRSItem(scheduled);
      srsByCardId = { ...srsByCardId, [card.id]: saved };
    }
  }

  function questionTypeLabel(qt: RetrievalCard['questionType']): string {
    switch (qt) {
      case 'assertion_reason':
        return 'Assertion–Reason';
      case 'chronology':
        return 'Chronology';
      case 'source_inference':
        return 'Source Inference';
      case 'map_identification':
        return 'Map ID';
      default:
        return 'Active Recall';
    }
  }
</script>

<section class="timeline-lab" aria-label="Chronology, Continuity & Active Retrieval Lab">
  <header class="folio-card tl-header">
    <div class="tl-header-row">
      <div>
        <span class="brass-badge">Chronology &amp; Retrieval Lab</span>
        <h2 class="font-serif">{chapterMeta.title}</h2>
      </div>
      <div class="tl-tablist" role="tablist" aria-label="Timeline Lab Activities">
        <button
          type="button"
          role="tab"
          class="btn-secondary tl-tab-btn"
          class:is-active={activeTab === 'chronology'}
          aria-selected={activeTab === 'chronology'}
          onclick={() => (activeTab = 'chronology')}
        >
          1. Chronology Sequencing
        </button>
        {#if motifMatches.length > 0}
          <button
            type="button"
            role="tab"
            class="btn-secondary tl-tab-btn"
            class:is-active={activeTab === 'motifs'}
            aria-selected={activeTab === 'motifs'}
            onclick={() => (activeTab = 'motifs')}
          >
            2. Motif Matcher
          </button>
        {/if}
        <button
          type="button"
          role="tab"
          class="btn-secondary tl-tab-btn"
          class:is-active={activeTab === 'continuity_retrieval'}
          aria-selected={activeTab === 'continuity_retrieval'}
          onclick={() => (activeTab = 'continuity_retrieval')}
        >
          {motifMatches.length > 0 ? '3.' : '2.'} Continuity &amp; Retrieval
        </button>
      </div>
    </div>
  </header>

  {#if activeTab === 'chronology'}
    <section class="folio-card tl-section" aria-label="Chronology Sequencing">
      <div class="tl-section-head">
        <div>
          <h3 class="font-serif">Order Events from Earliest to Latest (BCE / CE)</h3>
          <p>
            Drag cards into sequence or use the keyboard-accessible <strong>Move Earlier ↑</strong>
            and <strong>Move Later ↓</strong> buttons, then check your chronology.
          </p>
        </div>
        <div class="tl-action-group">
          <button type="button" class="btn-primary" onclick={checkChronology}>
            Check Order
          </button>
          <button type="button" class="btn-secondary" onclick={reshuffleChronology}>
            Shuffle
          </button>
        </div>
      </div>

      {#if chronologyChecked}
        <div
          class="tl-status-banner"
          class:is-perfect={chronologyFullySolved}
          role="status"
          aria-live="polite"
        >
          <strong>
            {chronologyFullySolved
              ? `Exact Chronology Verified (${chronologyAccuracy}%) — Causes & Consequences Unlocked`
              : `Revision Shield (${chronologyAccuracy}% aligned) — Adjust cards marked Earlier ↑ or Later ↓ (No Penalty)`}
          </strong>
        </div>
      {/if}

      <ol class="tl-event-list">
        {#each orderedEvents as ev, idx (ev.id)}
          {@const hint = chronologyChecked ? slotHint(ev, idx) : null}
          <li
            class="tl-event-card"
            class:is-exact={hint === 'exact'}
            class:is-misplaced={hint === 'earlier' || hint === 'later'}
            class:is-drag-over={dragOverIndex === idx}
            draggable="true"
            ondragstart={(e) => handleDragStart(idx, e)}
            ondragover={(e) => handleDragOver(idx, e)}
            ondrop={(e) => handleDrop(idx, e)}
            ondragend={handleDragEnd}
          >
            <div class="tl-event-main">
              <div class="tl-event-badges">
                <span class="tl-slot-num">#{idx + 1}</span>
                {#if ev.region}
                  <span class="brass-badge">{ev.region}</span>
                {/if}
                {#if chronologyFullySolved || hint === 'exact'}
                  <span class="tl-year-pill">{ev.yearLabel}</span>
                {/if}
                {#if hint === 'exact'}
                  <span class="tl-hint-ok">✓ Correct Slot</span>
                {:else if hint === 'earlier'}
                  <span class="tl-hint-shift">↺ Move Earlier ↑</span>
                {:else if hint === 'later'}
                  <span class="tl-hint-shift">↺ Move Later ↓</span>
                {/if}
              </div>

              <h4 class="font-serif">{ev.title}</h4>
              <p class="tl-event-summary">{ev.summary}</p>

              {#if chronologyFullySolved || hint === 'exact'}
                {#if (ev.causes && ev.causes.length > 0) || (ev.consequences && ev.consequences.length > 0)}
                  <div class="tl-causal-box">
                    {#if ev.causes && ev.causes.length > 0}
                      <p><strong>Causes:</strong> {ev.causes.join('; ')}</p>
                    {/if}
                    {#if ev.consequences && ev.consequences.length > 0}
                      <p><strong>Consequences:</strong> {ev.consequences.join('; ')}</p>
                    {/if}
                  </div>
                {/if}
              {/if}
            </div>

            <div class="tl-reorder-controls" aria-label={`Reorder ${ev.title}`}>
              <button
                type="button"
                class="btn-secondary tl-move-btn"
                disabled={idx === 0}
                aria-label={`Move ${ev.title} earlier`}
                onclick={() => moveEvent(idx, -1)}
              >
                Move Earlier ↑
              </button>
              <button
                type="button"
                class="btn-secondary tl-move-btn"
                disabled={idx === orderedEvents.length - 1}
                aria-label={`Move ${ev.title} later`}
                onclick={() => moveEvent(idx, 1)}
              >
                Move Later ↓
              </button>
            </div>
          </li>
        {/each}
      </ol>
    </section>
  {:else if activeTab === 'motifs'}
    <section class="folio-card tl-section" aria-label="Architectural and Cultural Motif Matcher">
      <div class="tl-section-head">
        <div>
          <h3 class="font-serif">Architectural &amp; Historical Motif Matcher</h3>
          <p>
            Select an artifact, innovation, or session on the left, then pair it with its matching
            period, dynasty, or significance on the right.
          </p>
        </div>
        <div class="brass-badge">
          {Object.keys(solvedMotifIds).length} / {motifMatches.length} Paired
          {#if motifAttempts > 0}
            · {motifCorrectAttempts}/{motifAttempts} tries
          {/if}
        </div>
      </div>

      {#if motifFeedback}
        <div
          class="tl-status-banner"
          class:is-perfect={motifFeedback.ok}
          role="status"
          aria-live="polite"
        >
          <strong>{motifFeedback.text}</strong>
        </div>
      {/if}

      <div class="tl-motif-grid">
        <div class="tl-motif-col" role="group" aria-label="Motifs and Innovations">
          <h4 class="font-serif">Motif / Feature</h4>
          {#each motifMatches as item (item.id)}
            {@const isSolved = Boolean(solvedMotifIds[item.id])}
            <button
              type="button"
              class="tl-match-btn"
              class:is-selected={selectedLeftId === item.id}
              class:is-solved={isSolved}
              disabled={isSolved}
              aria-pressed={selectedLeftId === item.id}
              onclick={() => selectMotifLeft(item.id)}
            >
              <span class="tl-match-prompt">{item.prompt}</span>
              <span class="tl-match-main">{item.leftItem}</span>
              {#if isSolved}
                <span class="tl-hint-ok">✓ Paired ({item.eraLabel})</span>
              {/if}
            </button>
          {/each}
        </div>

        <div class="tl-motif-col" role="group" aria-label="Dynasties, Periods & Explanations">
          <h4 class="font-serif">Dynasty / Period / Purpose</h4>
          {#each shuffledRightMotifs as item (item.id)}
            {@const isSolved = Boolean(solvedMotifIds[item.id])}
            <button
              type="button"
              class="tl-match-btn"
              class:is-selected={selectedRightId === item.id}
              class:is-solved={isSolved}
              disabled={isSolved}
              aria-pressed={selectedRightId === item.id}
              onclick={() => selectMotifRight(item.id)}
            >
              <span class="tl-match-main">{item.rightItem}</span>
              {#if isSolved}
                <span class="tl-hint-ok">✓ {item.eraLabel}</span>
              {/if}
            </button>
          {/each}
        </div>
      </div>
    </section>
  {:else}
    <div class="tl-combined-tab">
      {#if continuityCards.length > 0}
        <section class="folio-card tl-section" aria-label="Continuity versus Change">
          <div class="tl-section-head">
            <div>
              <h3 class="font-serif">Continuity vs. Historical Change</h3>
              <p>
                Decide whether each historical pattern shows long-term continuity or structural
                transformation across eras.
              </p>
            </div>
            <span class="brass-badge">
              {Object.keys(continuitySolvedIds).length} / {continuityCards.length} Verified
            </span>
          </div>

          <div class="tl-cards-stack">
            {#each continuityCards as card (card.id)}
              {@const picked = continuityAnswers[card.id]}
              {@const isCorrect = picked === card.classification}
              <article class="tl-subcard">
                <div class="tl-event-badges">
                  <span class="brass-badge">{card.theme}</span>
                  <span class="tl-year-pill">{card.periodStart} → {card.periodEnd}</span>
                </div>
                <p class="tl-card-statement">{card.statement}</p>

                <div class="tl-action-group" role="group" aria-label={`Classify ${card.theme}`}>
                  <button
                    type="button"
                    class="btn-secondary"
                    class:is-choice-active={picked === 'continuity'}
                    aria-pressed={picked === 'continuity'}
                    onclick={() => classifyContinuity(card, 'continuity')}
                  >
                    Continuity
                  </button>
                  <button
                    type="button"
                    class="btn-secondary"
                    class:is-choice-active={picked === 'change'}
                    aria-pressed={picked === 'change'}
                    onclick={() => classifyContinuity(card, 'change')}
                  >
                    Change
                  </button>
                </div>

                {#if picked}
                  <div
                    class="tl-status-banner"
                    class:is-perfect={isCorrect}
                    role="status"
                    aria-live="polite"
                  >
                    {#if isCorrect}
                      <strong>
                        ✓ Verified ({card.classification === 'continuity' ? 'Continuity' : 'Change'})
                        {#if continuityFirstTryCorrect[card.id]}· First-try mastery{/if}
                      </strong>
                      <p class="tl-banner-body">Evidence: {card.evidence}</p>
                    {:else}
                      <strong>Revision Shield — Try Again (No Penalty)</strong>
                      <p class="tl-banner-body">
                        Look closely at whether the institution stayed stable or transformed between
                        {card.periodStart} and {card.periodEnd}.
                      </p>
                    {/if}
                  </div>
                {/if}
              </article>
            {/each}
          </div>
        </section>
      {/if}

      <section class="folio-card tl-section" aria-label="Active Retrieval Check">
        <div class="tl-section-head">
          <div>
            <h3 class="font-serif">Active Retrieval &amp; Spaced Repetition</h3>
            <p>
              Mode: <strong>{settings.challengeMode === 'cuet_upsc' ? 'CUET / UPSC Rigor' : 'Standard NCERT'}</strong>.
              Answers update your 1–3–7–21 day spaced repetition schedule automatically.
            </p>
          </div>
          {#if hiddenCuetCount > 0}
            <button
              type="button"
              class="btn-secondary"
              onclick={() => (includeCuetInStandard = true)}
            >
              Show +{hiddenCuetCount} CUET/UPSC Challenge Cards
            </button>
          {:else if settings.challengeMode === 'standard' && includeCuetInStandard}
            <button
              type="button"
              class="btn-secondary"
              onclick={() => (includeCuetInStandard = false)}
            >
              Standard Cards Only
            </button>
          {/if}
        </div>

        {#if visibleRetrievalCards.length === 0}
          <p>No active retrieval cards available for this chapter yet.</p>
        {:else}
          <div class="tl-cards-stack">
            {#each visibleRetrievalCards as card, idx (card.id)}
              {@const picked = retrievalSelected[card.id]}
              {@const isCorrect = picked === card.answer}
              {@const srs = srsByCardId[card.id]}
              <article class="tl-subcard">
                <div class="tl-event-badges">
                  <span class="tl-slot-num">Q{idx + 1}</span>
                  <span class="brass-badge">{questionTypeLabel(card.questionType)}</span>
                  <span
                    class="tl-diff-badge"
                    class:is-cuet={card.difficulty === 'cuet_upsc'}
                  >
                    {card.difficulty === 'cuet_upsc' ? 'CUET / UPSC' : 'Standard'}
                  </span>
                  {#if card.competencyCode}
                    <span class="tl-year-pill">{card.competencyCode}</span>
                  {/if}
                </div>

                <p class="tl-card-statement">{card.prompt}</p>

                {#if card.options && card.options.length > 0}
                  <div class="tl-options-col" role="radiogroup" aria-label={card.prompt}>
                    {#each card.options as opt (opt)}
                      {@const isChosen = picked === opt}
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isChosen}
                        class="tl-opt-btn"
                        class:is-correct={isChosen && opt === card.answer}
                        class:is-shield={isChosen && opt !== card.answer}
                        onclick={() => void answerRetrieval(card, opt)}
                      >
                        <span aria-hidden="true">
                          {isChosen ? (opt === card.answer ? '✓' : '↺') : '○'}
                        </span>
                        <span>{opt}</span>
                      </button>
                    {/each}
                  </div>
                {:else}
                  <div class="tl-action-group">
                    <button
                      type="button"
                      class="btn-secondary"
                      onclick={() => void answerRetrieval(card, card.answer)}
                    >
                      Reveal &amp; Mark Recalled
                    </button>
                  </div>
                {/if}

                {#if picked}
                  <div
                    class="tl-status-banner"
                    class:is-perfect={isCorrect}
                    role="status"
                    aria-live="polite"
                  >
                    {#if isCorrect}
                      <strong>
                        ✓ Verified
                        {#if srs}
                          · SRS scheduled in {srs.intervalDays} {srs.intervalDays === 1 ? 'day' : 'days'}
                        {/if}
                      </strong>
                      <p class="tl-banner-body">{card.explanation}</p>
                    {:else}
                      <strong>Revision Shield — Retry Without Penalty (SRS set to 1-day review)</strong>
                      <p class="tl-banner-body">
                        Re-check the historical mechanism or primary evidence clue and select another option.
                      </p>
                    {/if}
                  </div>
                {/if}
              </article>
            {/each}
          </div>
        {/if}
      </section>
    </div>
  {/if}
</section>

<style>
  .timeline-lab {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .tl-header-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
  }

  .tl-tablist {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tl-tab-btn.is-active {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .tl-tab-btn.is-active {
    color: #0b0f14;
  }

  .tl-section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.85rem;
    margin-block-end: 0.9rem;
  }

  .tl-section-head p {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.92rem;
  }

  .tl-action-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tl-status-banner {
    margin-block: 0.65rem 0.85rem;
    padding: 0.7rem 0.9rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border-inline-start: 4px solid var(--accent-terracotta);
  }

  .tl-status-banner.is-perfect {
    border-inline-start-color: var(--accent-emerald);
  }

  .tl-banner-body {
    margin: 0.3rem 0 0;
    font-size: 0.9rem;
  }

  .tl-event-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .tl-event-card {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.85rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-md);
    background-color: var(--bg-parchment);
    cursor: grab;
  }

  .tl-event-card.is-drag-over {
    border-color: var(--brand-indigo);
    border-style: dashed;
    background-color: var(--bg-elevated);
  }

  .tl-event-card.is-exact {
    border-inline-start: 5px solid var(--accent-emerald);
  }

  .tl-event-card.is-misplaced {
    border-inline-start: 5px solid var(--accent-terracotta);
  }

  .tl-event-main {
    flex: 1 1 320px;
  }

  .tl-event-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-block-end: 0.4rem;
  }

  .tl-slot-num {
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 0.85rem;
    color: var(--brand-indigo);
  }

  .tl-year-pill {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 600;
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border: 1px solid var(--border-manuscript);
  }

  .tl-hint-ok {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .tl-hint-shift {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--accent-terracotta-ink);
  }

  .tl-event-summary {
    margin: 0;
    font-size: 0.93rem;
    color: var(--ink-secondary);
  }

  .tl-causal-box {
    margin-block-start: 0.55rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    font-size: 0.86rem;
  }

  .tl-causal-box p {
    margin: 0.15rem 0;
  }

  .tl-reorder-controls {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .tl-move-btn {
    padding-block: 0.4rem;
    padding-inline: 0.75rem;
    font-size: 0.84rem;
  }

  .tl-move-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .tl-motif-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1rem;
  }

  .tl-motif-col {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .tl-match-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
    min-height: var(--touch-target);
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-parchment);
    color: var(--ink-primary);
    text-align: start;
    cursor: pointer;
  }

  .tl-match-btn.is-selected {
    border-color: var(--brand-indigo);
    border-width: 2px;
    background-color: var(--bg-elevated);
  }

  .tl-match-btn.is-solved {
    border-color: var(--accent-emerald);
    background-color: var(--bg-folio);
    cursor: default;
  }

  .tl-match-prompt {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .tl-match-main {
    font-weight: 600;
    font-size: 0.94rem;
  }

  .tl-combined-tab {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .tl-cards-stack {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .tl-subcard {
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-md);
    background-color: var(--bg-parchment);
  }

  .tl-card-statement {
    font-weight: 600;
    font-size: 0.98rem;
    white-space: pre-line;
    margin-block: 0.45rem 0.7rem;
  }

  .is-choice-active {
    border-color: var(--brand-indigo);
    border-width: 2px;
    background-color: var(--bg-elevated);
  }

  .tl-diff-badge {
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-card);
    color: var(--ink-secondary);
  }

  .tl-diff-badge.is-cuet {
    border-color: var(--accent-terracotta);
    color: var(--accent-terracotta-ink);
  }

  .tl-options-col {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .tl-opt-btn {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    min-height: var(--touch-target);
    padding: 0.6rem 0.85rem;
    border: 1px solid var(--border-manuscript);
    border-radius: var(--radius-sm);
    background-color: var(--bg-card);
    color: var(--ink-primary);
    text-align: start;
    font-size: 0.93rem;
    cursor: pointer;
  }

  .tl-opt-btn.is-correct {
    border-color: var(--accent-emerald);
    border-width: 2px;
  }

  .tl-opt-btn.is-shield {
    border-color: var(--accent-terracotta);
    border-width: 2px;
  }
</style>
