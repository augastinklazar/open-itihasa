<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const manuscriptGlow = $derived(step >= 1 ? 1 : 0.62);
  const latticeReveal = $derived(Math.max(0, 1 - Math.min(step, 3) * 0.33));

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'bhakti-sufi-traditions':
      case 'cultural-currents-13th-17th-centuries':
        return ['TEMPLE & KHANQAH ARCH', 'DEVOTIONAL MANUSCRIPTS', 'SAQIYA & ARTISAN GUILDS'];
      case 'imperial-capital-vijayanagara':
      case 'journey-through-indian-architecture':
        return ['LOTUS MAHAL PAVILION', 'STONECUT SHILPA ARCH', 'TUNGABHADRA CANALS'];
      case 'through-the-eyes-of-travellers':
        return ['CARAVANSERAI ARCHES', 'TRAVELLER CHRONICLES', 'MARITIME ASTROLABE'];
      case 'peasants-zamindars-and-the-state':
      case 'reshaping-indias-political-map':
        return ['BULAND DARWAZA GATE', 'AIN-I-AKBARI LEDGER', 'PERSIAN WHEEL IRRIGATION'];
      default:
        return ['SYNCRETIC ARCHITECTURE', 'TRAVEL & DEVOTION', 'AGRARIAN INGENUITY'];
    }
  });
</script>

<svg
  class="medieval-deccan-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Cusped Indo-Islamic and Vijayanagara Lotus Mahal arches, Bhakti-Sufi devotional folio with glowing diya lamp, and turning Persian waterwheel irrigation canal"
>
  <defs>
    <linearGradient id="mdm-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE0C3" />
    </linearGradient>
    <radialGradient id="mdm-lamp" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.58" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="640" height="280" fill="url(#mdm-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Stepped Lotus Mahal & Sandstone Archway (Left) -->
  <g class="lotus-pavilion">
    <rect x="26" y="128" width="184" height="92" fill="#E6D5B4" stroke="#9E7823" stroke-width="1.2" />
    <!-- Stepped pyramidal roof tiers -->
    <polygon points="44,128 62,102 174,102 192,128" fill="#B84322" stroke="#171411" stroke-width="1" />
    <polygon points="74,102 90,82 146,82 162,102" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <polygon points="104,82 118,62 132,82" fill="#162D50" />
    <!-- Cusped multi-foil arches -->
    <g fill="#162D50" opacity="0.9">
      <path d="M 42 220 L 42 164 Q 56 146 70 164 L 70 220 Z" />
      <path d="M 88 220 L 88 156 Q 118 136 148 156 L 148 220 Z" />
      <path d="M 166 220 L 166 164 Q 180 146 194 164 L 194 220 Z" />
    </g>
    <!-- Animated geometric jali lattice trace -->
    <path
      class="jali-draw"
      d="M 96 184 L 118 164 L 140 184 L 118 204 Z"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.6"
      pathLength="1"
      style={`stroke-dasharray: 1; stroke-dashoffset: ${latticeReveal};`}
    />
  </g>

  <!-- Bhakti-Sufi Illuminated Folio & Brass Astrolabe (Center) -->
  <g class="devotional-folio" style={`opacity: ${manuscriptGlow};`}>
    <rect x="242" y="66" width="156" height="154" rx="6" fill="#FFFDF8" stroke="#9E7823" stroke-width="1.6" />
    <rect x="252" y="76" width="136" height="134" rx="3" fill="none" stroke="#B84322" stroke-width="1" />
    <rect x="276" y="88" width="88" height="12" fill="#162D50" />
    <g stroke="#433B30" stroke-width="1.3" opacity="0.76">
      <line x1="268" y1="116" x2="372" y2="116" />
      <line x1="268" y1="130" x2="362" y2="130" />
      <line x1="268" y1="144" x2="372" y2="144" />
      <line x1="268" y1="158" x2="348" y2="158" />
    </g>
    <circle cx="320" cy="186" r="24" fill="url(#mdm-lamp)" class="lamp-breath" />
    <path d="M 304 192 Q 320 202 336 192 Z" fill="#9E7823" stroke="#171411" stroke-width="0.9" />
    <path d="M 320 174 Q 325 182 320 190 Q 315 182 320 174 Z" fill="#B84322" />
  </g>

  <!-- Rotating Persian Waterwheel (Saqiya / Rahat) & Terrace Canal (Right) -->
  <g class="persian-wheel-unit">
    <rect x="424" y="192" width="194" height="28" fill="#162D50" />
    <path
      class="canal-flow"
      d="M 428 206 Q 476 201 524 206 T 614 206"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.2"
      stroke-dasharray="9 9"
    />
    <!-- Support timber frame -->
    <polygon points="496,192 522,124 548,192" fill="none" stroke="#5C5243" stroke-width="3" />
    <!-- Rotating wheel & water pots -->
    <g class="rahat-wheel">
      <circle cx="522" cy="132" r="46" fill="none" stroke="#9E7823" stroke-width="4" />
      <circle cx="522" cy="132" r="38" fill="none" stroke="#171411" stroke-width="1.2" />
      <circle cx="522" cy="132" r="6" fill="#B84322" />
      <g stroke="#7B5B17" stroke-width="1.6">
        <line x1="522" y1="86" x2="522" y2="178" />
        <line x1="476" y1="132" x2="568" y2="132" />
        <line x1="489" y1="99" x2="555" y2="165" />
        <line x1="555" y1="99" x2="489" y2="165" />
      </g>
      <g fill="#B84322" stroke="#171411" stroke-width="0.9">
        <rect x="518" y="80" width="8" height="10" rx="2" />
        <rect x="564" y="128" width="8" height="10" rx="2" />
        <rect x="518" y="174" width="8" height="10" rx="2" />
        <rect x="472" y="128" width="8" height="10" rx="2" />
      </g>
    </g>
    <!-- Green terraced fields -->
    <rect x="568" y="176" width="52" height="16" fill="#265941" opacity="0.8" />
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="118" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="320" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="522" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .medieval-deccan-scene { display: block; width: 100%; height: 100%; }
  .devotional-folio, .jali-draw {
    transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      stroke-dashoffset 520ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .rahat-wheel {
    transform-origin: 522px 132px;
    animation: mdm-spin 16s linear infinite;
  }
  .canal-flow { animation: mdm-flow 8s linear infinite; }
  .lamp-breath {
    transform-origin: 320px 186px;
    animation: mdm-glow 4s ease-in-out infinite;
  }

  @keyframes mdm-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes mdm-flow {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -36; }
  }
  @keyframes mdm-glow {
    0%, 100% { transform: scale(0.92); opacity: 0.72; }
    50% { transform: scale(1.1); opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .rahat-wheel, .canal-flow, .lamp-breath { animation: none !important; }
    .devotional-folio, .jali-draw { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .rahat-wheel,
  :global([data-reduced-motion="true"]) .canal-flow,
  :global([data-reduced-motion="true"]) .lamp-breath { animation: none !important; }
  :global([data-reduced-motion="true"]) .devotional-folio,
  :global([data-reduced-motion="true"]) .jali-draw { transition-duration: 0.01ms !important; }
</style>
