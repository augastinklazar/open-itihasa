<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const trainShiftX = $derived(Math.min(step, 3) * 16);
  const tradeArcOffset = $derived(Math.max(0, 1 - Math.min(step + 1, 4) * 0.25));
  const chartOpacity = $derived(step >= 1 ? 1 : 0.65);

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'rise-of-nationalism-in-europe':
        return ['1848 CIVIC CHARTER', 'PARLIAMENT HALL', 'PRINT & PLEBISCITE'];
      case 'making-of-a-global-world':
        return ['OCEANIC CONVERGENCE', 'SILVER & TEXTILE ARCS', 'PORT CITIES'];
      case 'age-of-industrialisation':
        return ['WATERFRAME & MILL', 'ARTISAN WORKSHOPS', 'RAILWAY CORRIDORS'];
      case 'displacing-indigenous-peoples':
        return ['ANCESTRAL LANDSCAPE', 'SURVIVING TREATIES', 'INDIGENOUS MEMORY'];
      case 'paths-to-modernisation':
        return ['PORT & WORKSHOP', 'CIVIC REFORM PRESS', 'EAST ASIAN RAILWAY'];
      default:
        return ['INDUSTRIAL MECHANICS', 'GLOBAL TRADE ARCS', 'CIVIC MODERNISATION'];
    }
  });
</script>

<svg
  class="modern-world-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Synchronized brass mill gears, global maritime trade arcs across continents, and viaduct bridge with advancing train"
>
  <defs>
    <linearGradient id="mws-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE4CE" />
    </linearGradient>
    <linearGradient id="mws-sea" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#162D50" />
      <stop offset="100%" stop-color="#224D78" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#mws-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Brass Mill Gear & Civic Charter Column (Left) -->
  <g class="workshop-gears">
    <rect x="28" y="68" width="166" height="152" rx="4" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.3" />
    <g class="gear-large">
      <circle cx="96" cy="136" r="34" fill="none" stroke="#162D50" stroke-width="7" stroke-dasharray="10 6" />
      <circle cx="96" cy="136" r="24" fill="#FAF6ED" stroke="#9E7823" stroke-width="2" />
      <circle cx="96" cy="136" r="7" fill="#B84322" />
    </g>
    <g class="gear-small">
      <circle cx="152" cy="166" r="20" fill="none" stroke="#B84322" stroke-width="5" stroke-dasharray="7 5" />
      <circle cx="152" cy="166" r="12" fill="#FAF6ED" stroke="#162D50" stroke-width="1.5" />
      <circle cx="152" cy="166" r="4" fill="#162D50" />
    </g>
  </g>

  <!-- Global Meridian & Trade / Treaty Arcs (Center) -->
  <g class="global-meridian" style={`opacity: ${chartOpacity};`}>
    <circle cx="316" cy="138" r="68" fill="#FFFDF8" stroke="#9E7823" stroke-width="1.6" />
    <ellipse cx="316" cy="138" rx="34" ry="68" fill="none" stroke="#D6C7A9" stroke-width="1" />
    <line x1="248" y1="138" x2="384" y2="138" stroke="#D6C7A9" stroke-width="1" />
    <path
      class="trade-arc"
      d="M 262 152 Q 316 88 370 144"
      fill="none"
      stroke="#B84322"
      stroke-width="2.4"
      pathLength="1"
      style={`stroke-dasharray: 1; stroke-dashoffset: ${tradeArcOffset * 0.6};`}
    />
    <path
      class="trade-arc"
      d="M 272 118 Q 316 178 364 120"
      fill="none"
      stroke="#162D50"
      stroke-width="2"
      pathLength="1"
      style={`stroke-dasharray: 1; stroke-dashoffset: ${tradeArcOffset * 0.6};`}
    />
    <circle cx="262" cy="152" r="4.5" fill="#162D50" />
    <circle cx="370" cy="144" r="4.5" fill="#B84322" />
  </g>

  <!-- Coastal Viaduct & Railway Corridor (Right) -->
  <g class="viaduct-corridor">
    <rect x="418" y="182" width="198" height="38" fill="url(#mws-sea)" />
    <path d="M 418 148 L 616 148 L 616 184 L 592 184 Q 572 158 552 184 L 526 184 Q 506 158 486 184 L 460 184 Q 440 158 418 184 Z" fill="#D9C398" stroke="#5C5243" stroke-width="1.1" />
    <g class="train-consist" style={`transform: translateX(${trainShiftX}px);`}>
      <rect x="428" y="128" width="44" height="18" rx="3" fill="#162D50" stroke="#FAF6ED" stroke-width="0.9" />
      <rect x="478" y="128" width="44" height="18" rx="3" fill="#B84322" stroke="#FAF6ED" stroke-width="0.9" />
      <rect x="528" y="128" width="32" height="18" rx="3" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.9" />
      <rect x="550" y="118" width="6" height="10" fill="#171411" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="111" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="316" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="517" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .modern-world-scene { display: block; width: 100%; height: 100%; }
  .gear-large {
    transform-origin: 96px 136px;
    animation: mws-spin 16s linear infinite;
  }
  .gear-small {
    transform-origin: 152px 166px;
    animation: mws-spin 10s linear infinite reverse;
  }
  .train-consist {
    transition: transform 540ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .trade-arc, .global-meridian {
    transition: stroke-dashoffset 520ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  @keyframes mws-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .gear-large, .gear-small { animation: none !important; }
    .train-consist, .trade-arc, .global-meridian { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .gear-large,
  :global([data-reduced-motion="true"]) .gear-small { animation: none !important; }
  :global([data-reduced-motion="true"]) .train-consist,
  :global([data-reduced-motion="true"]) .trade-arc,
  :global([data-reduced-motion="true"]) .global-meridian { transition-duration: 0.01ms !important; }
</style>
