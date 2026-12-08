<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const row1Opacity = $derived(step >= 0 ? 1 : 0.35);
  const row2Opacity = $derived(step >= 1 ? 1 : 0.25);
  const row3Opacity = $derived(step >= 2 ? 1 : 0.18);
  const canalGlowOpacity = $derived(step >= 1 ? 0.95 : 0.6);
</script>

<svg
  class="mesopotamia-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Stepped Mesopotamian Ziggurat under crescent moon, shimmering Euphrates irrigation canals, and reed stylus pressing cuneiform wedge strokes onto warm clay tablet"
>
  <defs>
    <linearGradient id="mes-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#162D50" stop-opacity="0.12" />
      <stop offset="55%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F2E4C8" />
    </linearGradient>
    <linearGradient id="mes-clay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E7CFA4" />
      <stop offset="100%" stop-color="#C89E68" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#mes-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Crescent Moon & Star of Inanna -->
  <g class="crescent-moon">
    <path d="M 110 42 A 18 18 0 1 0 132 64 A 14 14 0 1 1 110 42 Z" fill="#9E7823" />
    <polygon points="148,46 150,51 155,53 150,55 148,60 146,55 141,53 146,51" fill="#162D50" />
  </g>

  <!-- Stepped Mesopotamian Ziggurat of Ur (Left) -->
  <g class="ziggurat">
    <!-- Tier 1 -->
    <polygon points="34,186 48,144 218,144 232,186" fill="#C9A875" stroke="#171411" stroke-width="1.1" />
    <!-- Tier 2 -->
    <polygon points="62,144 74,112 192,112 204,144" fill="#D9BC8C" stroke="#171411" stroke-width="1.1" />
    <!-- Tier 3 Shrine -->
    <rect x="94" y="84" width="78" height="28" fill="#B84322" stroke="#171411" stroke-width="1.1" />
    <rect x="122" y="94" width="22" height="18" fill="#162D50" />
    <!-- Recessed buttress lines -->
    <g stroke="#7B5B17" stroke-width="1" opacity="0.6">
      <line x1="64" y1="144" x2="64" y2="186" />
      <line x1="84" y1="144" x2="84" y2="186" />
      <line x1="182" y1="144" x2="182" y2="186" />
      <line x1="202" y1="144" x2="202" y2="186" />
    </g>
    <!-- Grand Central Staircase -->
    <polygon points="114,186 125,112 141,112 152,186" fill="#FAF6ED" stroke="#171411" stroke-width="1" />
    <g stroke="#9E7823" stroke-width="0.9">
      <line x1="117" y1="172" x2="149" y2="172" />
      <line x1="119" y1="158" x2="147" y2="158" />
      <line x1="121" y1="144" x2="145" y2="144" />
      <line x1="123" y1="130" x2="143" y2="130" />
    </g>
  </g>

  <!-- Euphrates Irrigation Canals Shimmering (Center-Bottom) -->
  <g class="euphrates-canals" style={`opacity: ${canalGlowOpacity};`}>
    <!-- Main Euphrates branch & feeder canals -->
    <path d="M 30 206 Q 160 198 290 212 T 418 202" fill="none" stroke="#162D50" stroke-width="6" stroke-linecap="round" />
    <path d="M 164 202 L 194 226" fill="none" stroke="#162D50" stroke-width="3.2" />
    <path d="M 244 206 L 266 228" fill="none" stroke="#162D50" stroke-width="3.2" />
    <path d="M 326 208 L 352 226" fill="none" stroke="#162D50" stroke-width="3.2" />
    <!-- Shimmering water flow -->
    <path
      class="canal-shimmer"
      d="M 34 206 Q 160 198 290 212 T 416 202"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.3"
      stroke-dasharray="10 12"
    />
    <!-- Irrigated barley plots -->
    <rect x="202" y="214" width="32" height="12" rx="1" fill="#265941" opacity="0.62" />
    <rect x="276" y="214" width="38" height="12" rx="1" fill="#265941" opacity="0.72" />
  </g>

  <!-- Warm Clay Tablet & Reed Stylus Cuneiform Writing (Right) -->
  <g class="clay-tablet-group">
    <!-- Beveled Clay Tablet -->
    <rect x="444" y="54" width="166" height="168" rx="14" fill="url(#mes-clay)" stroke="#7B5B17" stroke-width="1.5" />
    <rect x="454" y="64" width="146" height="148" rx="8" fill="none" stroke="#9E7823" stroke-width="0.9" />
    <!-- Horizontal tablet registers -->
    <line x1="458" y1="108" x2="596" y2="108" stroke="#7B5B17" stroke-width="1" />
    <line x1="458" y1="156" x2="596" y2="156" stroke="#7B5B17" stroke-width="1" />
    <line x1="527" y1="68" x2="527" y2="206" stroke="#7B5B17" stroke-width="0.9" />

    <!-- Cuneiform Wedge Strokes (3 Progressive Registers) -->
    <g class="wedge-row-1" fill="#171411" style={`opacity: ${row1Opacity};`}>
      <polygon points="468,82 478,86 468,90" />
      <line x1="474" y1="86" x2="492" y2="86" stroke="#171411" stroke-width="1.8" />
      <polygon points="502,76 506,86 510,76" />
      <line x1="506" y1="82" x2="506" y2="98" stroke="#171411" stroke-width="1.8" />
      <polygon points="540,80 550,84 540,88" />
      <polygon points="540,90 550,94 540,98" />
      <line x1="546" y1="84" x2="564" y2="84" stroke="#171411" stroke-width="1.6" />
    </g>

    <g class="wedge-row-2" fill="#162D50" style={`opacity: ${row2Opacity};`}>
      <polygon points="468,122 472,132 476,122" />
      <polygon points="480,122 484,132 488,122" />
      <polygon points="494,130 504,134 494,138" />
      <line x1="500" y1="134" x2="516" y2="134" stroke="#162D50" stroke-width="1.6" />
      <polygon points="542,126 552,130 542,134" />
      <polygon points="562,120 566,130 570,120" />
      <line x1="566" y1="126" x2="566" y2="146" stroke="#162D50" stroke-width="1.8" />
    </g>

    <g class="wedge-row-3" fill="#B84322" style={`opacity: ${row3Opacity};`}>
      <polygon points="470,172 480,176 470,180" />
      <polygon points="470,184 480,188 470,192" />
      <line x1="476" y1="176" x2="496" y2="176" stroke="#B84322" stroke-width="1.8" />
      <polygon points="542,172 546,182 550,172" />
      <polygon points="558,176 568,180 558,184" />
      <line x1="564" y1="180" x2="584" y2="180" stroke="#B84322" stroke-width="1.8" />
    </g>

    <!-- Angled Reed Stylus pressing wedges -->
    <g class="reed-stylus">
      <polygon points="564,142 572,135 620,76 613,69" fill="#9E7823" stroke="#171411" stroke-width="1.1" />
      <polygon points="562,145 566,138 571,142" fill="#171411" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="133" y="242" text-anchor="middle">STEPPED ZIGGURAT</text>
    <text x="310" y="242" text-anchor="middle">EUPHRATES CANALS</text>
    <text x="527" y="242" text-anchor="middle">CUNEIFORM CLAY TABLET</text>
  </g>
</svg>

<style>
  .mesopotamia-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .crescent-moon {
    transform-origin: 120px 54px;
    animation: mes-moon 12s ease-in-out infinite;
  }

  .euphrates-canals {
    transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .canal-shimmer {
    animation: mes-river 9s linear infinite;
  }

  .wedge-row-1, .wedge-row-2, .wedge-row-3 {
    transition: opacity 450ms ease-out;
  }

  .reed-stylus {
    transform-origin: 564px 142px;
    animation: mes-stylus 6s ease-in-out infinite;
  }

  @keyframes mes-moon {
    0%, 100% { opacity: 0.82; }
    50% { opacity: 1; }
  }

  @keyframes mes-river {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -44; }
  }

  @keyframes mes-stylus {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    45% { transform: translate(-8px, 6px) rotate(-3deg); }
    65% { transform: translate(-2px, 2px) rotate(-1deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .crescent-moon, .canal-shimmer, .reed-stylus {
      animation: none !important;
    }
    .euphrates-canals, .wedge-row-1, .wedge-row-2, .wedge-row-3 {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .crescent-moon,
  :global([data-reduced-motion="true"]) .canal-shimmer,
  :global([data-reduced-motion="true"]) .reed-stylus {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .euphrates-canals,
  :global([data-reduced-motion="true"]) .wedge-row-1,
  :global([data-reduced-motion="true"]) .wedge-row-2,
  :global([data-reduced-motion="true"]) .wedge-row-3 {
    transition-duration: 0.01ms !important;
  }
</style>
