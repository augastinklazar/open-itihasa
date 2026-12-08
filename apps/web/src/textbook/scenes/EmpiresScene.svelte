<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const bargeShiftX = $derived(Math.min(step, 3) * 18);
  const capitalGlowOpacity = $derived(step >= 2 ? 1 : 0.65);
  const forgeIntensity = $derived(step >= 1 ? 1 : 0.72);
</script>

<svg
  class="empires-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Magadha iron forge rising embers, Ganga river barge gliding toward Pataliputra timber palisades, and rotating Mauryan Ashokan Dharmachakra above the Lion Capital"
>
  <defs>
    <linearGradient id="emp-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F3E8D2" />
    </linearGradient>
    <radialGradient id="emp-forge-glow" cx="50%" cy="65%" r="55%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.72" />
      <stop offset="60%" stop-color="#9E7823" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="emp-ganga" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#162D50" stop-opacity="0.88" />
      <stop offset="55%" stop-color="#224578" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#162D50" stop-opacity="0.78" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#emp-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Magadha Iron Forge (Left) -->
  <g class="magadha-forge" style={`opacity: ${forgeIntensity};`}>
    <circle cx="96" cy="176" r="56" fill="url(#emp-forge-glow)" />
    <!-- Stone bloomery furnace -->
    <path d="M 58 222 L 74 148 L 118 148 L 134 222 Z" fill="#433B30" stroke="#171411" stroke-width="1.2" />
    <rect x="82" y="136" width="28" height="12" fill="#5C5243" stroke="#171411" stroke-width="1" />
    <!-- Furnace molten mouth -->
    <path d="M 84 222 L 84 192 Q 96 182 108 192 L 108 222 Z" fill="#B84322" />
    <path d="M 90 222 L 90 198 Q 96 192 102 198 L 102 222 Z" fill="#F3EAD6" opacity="0.85" />
    <!-- Anvil & iron blade silhouette -->
    <path d="M 142 222 L 142 210 L 132 210 L 138 202 L 164 202 L 160 210 L 154 210 L 154 222 Z" fill="#162D50" />
    <!-- Rising glowing iron embers -->
    <g class="embers">
      <circle class="ember-1" cx="90" cy="128" r="2.6" fill="#B84322" />
      <circle class="ember-2" cx="98" cy="122" r="2.1" fill="#9E7823" />
      <circle class="ember-3" cx="105" cy="130" r="2.4" fill="#B84322" />
      <circle class="ember-4" cx="94" cy="116" r="1.8" fill="#B84322" />
    </g>
  </g>

  <!-- Ganga River & Timber Palisades of Pataliputra (Center) -->
  <g class="pataliputra-corridor">
    <!-- Timber Palisade Wall & Watchtower -->
    <g fill="#7B5B17" stroke="#171411" stroke-width="0.9">
      <rect x="278" y="114" width="12" height="58" rx="2" />
      <rect x="292" y="118" width="12" height="54" rx="2" />
      <rect x="306" y="114" width="12" height="58" rx="2" />
      <rect x="320" y="118" width="12" height="54" rx="2" />
      <rect x="334" y="114" width="12" height="58" rx="2" />
      <rect x="348" y="118" width="12" height="54" rx="2" />
      <rect x="362" y="114" width="12" height="58" rx="2" />
      <rect x="376" y="118" width="12" height="54" rx="2" />
    </g>
    <!-- Watchtower gallery -->
    <rect x="314" y="90" width="38" height="28" fill="#B84322" stroke="#171411" stroke-width="1" />
    <polygon points="308,90 333,72 358,90" fill="#162D50" />
    <rect x="327" y="102" width="12" height="16" fill="#FAF6ED" />

    <!-- Ganga River Band -->
    <path d="M 164 176 L 444 176 L 444 222 L 164 222 Z" fill="url(#emp-ganga)" />
    <path
      class="ganga-ripple"
      d="M 170 194 Q 210 189 250 194 T 330 194 T 436 194"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.2"
      stroke-dasharray="10 10"
      opacity="0.65"
    />
    <path
      class="ganga-ripple"
      d="M 176 208 Q 220 203 264 208 T 352 208 T 432 208"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="0.9"
      stroke-dasharray="6 12"
      opacity="0.45"
    />

    <!-- Ganga Cargo Barge moving toward Pataliputra -->
    <g class="ganga-barge" style={`transform: translateX(${bargeShiftX}px);`}>
      <g class="barge-float">
        <path d="M 192 184 L 252 184 L 242 196 L 202 196 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.9" />
        <rect x="208" y="175" width="28" height="9" fill="#B84322" stroke="#171411" stroke-width="0.8" />
        <line x1="222" y1="175" x2="222" y2="150" stroke="#FAF6ED" stroke-width="1.4" />
        <polygon points="222,152 242,167 222,171" fill="#FAF6ED" />
      </g>
    </g>
  </g>

  <!-- Mauryan Lion Capital & Rotating Ashokan Wheel (Right) -->
  <g class="mauryan-pillar" style={`opacity: ${capitalGlowOpacity};`}>
    <!-- Sandstone pillar base & shaft -->
    <rect x="514" y="136" width="24" height="86" fill="#D9C398" stroke="#9E7823" stroke-width="1.2" />
    <rect x="504" y="216" width="44" height="8" fill="#9E7823" />
    <!-- Bell-shaped lotus base -->
    <path d="M 504 136 Q 526 118 548 136 Z" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <rect x="506" y="118" width="40" height="8" rx="2" fill="#E6D5B1" stroke="#9E7823" stroke-width="1" />
    <!-- Sculpted Lion Silhouette Crown -->
    <path
      d="M 510 118 L 510 98 Q 512 86 521 88 L 526 84 L 531 88 Q 540 86 542 98 L 542 118 Z"
      fill="#9E7823"
      stroke="#171411"
      stroke-width="1.1"
    />
    <circle cx="517" cy="96" r="2" fill="#FAF6ED" />
    <circle cx="535" cy="96" r="2" fill="#FAF6ED" />

    <!-- Ashokan 24-spoke Dharmachakra rotating cleanly above/behind -->
    <g class="ashokan-wheel">
      <circle cx="526" cy="60" r="22" fill="none" stroke="#162D50" stroke-width="2.2" />
      <circle cx="526" cy="60" r="18" fill="none" stroke="#9E7823" stroke-width="0.9" />
      <circle cx="526" cy="60" r="4" fill="#B84322" />
      <g stroke="#162D50" stroke-width="1.1">
        <line x1="526" y1="38" x2="526" y2="82" />
        <line x1="504" y1="60" x2="548" y2="60" />
        <line x1="510.4" y1="44.4" x2="541.6" y2="75.6" />
        <line x1="541.6" y1="44.4" x2="510.4" y2="75.6" />
        <line x1="515" y1="41" x2="537" y2="79" />
        <line x1="537" y1="41" x2="515" y2="79" />
        <line x1="507" y1="49" x2="545" y2="71" />
        <line x1="545" y1="49" x2="507" y2="71" />
      </g>
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="96" y="242" text-anchor="middle">MAGADHA IRON FORGE</text>
    <text x="304" y="242" text-anchor="middle">GANGA TRADE &amp; PATALIPUTRA</text>
    <text x="526" y="242" text-anchor="middle">MAURYAN DHAMMA PILLAR</text>
  </g>
</svg>

<style>
  .empires-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .magadha-forge,
  .mauryan-pillar {
    transition: opacity 450ms ease-out;
  }

  .ember-1 { animation: emp-ember 6s ease-out infinite; }
  .ember-2 { animation: emp-ember 7.5s ease-out infinite 1.2s; }
  .ember-3 { animation: emp-ember 6.8s ease-out infinite 2.4s; }
  .ember-4 { animation: emp-ember 8s ease-out infinite 3.5s; }

  .ganga-ripple {
    animation: emp-river 10s linear infinite;
  }

  .ganga-barge {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .barge-float {
    transform-origin: 222px 184px;
    animation: emp-bob 6.5s ease-in-out infinite;
  }

  .ashokan-wheel {
    transform-origin: 526px 60px;
    animation: emp-wheel 16s linear infinite;
  }

  @keyframes emp-ember {
    0% { transform: translateY(0px) scale(1); opacity: 0.95; }
    75% { transform: translateY(-48px) scale(0.75); opacity: 0.45; }
    100% { transform: translateY(-64px) scale(0.4); opacity: 0; }
  }

  @keyframes emp-river {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -40; }
  }

  @keyframes emp-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-2.5px); }
  }

  @keyframes emp-wheel {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ember-1, .ember-2, .ember-3, .ember-4,
    .ganga-ripple, .barge-float, .ashokan-wheel {
      animation: none !important;
    }
    .magadha-forge, .mauryan-pillar, .ganga-barge {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .ember-1,
  :global([data-reduced-motion="true"]) .ember-2,
  :global([data-reduced-motion="true"]) .ember-3,
  :global([data-reduced-motion="true"]) .ember-4,
  :global([data-reduced-motion="true"]) .ganga-ripple,
  :global([data-reduced-motion="true"]) .barge-float,
  :global([data-reduced-motion="true"]) .ashokan-wheel {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .magadha-forge,
  :global([data-reduced-motion="true"]) .mauryan-pillar,
  :global([data-reduced-motion="true"]) .ganga-barge {
    transition-duration: 0.01ms !important;
  }
</style>
