<script lang="ts">
  import { playChime } from '../lib/audio';
  import { plateImageUrl } from '../lib/contentLoader';
  import { addJournalEntry } from '../lib/db';
  import { t } from '../lib/i18n';
  import { settings } from '../lib/settings.svelte';
  import type {
    BigSixScores,
    BigSixTag,
    ChapterMeta,
    CorroborationChallenge,
    CorroborationOption,
    PrimarySource,
    SourceHotspot,
    SourcesData,
  } from '../lib/types';

  interface Props {
    chapterMeta: ChapterMeta;
    sourcesData: SourcesData;
    onProgress?: (update: {
      solved: number;
      total: number;
      bigSixDelta?: Partial<BigSixScores>;
    }) => void;
  }

  let { chapterMeta, sourcesData, onProgress }: Props = $props();

  let activeSourceIndex = $state(0);
  let zoomLevel = $state<1 | 1.5 | 2>(1);
  let selectedHotspotId = $state<string | null>(null);
  let discoveredHotspotIds = $state<Record<string, boolean>>({});
  let selectedCorrOption = $state<Record<string, string>>({});
  let solvedCorrIds = $state<Record<string, boolean>>({});
  let journalNotice = $state<string | null>(null);
  let isPanning = $state(false);

  let viewportEl = $state<HTMLDivElement | null>(null);
  let panOrigin = { x: 0, y: 0, scrollLeft: 0, scrollTop: 0 };

  let lastChapterKey = '';
  $effect(() => {
    const key = `${chapterMeta.id}::${sourcesData.chapterId}`;
    if (key !== lastChapterKey) {
      lastChapterKey = key;
      activeSourceIndex = 0;
      zoomLevel = 1;
      selectedHotspotId = null;
      discoveredHotspotIds = {};
      selectedCorrOption = {};
      solvedCorrIds = {};
      journalNotice = null;
    }
  });

  const sources = $derived(sourcesData.sources ?? []);
  const corroborations = $derived(sourcesData.corroborations ?? []);
  const activeSource = $derived<PrimarySource | undefined>(
    sources[activeSourceIndex] ?? sources[0],
  );
  const plateSrc = $derived(
    activeSource?.imageUrl ||
      (activeSource?.plateId ? plateImageUrl(activeSource.plateId) : ''),
  );
  const activeHotspot = $derived<SourceHotspot | null>(
    activeSource?.hotspots.find((hs) => hs.id === selectedHotspotId) ?? null,
  );

  const totalHotspots = $derived(
    sources.reduce((sum, src) => sum + src.hotspots.length, 0),
  );
  const totalTasks = $derived(totalHotspots + corroborations.length);
  const discoveredCount = $derived(
    sources.reduce(
      (sum, src) =>
        sum + src.hotspots.filter((hs) => discoveredHotspotIds[hs.id]).length,
      0,
    ),
  );
  const solvedCorrCount = $derived(
    corroborations.filter((c) => solvedCorrIds[c.id]).length,
  );
  const solvedCount = $derived(discoveredCount + solvedCorrCount);

  function sourceDiscoveredCount(src: PrimarySource): number {
    return src.hotspots.filter((hs) => discoveredHotspotIds[hs.id]).length;
  }

  function sourceTitleById(id: string): string {
    return sources.find((s) => s.id === id)?.title ?? id;
  }

  function formatSourceType(type: PrimarySource['type']): string {
    return type.replaceAll('_', ' ');
  }

  function bigSixLabel(tag: BigSixTag): string {
    const label = t(`bigSix.${tag}`);
    return label.startsWith('bigSix.') ? tag.replaceAll('_', ' ') : label;
  }

  function selectSource(index: number): void {
    activeSourceIndex = index;
    selectedHotspotId = null;
    zoomLevel = 1;
    if (viewportEl) {
      viewportEl.scrollTo({ left: 0, top: 0 });
    }
    playChime('tap', settings.sfxVolume);
  }

  function setZoom(level: 1 | 1.5 | 2): void {
    zoomLevel = level;
    if (level === 1 && viewportEl) {
      viewportEl.scrollTo({ left: 0, top: 0 });
    }
    playChime('tap', settings.sfxVolume);
  }

  function inspectHotspot(source: PrimarySource, hotspot: SourceHotspot): void {
    selectedHotspotId = hotspot.id;
    const alreadyDiscovered = Boolean(discoveredHotspotIds[hotspot.id]);

    if (!alreadyDiscovered) {
      const nextDiscovered = { ...discoveredHotspotIds, [hotspot.id]: true };
      discoveredHotspotIds = nextDiscovered;

      const nextSolved =
        sources.reduce(
          (sum, src) =>
            sum + src.hotspots.filter((hs) => nextDiscovered[hs.id]).length,
          0,
        ) + solvedCorrCount;

      const tag: BigSixTag = hotspot.bigSix ?? 'evidence';
      const bigSixDelta: Partial<BigSixScores> = {
        evidence: 6,
        ...(tag !== 'evidence' ? { [tag]: 5 } : {}),
      };

      playChime('discover', settings.sfxVolume);
      journalNotice = `Logged "${hotspot.label}" to Field Journal`;

      void addJournalEntry({
        profileId: settings.activeProfileId,
        chapterId: chapterMeta.id,
        entryType: 'source_note',
        title: `${source.title} — ${hotspot.label}`,
        body: hotspot.clue
          ? `${hotspot.detail}\nClue: ${hotspot.clue}`
          : hotspot.detail,
        bigSixTag: tag,
      });

      onProgress?.({
        solved: nextSolved,
        total: totalTasks,
        bigSixDelta,
      });
    } else {
      playChime('tap', settings.sfxVolume);
    }
  }

  function chooseCorroboration(
    challenge: CorroborationChallenge,
    option: CorroborationOption,
  ): void {
    selectedCorrOption = {
      ...selectedCorrOption,
      [challenge.id]: option.id,
    };

    if (option.isCorrect) {
      const alreadySolved = Boolean(solvedCorrIds[challenge.id]);
      if (!alreadySolved) {
        const nextSolvedCorr = { ...solvedCorrIds, [challenge.id]: true };
        solvedCorrIds = nextSolvedCorr;

        const nextSolved =
          discoveredCount +
          corroborations.filter((c) => nextSolvedCorr[c.id]).length;

        const tag: BigSixTag = option.bigSixTag ?? 'evidence';
        const bigSixDelta: Partial<BigSixScores> = {
          evidence: 10,
          perspective: 8,
          ...(tag !== 'evidence' && tag !== 'perspective' ? { [tag]: 6 } : {}),
        };

        playChime('corroborate', settings.sfxVolume);
        journalNotice = `Recorded corroboration for "${challenge.claim}"`;

        void addJournalEntry({
          profileId: settings.activeProfileId,
          chapterId: chapterMeta.id,
          entryType: 'corroboration',
          title: `Corroboration: ${challenge.claim}`,
          body: `${option.text}\n${option.feedback}`,
          bigSixTag: tag,
        });

        onProgress?.({
          solved: nextSolved,
          total: totalTasks,
          bigSixDelta,
        });
      } else {
        playChime('tap', settings.sfxVolume);
      }
    } else {
      playChime('error', settings.sfxVolume);
    }
  }

  function handlePointerDown(event: PointerEvent): void {
    if (zoomLevel <= 1 || !viewportEl) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button')) return;
    isPanning = true;
    panOrigin = {
      x: event.clientX,
      y: event.clientY,
      scrollLeft: viewportEl.scrollLeft,
      scrollTop: viewportEl.scrollTop,
    };
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!isPanning || !viewportEl) return;
    const dx = event.clientX - panOrigin.x;
    const dy = event.clientY - panOrigin.y;
    viewportEl.scrollLeft = panOrigin.scrollLeft - dx;
    viewportEl.scrollTop = panOrigin.scrollTop - dy;
  }

  function stopPanning(): void {
    isPanning = false;
  }
</script>

<section class="source-detective" aria-label="Primary Source Detective">
  <header class="sd-header folio-card">
    <div class="sd-header-row">
      <div>
        <span class="brass-badge">Primary Evidence Lab</span>
        <h2 class="font-serif">Source Detective — {chapterMeta.title}</h2>
      </div>
      <div class="sd-progress-pill" aria-live="polite">
        <span class="sd-progress-num">{solvedCount} / {totalTasks}</span>
        <span class="sd-progress-label">Clues &amp; Corroborations Verified</span>
      </div>
    </div>

    {#if journalNotice}
      <p class="sd-journal-toast" role="status" aria-live="polite">
        ✓ {journalNotice}
      </p>
    {/if}

    {#if sources.length > 0}
      <div class="sd-tabs" role="tablist" aria-label="Primary Sources">
        {#each sources as src, idx (src.id)}
          {@const doneCount = sourceDiscoveredCount(src)}
          <button
            type="button"
            role="tab"
            class="sd-tab"
            class:is-active={idx === activeSourceIndex}
            aria-selected={idx === activeSourceIndex}
            onclick={() => selectSource(idx)}
          >
            <span class="sd-tab-type">{formatSourceType(src.type)}</span>
            <span class="sd-tab-title">{src.title}</span>
            <span class="sd-tab-count">
              {doneCount}/{src.hotspots.length} clues
            </span>
          </button>
        {/each}
      </div>
    {/if}
  </header>

  {#if activeSource}
    <div class="sd-workspace">
      <div class="sd-plate-panel folio-card">
        <div class="sd-plate-toolbar">
          <div class="sd-plate-meta">
            <strong>{activeSource.dateLabel}</strong>
            <span>• {activeSource.origin}</span>
          </div>
          <div class="sd-zoom-controls" role="group" aria-label="Plate zoom controls">
            {#each [1, 1.5, 2] as level (level)}
              <button
                type="button"
                class="btn-secondary sd-zoom-btn"
                class:is-active={zoomLevel === level}
                aria-pressed={zoomLevel === level}
                onclick={() => setZoom(level as 1 | 1.5 | 2)}
              >
                {level}x
              </button>
            {/each}
          </div>
        </div>

        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="sd-plate-viewport"
          class:can-pan={zoomLevel > 1}
          class:is-panning={isPanning}
          bind:this={viewportEl}
          onpointerdown={handlePointerDown}
          onpointermove={handlePointerMove}
          onpointerup={stopPanning}
          onpointerleave={stopPanning}
          onpointercancel={stopPanning}
        >
          <div class="sd-plate-canvas" style="width: {zoomLevel * 100}%;">
            {#if plateSrc}
              <img
                src={plateSrc}
                alt={`Archival museum plate: ${activeSource.title}`}
                class="sd-plate-img"
                draggable="false"
              />
            {:else}
              <div class="sd-plate-placeholder">
                <p class="font-serif">{activeSource.title}</p>
                <p>{activeSource.provenance}</p>
              </div>
            {/if}

            <svg
              class="sd-hotspot-svg"
              viewBox="0 0 800 560"
              aria-hidden="true"
            >
              {#each activeSource.hotspots as hs, idx (hs.id)}
                {@const isDiscovered = Boolean(discoveredHotspotIds[hs.id])}
                {@const isSelected = selectedHotspotId === hs.id}
                <g class="sd-svg-ring">
                  <circle
                    cx={hs.x}
                    cy={hs.y}
                    r={hs.radius ?? 45}
                    fill={isSelected
                      ? 'rgba(184, 74, 39, 0.16)'
                      : isDiscovered
                        ? 'rgba(38, 89, 65, 0.12)'
                        : 'rgba(27, 54, 93, 0.08)'}
                    stroke={isSelected
                      ? 'var(--accent-terracotta)'
                      : isDiscovered
                        ? 'var(--accent-emerald)'
                        : 'var(--accent-brass)'}
                    stroke-width={isSelected ? 3.5 : 2.2}
                    stroke-dasharray={isDiscovered ? 'none' : '6 4'}
                  />
                  <text
                    x={hs.x}
                    y={hs.y - (hs.radius ?? 45) - 8}
                    text-anchor="middle"
                    font-size="13"
                    font-weight="700"
                    fill="var(--ink-primary)"
                  >
                    #{idx + 1}
                  </text>
                </g>
              {/each}
            </svg>

            {#each activeSource.hotspots as hs, idx (hs.id)}
              {@const isDiscovered = Boolean(discoveredHotspotIds[hs.id])}
              {@const isSelected = selectedHotspotId === hs.id}
              <button
                type="button"
                class="sd-pin-btn"
                class:is-discovered={isDiscovered}
                class:is-selected={isSelected}
                style="left: {(hs.x / 800) * 100}%; top: {(hs.y / 560) * 100}%;"
                aria-label={`Inspect hotspot ${idx + 1}: ${hs.label}${isDiscovered ? ' (discovered)' : ''}`}
                aria-pressed={isSelected}
                onclick={() => inspectHotspot(activeSource, hs)}
              >
                <span aria-hidden="true">{isDiscovered ? '✓' : idx + 1}</span>
              </button>
            {/each}
          </div>
        </div>

        <p class="sd-hint-bar">
          Select numbered pins on the plate (or press <kbd>Tab</kbd> + <kbd>Enter</kbd>) to log clues.
          {#if zoomLevel > 1}
            Drag or scroll to pan across the zoomed specimen.
          {/if}
        </p>

        <div class="sd-hotspot-quicklist" aria-label="Hotspot index">
          {#each activeSource.hotspots as hs, idx (hs.id)}
            {@const isDiscovered = Boolean(discoveredHotspotIds[hs.id])}
            <button
              type="button"
              class="btn-secondary sd-quick-chip"
              class:is-selected={selectedHotspotId === hs.id}
              class:is-discovered={isDiscovered}
              onclick={() => inspectHotspot(activeSource, hs)}
            >
              <span>{isDiscovered ? '✓' : `#${idx + 1}`}</span>
              <span>{hs.label}</span>
            </button>
          {/each}
        </div>
      </div>

      <aside class="sd-dossier">
        {#if activeHotspot}
          <article class="folio-card sd-clue-card" aria-live="polite">
            <div class="sd-clue-head">
              <span class="brass-badge">
                {bigSixLabel(activeHotspot.bigSix ?? 'evidence')}
              </span>
              <span class="sd-verified-tag">Inspected</span>
            </div>
            <h3 class="font-serif">{activeHotspot.label}</h3>
            <p>{activeHotspot.detail}</p>
            {#if activeHotspot.clue}
              <div class="sd-clue-callout">
                <strong>Archival Clue:</strong> {activeHotspot.clue}
              </div>
            {/if}
          </article>
        {:else}
          <div class="folio-card sd-clue-empty">
            <h3 class="font-serif">Select a Specimen Pin</h3>
            <p>
              Inspect the highlighted coordinates on the museum plate to uncover physical clues,
              historical context, and Big Six evidence notes.
            </p>
          </div>
        {/if}

        <article class="folio-card sd-source-dossier">
          <h3 class="font-serif">Archival Dossier</h3>
          <blockquote class="sd-excerpt">{activeSource.excerpt}</blockquote>

          <dl class="sd-meta-list">
            <div>
              <dt>Provenance</dt>
              <dd>{activeSource.provenance}</dd>
            </div>
            {#if activeSource.translationNote}
              <div>
                <dt>Translation &amp; Reading Note</dt>
                <dd>{activeSource.translationNote}</dd>
              </div>
            {/if}
          </dl>

          {#if activeSource.biasIndicators && activeSource.biasIndicators.length > 0}
            <div class="sd-bias-box">
              <h4>Perspective &amp; Source Limits</h4>
              <ul>
                {#each activeSource.biasIndicators as indicator (indicator)}
                  <li>{indicator}</li>
                {/each}
              </ul>
            </div>
          {/if}

          {#if activeSource.reliabilityPrompt}
            <div class="sd-reliability-box">
              <h4>Critical Reliability Question</h4>
              <p>{activeSource.reliabilityPrompt}</p>
            </div>
          {/if}
        </article>
      </aside>
    </div>
  {/if}

  {#if corroborations.length > 0}
    <section class="sd-corroborations" aria-label="Cross-Source Corroboration">
      <div class="sd-section-head">
        <h3 class="font-serif">Cross-Source Corroboration</h3>
        <p>
          Compare evidence across sources. Wrong hypotheses trigger a non-punitive Revision Shield
          so you can re-examine the record.
        </p>
      </div>

      <div class="sd-corr-grid">
        {#each corroborations as challenge, cIdx (challenge.id)}
          {@const chosenId = selectedCorrOption[challenge.id]}
          {@const chosenOpt = challenge.options.find((o) => o.id === chosenId)}
          {@const isSolved = Boolean(solvedCorrIds[challenge.id])}

          <article class="folio-card sd-corr-card">
            <div class="sd-corr-meta">
              <span class="brass-badge">Challenge {cIdx + 1}</span>
              {#if challenge.examTag}
                <span class="brass-badge">{challenge.examTag}</span>
              {/if}
              {#if isSolved}
                <span class="sd-solved-badge">✓ Corroborated</span>
              {/if}
            </div>

            <p class="sd-corr-claim">
              <strong>Claim under review:</strong> {challenge.claim}
            </p>
            <p class="sd-corr-prompt">{challenge.prompt}</p>

            {#if challenge.sourceIds.length > 0}
              <p class="sd-corr-sources">
                Cross-reference:
                {challenge.sourceIds.map(sourceTitleById).join(' · ')}
              </p>
            {/if}

            <div class="sd-corr-options" role="radiogroup" aria-label={challenge.prompt}>
              {#each challenge.options as opt (opt.id)}
                {@const isPicked = chosenId === opt.id}
                <button
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  class="sd-option-btn"
                  class:is-picked={isPicked}
                  class:is-correct={isPicked && opt.isCorrect}
                  class:is-revision={isPicked && !opt.isCorrect}
                  onclick={() => chooseCorroboration(challenge, opt)}
                >
                  <span class="sd-option-marker" aria-hidden="true">
                    {isPicked ? (opt.isCorrect ? '✓' : '↺') : '○'}
                  </span>
                  <span>{opt.text}</span>
                </button>
              {/each}
            </div>

            {#if chosenOpt}
              <div
                class="sd-feedback"
                class:is-correct={chosenOpt.isCorrect}
                class:is-shield={!chosenOpt.isCorrect}
                role="status"
                aria-live="polite"
              >
                <strong>
                  {chosenOpt.isCorrect
                    ? 'Evidence Verified'
                    : 'Revision Shield — Re-examine the Sources (No Penalty)'}
                </strong>
                <p>{chosenOpt.feedback}</p>
              </div>
            {/if}
          </article>
        {/each}
      </div>
    </section>
  {/if}
</section>

<style>
  .source-detective {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .sd-header-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
  }

  .sd-progress-pill {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
    padding: 0.45rem 0.85rem;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-md);
    background-color: var(--bg-folio);
  }

  .sd-progress-num {
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 1.05rem;
    color: var(--brand-indigo);
  }

  .sd-progress-label {
    font-size: 0.78rem;
    color: var(--ink-secondary);
  }

  .sd-journal-toast {
    margin-block: 0.65rem 0;
    padding: 0.45rem 0.75rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border-inline-start: 3px solid var(--accent-emerald);
    color: var(--accent-emerald);
    font-size: 0.88rem;
    font-weight: 600;
  }

  .sd-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.9rem;
  }

  .sd-tab {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.15rem;
    min-height: var(--touch-target);
    padding: 0.55rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-parchment);
    color: var(--ink-primary);
    text-align: start;
    cursor: pointer;
    flex: 1 1 210px;
  }

  .sd-tab.is-active {
    border-color: var(--brand-indigo);
    border-width: 2px;
    background-color: var(--bg-elevated);
  }

  .sd-tab-type {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--accent-brass-ink);
    font-weight: 700;
  }

  .sd-tab-title {
    font-weight: 600;
    font-size: 0.92rem;
  }

  .sd-tab-count {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--ink-muted);
  }

  .sd-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    gap: 1.15rem;
    align-items: start;
  }

  @media (max-width: 920px) {
    .sd-workspace {
      grid-template-columns: 1fr;
    }
  }

  .sd-plate-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    margin-block-end: 0.75rem;
  }

  .sd-plate-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    font-size: 0.88rem;
    color: var(--ink-secondary);
  }

  .sd-zoom-controls {
    display: inline-flex;
    gap: 0.35rem;
  }

  .sd-zoom-btn {
    padding-inline: 0.7rem;
    min-height: var(--touch-target);
  }

  .sd-zoom-btn.is-active {
    background-color: var(--brand-indigo);
    color: #ffffff;
    border-color: var(--brand-indigo-deep);
  }

  :global([data-theme='high-contrast']) .sd-zoom-btn.is-active {
    color: #0b0f14;
  }

  .sd-plate-viewport {
    position: relative;
    width: 100%;
    max-height: 580px;
    overflow: auto;
    border: 1px solid var(--border-brass);
    border-radius: var(--radius-sm);
    background-color: var(--bg-parchment);
  }

  .sd-plate-viewport.can-pan {
    cursor: grab;
  }

  .sd-plate-viewport.is-panning {
    cursor: grabbing;
  }

  .sd-plate-canvas {
    position: relative;
    aspect-ratio: 800 / 560;
    min-width: 100%;
  }

  .sd-plate-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    user-select: none;
  }

  .sd-plate-placeholder {
    display: grid;
    place-content: center;
    text-align: center;
    width: 100%;
    height: 100%;
    padding: 2rem;
    color: var(--ink-secondary);
  }

  .sd-hotspot-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .sd-pin-btn {
    position: absolute;
    transform: translate(-50%, -50%);
    min-width: var(--touch-target);
    min-height: var(--touch-target);
    width: var(--touch-target);
    height: var(--touch-target);
    border-radius: 999px;
    border: 2px solid var(--bg-elevated);
    background-color: var(--brand-indigo);
    color: #ffffff;
    font-family: var(--font-mono);
    font-weight: 700;
    font-size: 0.9rem;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
    display: grid;
    place-items: center;
    transition: transform var(--transition-fast), background-color var(--transition-fast);
  }

  .sd-pin-btn:hover {
    transform: translate(-50%, -50%) scale(1.08);
  }

  .sd-pin-btn.is-discovered {
    background-color: var(--accent-emerald);
  }

  .sd-pin-btn.is-selected {
    background-color: var(--accent-terracotta);
    transform: translate(-50%, -50%) scale(1.12);
  }

  :global([data-theme='high-contrast']) .sd-pin-btn {
    color: #0b0f14;
  }

  .sd-hint-bar {
    margin-block: 0.65rem 0.5rem;
    font-size: 0.84rem;
    color: var(--ink-muted);
  }

  .sd-hotspot-quicklist {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .sd-quick-chip {
    font-size: 0.84rem;
    padding-block: 0.35rem;
    padding-inline: 0.7rem;
  }

  .sd-quick-chip.is-selected {
    border-color: var(--accent-terracotta);
    border-width: 2px;
  }

  .sd-quick-chip.is-discovered {
    border-inline-start: 4px solid var(--accent-emerald);
  }

  .sd-dossier {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .sd-clue-card {
    border-inline-start-color: var(--accent-terracotta);
  }

  .sd-clue-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-block-end: 0.5rem;
  }

  .sd-verified-tag {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .sd-clue-callout {
    padding: 0.65rem 0.8rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
    border-inline-start: 3px solid var(--accent-brass);
    font-size: 0.9rem;
  }

  .sd-excerpt {
    margin-inline: 0;
    margin-block: 0.4rem 0.85rem;
    padding: 0.75rem 0.95rem;
    background-color: var(--bg-folio);
    border-inline-start: 3px solid var(--brand-indigo);
    font-family: var(--font-serif);
    font-style: italic;
    color: var(--ink-primary);
  }

  .sd-meta-list {
    margin: 0 0 0.85rem;
    display: grid;
    gap: 0.65rem;
  }

  .sd-meta-list dt {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--ink-muted);
  }

  .sd-meta-list dd {
    margin-inline-start: 0;
    font-size: 0.92rem;
    color: var(--ink-secondary);
  }

  .sd-bias-box,
  .sd-reliability-box {
    margin-block-start: 0.75rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-parchment);
    border: 1px solid var(--border-manuscript);
  }

  .sd-bias-box h4,
  .sd-reliability-box h4 {
    font-size: 0.86rem;
    margin-block-end: 0.35rem;
  }

  .sd-bias-box ul {
    margin: 0;
    padding-inline-start: 1.15rem;
    font-size: 0.9rem;
  }

  .sd-reliability-box p {
    margin: 0;
    font-size: 0.9rem;
  }

  .sd-section-head {
    margin-block-end: 0.75rem;
  }

  .sd-section-head p {
    margin: 0;
    color: var(--ink-secondary);
    font-size: 0.92rem;
  }

  .sd-corr-grid {
    display: grid;
    gap: 1rem;
  }

  .sd-corr-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-block-end: 0.6rem;
  }

  .sd-solved-badge {
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--accent-emerald);
  }

  .sd-corr-claim {
    font-size: 0.92rem;
    color: var(--ink-secondary);
    margin-block-end: 0.4rem;
  }

  .sd-corr-prompt {
    font-weight: 600;
    font-size: 1rem;
    margin-block-end: 0.35rem;
  }

  .sd-corr-sources {
    font-size: 0.82rem;
    color: var(--ink-muted);
    margin-block-end: 0.75rem;
  }

  .sd-corr-options {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .sd-option-btn {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    min-height: var(--touch-target);
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-manuscript);
    background-color: var(--bg-parchment);
    color: var(--ink-primary);
    text-align: start;
    font-size: 0.94rem;
    cursor: pointer;
  }

  .sd-option-btn:hover {
    border-color: var(--brand-indigo);
  }

  .sd-option-btn.is-correct {
    border-color: var(--accent-emerald);
    border-width: 2px;
    background-color: var(--bg-elevated);
  }

  .sd-option-btn.is-revision {
    border-color: var(--accent-terracotta);
    border-width: 2px;
  }

  .sd-option-marker {
    font-family: var(--font-mono);
    font-weight: 700;
    flex-shrink: 0;
  }

  .sd-feedback {
    margin-block-start: 0.75rem;
    padding: 0.75rem 0.95rem;
    border-radius: var(--radius-sm);
    background-color: var(--bg-folio);
  }

  .sd-feedback p {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
  }

  .sd-feedback.is-correct {
    border-inline-start: 4px solid var(--accent-emerald);
  }

  .sd-feedback.is-shield {
    border-inline-start: 4px solid var(--accent-terracotta);
  }
</style>
