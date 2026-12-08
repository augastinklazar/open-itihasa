<script lang="ts">
  import type { Component } from 'svelte';

  interface Props {
    slug: string;
    beatIndex?: number;
    totalBeats?: number;
    eraLabel?: string;
    region?: string;
    title?: string;
    isSynthesis?: boolean;
  }

  let {
    slug,
    beatIndex = 0,
    totalBeats = 4,
    eraLabel = '',
    region = '',
    title = '',
    isSynthesis = false,
  }: Props = $props();

  type SceneComponent = Component<{ beatIndex?: number; slug?: string }>;

  const SCENE_LOADERS: Record<string, () => Promise<{ default: SceneComponent }>> = {
    // 9 Flagship Bespoke Scenes
    'beginnings-of-indian-civilisation': () => import('./HarappaScene.svelte'),
    'rise-of-empires': () => import('./EmpiresScene.svelte'),
    'rise-of-the-marathas': () => import('./MarathaScene.svelte'),
    'resistance-and-resilience': () => import('./ResilienceScene.svelte'),
    'print-culture-modern-world': () => import('./PrintScene.svelte'),
    'nationalism-in-india': () => import('./NationalismScene.svelte'),
    'writing-and-city-life': () => import('./MesopotamiaScene.svelte'),
    'bricks-beads-and-bones': () => import('./ArchaeologyScene.svelte'),
    'mahatma-gandhi-nationalist-movement': () => import('./GandhiScene.svelte'),

    // Prehistory, Sacred Geography & Early Cultural Roots (8 chapters)
    'timeline-and-sources-of-history': () => import('./PrehistorySacredScene.svelte'),
    'india-that-is-bharat': () => import('./PrehistorySacredScene.svelte'),
    'indias-cultural-roots': () => import('./PrehistorySacredScene.svelte'),
    'unity-in-diversity': () => import('./PrehistorySacredScene.svelte'),
    'how-the-land-becomes-sacred': () => import('./PrehistorySacredScene.svelte'),
    'early-humans-and-civilisation': () => import('./PrehistorySacredScene.svelte'),
    'kinship-caste-and-class': () => import('./PrehistorySacredScene.svelte'),
    'thinkers-beliefs-and-buildings': () => import('./PrehistorySacredScene.svelte'),

    // Classical Polities, Coinage & Maritime Kingdoms (6 chapters)
    'new-beginnings-cities-and-states': () => import('./ClassicalPolityScene.svelte'),
    'age-of-reorganisation': () => import('./ClassicalPolityScene.svelte'),
    'the-gupta-era': () => import('./ClassicalPolityScene.svelte'),
    'empires-and-kingdoms-6th-10th': () => import('./ClassicalPolityScene.svelte'),
    'state-and-society-up-to-1000ce': () => import('./ClassicalPolityScene.svelte'),
    'kings-farmers-and-towns': () => import('./ClassicalPolityScene.svelte'),

    // Medieval Architecture, Bhakti-Sufi, Travellers, Vijayanagara & Mughals (9 chapters)
    'turning-tides-11th-12th-centuries': () => import('./MedievalDeccanMughalScene.svelte'),
    'india-a-home-to-many': () => import('./MedievalDeccanMughalScene.svelte'),
    'reshaping-indias-political-map': () => import('./MedievalDeccanMughalScene.svelte'),
    'journey-through-indian-architecture': () => import('./MedievalDeccanMughalScene.svelte'),
    'cultural-currents-13th-17th-centuries': () => import('./MedievalDeccanMughalScene.svelte'),
    'through-the-eyes-of-travellers': () => import('./MedievalDeccanMughalScene.svelte'),
    'bhakti-sufi-traditions': () => import('./MedievalDeccanMughalScene.svelte'),
    'imperial-capital-vijayanagara': () => import('./MedievalDeccanMughalScene.svelte'),
    'peasants-zamindars-and-the-state': () => import('./MedievalDeccanMughalScene.svelte'),

    // Colonial Era, 1857, Long Road to Independence & Constitution (5 chapters)
    'colonial-era-in-india': () => import('./ColonialArchiveScene.svelte'),
    'indias-long-road-to-independence': () => import('./ColonialArchiveScene.svelte'),
    'colonialism-and-the-countryside': () => import('./ColonialArchiveScene.svelte'),
    'rebels-and-the-raj': () => import('./ColonialArchiveScene.svelte'),
    'framing-of-the-constitution': () => import('./ColonialArchiveScene.svelte'),

    // World History: Antiquity & Medieval (4 chapters)
    'empire-across-three-continents': () => import('./WorldAntiquityMedievalScene.svelte'),
    'nomadic-empires': () => import('./WorldAntiquityMedievalScene.svelte'),
    'the-three-orders': () => import('./WorldAntiquityMedievalScene.svelte'),
    'changing-cultural-traditions': () => import('./WorldAntiquityMedievalScene.svelte'),

    // World History: Modernity, Industrialisation & Indigenous Displacement (5 chapters)
    'rise-of-nationalism-in-europe': () => import('./ModernWorldScene.svelte'),
    'making-of-a-global-world': () => import('./ModernWorldScene.svelte'),
    'age-of-industrialisation': () => import('./ModernWorldScene.svelte'),
    'displacing-indigenous-peoples': () => import('./ModernWorldScene.svelte'),
    'paths-to-modernisation': () => import('./ModernWorldScene.svelte'),
  };

  let LoadedScene = $state<SceneComponent | null>(null);
  let loadedSlug = $state<string | null>(null);

  $effect(() => {
    const targetSlug = slug;
    const loader = SCENE_LOADERS[targetSlug];
    let cancelled = false;

    if (!loader) {
      LoadedScene = null;
      loadedSlug = null;
      return;
    }

    if (loadedSlug !== targetSlug) {
      LoadedScene = null;
      loadedSlug = null;
    }

    void loader().then((mod) => {
      if (!cancelled) {
        LoadedScene = mod.default;
        loadedSlug = targetSlug;
      }
    });

    return () => {
      cancelled = true;
    };
  });

  const safeTotal = $derived(Math.max(1, Math.floor(totalBeats)));
  const clampedBeat = $derived(Math.max(0, Math.min(safeTotal - 1, Math.floor(beatIndex))));
  const beatProgress = $derived((clampedBeat + 1) / safeTotal);
  const dotIndices = $derived(Array.from({ length: safeTotal }, (_, i) => i));
  const stageCaption = $derived(
    [eraLabel, region].filter((part) => part.trim().length > 0).join(' · '),
  );
</script>

<figure
  class="story-stage"
  class:is-synthesis={isSynthesis}
  aria-label={title ? `${title} — interactive historical diorama` : 'Historical story diorama'}
>
  <div class="stage-frame">
    <span class="corner-tick tl" aria-hidden="true"></span>
    <span class="corner-tick tr" aria-hidden="true"></span>
    <span class="corner-tick bl" aria-hidden="true"></span>
    <span class="corner-tick br" aria-hidden="true"></span>

    <div class="stage-viewport">
      {#if LoadedScene && loadedSlug === slug}
        <LoadedScene beatIndex={clampedBeat} {slug} />
      {:else}
        <svg
          class="stage-fallback"
          viewBox="0 0 640 280"
          role="img"
          aria-label={title ? `${title} archival stage` : 'Archival historical stage'}
        >
          <rect width="640" height="280" fill="#FAF6ED" />
          <rect x="14" y="14" width="612" height="252" fill="none" stroke="#D6C7A9" stroke-width="1" />
          <circle cx="320" cy="140" r="56" fill="none" stroke="#9E7823" stroke-width="1" stroke-dasharray="4 6" />
          <circle cx="320" cy="140" r="24" fill="none" stroke="#162D50" stroke-width="1.2" />
          <line x1="220" y1="140" x2="420" y2="140" stroke="#D6C7A9" stroke-width="1" />
        </svg>
      {/if}
      <div class="stage-vignette" aria-hidden="true"></div>
      <div class="stage-beat-hairline" style="--beat-progress: {beatProgress};" aria-hidden="true"></div>
    </div>
  </div>

  <figcaption class="stage-footer">
    <div class="stage-meta">
      <span class="stage-badge">{isSynthesis ? 'Synthesis Plate' : 'Living Diorama'}</span>
      {#if stageCaption}
        <span class="stage-caption">{stageCaption}</span>
      {/if}
      {#if title}
        <span class="stage-title">{title}</span>
      {/if}
    </div>

    <div class="stage-beats" role="group" aria-label="Scene progression">
      <div class="beat-dots" aria-hidden="true">
        {#each dotIndices as idx}
          <span class="beat-dot" class:active={idx === clampedBeat} class:passed={idx < clampedBeat}></span>
        {/each}
      </div>
      <span class="beat-counter">{clampedBeat + 1} / {safeTotal}</span>
    </div>
  </figcaption>
</figure>

<style>
  .story-stage {
    margin: 0;
    width: 100%;
    border-radius: var(--radius-md, 10px);
    background: var(--bg-card, #FAF6ED);
    border: 1px solid var(--border-manuscript, #D6C7A9);
    box-shadow: var(--shadow-card, 0 4px 16px rgba(23, 20, 17, 0.08));
    overflow: hidden;
  }

  .story-stage.is-synthesis {
    border-color: var(--border-brass, #9E7823);
  }

  .stage-frame {
    position: relative;
    background: #FAF6ED;
    overflow: hidden;
  }

  .stage-viewport {
    position: relative;
    width: 100%;
    aspect-ratio: 640 / 280;
    overflow: hidden;
  }

  .stage-viewport :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .stage-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(22, 45, 80, 0.08) 100%),
      linear-gradient(180deg, rgba(250, 246, 237, 0.06) 0%, transparent 18%, transparent 82%, rgba(23, 20, 17, 0.07) 100%);
  }

  .stage-beat-hairline {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: 3px;
    pointer-events: none;
    background: linear-gradient(90deg, var(--brand-indigo, #162D50), var(--accent-terracotta, #B84322), var(--accent-brass, #9E7823));
    transform-origin: 0% 50%;
    transform: scaleX(var(--beat-progress, 0.25));
    transition: transform 420ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  :global([dir='rtl']) .stage-beat-hairline {
    transform-origin: 100% 50%;
  }

  .corner-tick {
    position: absolute;
    width: 11px;
    height: 11px;
    z-index: 2;
    pointer-events: none;
    border-color: #9E7823;
    border-style: solid;
    border-width: 0;
    opacity: 0.72;
  }

  .corner-tick.tl { top: 8px; left: 8px; border-top-width: 1.5px; border-left-width: 1.5px; }
  .corner-tick.tr { top: 8px; right: 8px; border-top-width: 1.5px; border-right-width: 1.5px; }
  .corner-tick.bl { bottom: 8px; left: 8px; border-bottom-width: 1.5px; border-left-width: 1.5px; }
  .corner-tick.br { bottom: 8px; right: 8px; border-bottom-width: 1.5px; border-right-width: 1.5px; }

  .stage-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.9rem;
    padding: 0.55rem 0.85rem;
    background: var(--bg-folio, #F3EAD6);
    border-top: 1px solid var(--border-manuscript, #D6C7A9);
  }

  .stage-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.65rem;
    min-width: 0;
  }

  .stage-badge {
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--brand-indigo, #162D50);
    padding: 0.14rem 0.48rem;
    border-radius: 999px;
    border: 1px solid var(--border-brass, #9E7823);
    background: var(--bg-card, #FAF6ED);
  }

  .is-synthesis .stage-badge {
    color: var(--accent-terracotta-ink, #B84322);
    border-color: var(--accent-terracotta, #B84322);
  }

  .stage-caption {
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.72rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ink-muted, #5C5243);
  }

  .stage-title {
    font-family: var(--font-serif, Georgia, serif);
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--ink-primary, #171411);
  }

  .stage-beats {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-inline-start: auto;
  }

  .beat-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .beat-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: var(--border-manuscript, #D6C7A9);
    transition: transform 420ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      opacity 300ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .beat-dot.passed {
    background: var(--accent-brass, #9E7823);
    opacity: 0.8;
  }

  .beat-dot.active {
    background: var(--accent-terracotta, #B84322);
    transform: scale(1.35);
    opacity: 1;
  }

  .beat-counter {
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.72rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink-secondary, #433B30);
    min-width: 2.6rem;
    text-align: end;
  }

  @media (prefers-reduced-motion: reduce) {
    .beat-dot,
    .stage-beat-hairline {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .beat-dot,
  :global([data-reduced-motion="true"]) .stage-beat-hairline {
    transition-duration: 0.01ms !important;
  }
</style>
