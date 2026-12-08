<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const steppeArcOffset = $derived(Math.max(0, 1 - Math.min(step + 1, 4) * 0.25));
  const roseScale = $derived(step >= 1 ? 1.05 : 0.95);
  const shipProgressX = $derived(Math.min(step, 3) * 14);

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'empire-across-three-continents':
        return ['ROMAN AQUEDUCT', 'MEDITERRANEAN AMPHORA', 'PAPYRUS LEDGERS'];
      case 'nomadic-empires':
        return ['EURASIAN STEPPE', 'YAM RELAY CORRIDOR', 'PAIZA PASS TABLET'];
      case 'the-three-orders':
        return ['CATHEDRAL STONE ARCH', 'THREE ORDERS ESTATE', 'MONASTIC SCRIPTORIUM'];
      case 'changing-cultural-traditions':
        return ['RENAISSANCE DOME', 'HUMANIST FOLIO', 'VITRUVIAN COMPASS'];
      default:
        return ['IMPERIAL AQUEDUCT', 'STEPPE & MANOR', 'CULTURAL RENAISSANCE'];
    }
  });
</script>

<svg
  class="world-antiquity-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Roman Mediterranean aqueduct and amphora ship, Eurasian Yam relay arc, Gothic rose window arch, and Renaissance humanist printing folio"
>
  <defs>
    <linearGradient id="was-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE4CE" />
    </linearGradient>
    <linearGradient id="was-sea" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#162D50" />
      <stop offset="100%" stop-color="#224D78" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#was-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Roman Aqueduct & Mediterranean Amphora Vessel (Left) -->
  <g class="aqueduct-bay">
    <rect x="26" y="76" width="184" height="14" fill="#D9C398" stroke="#5C5243" stroke-width="1" />
    <path d="M 34 176 L 34 114 Q 54 94 74 114 L 74 176 M 88 176 L 88 114 Q 108 94 128 114 L 128 176 M 142 176 L 142 114 Q 162 94 182 114 L 182 176" fill="none" stroke="#5C5243" stroke-width="6" />
    <rect x="24" y="174" width="192" height="46" fill="url(#was-sea)" />
    <g class="med-ship" style={`transform: translateX(${shipProgressX}px);`}>
      <path d="M 54 192 L 106 192 L 96 202 L 64 202 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.9" />
      <line x1="80" y1="192" x2="80" y2="156" stroke="#FAF6ED" stroke-width="1.5" />
      <rect x="64" y="160" width="32" height="20" fill="#B84322" stroke="#FAF6ED" stroke-width="0.8" />
    </g>
  </g>

  <!-- Steppe Horizon & Yam Relay Arc (Center) -->
  <g class="yam-relay">
    <path d="M 234 186 Q 320 144 416 176 L 416 220 L 234 220 Z" fill="#EADBC0" stroke="#9E7823" stroke-width="1" />
    <path
      class="relay-arc"
      d="M 248 164 Q 326 94 404 152"
      fill="none"
      stroke="#B84322"
      stroke-width="2.4"
      pathLength="1"
      style={`stroke-dasharray: 1; stroke-dashoffset: ${steppeArcOffset * 0.65};`}
    />
    <circle cx="248" cy="164" r="5" fill="#162D50" />
    <circle cx="326" cy="122" r="5" fill="#9E7823" />
    <circle cx="404" cy="152" r="5" fill="#B84322" />
    <!-- Paiza Brass Pass -->
    <rect x="298" y="166" width="54" height="32" rx="6" fill="#9E7823" stroke="#171411" stroke-width="1.1" />
    <circle cx="325" cy="176" r="4" fill="#FAF6ED" />
    <line x1="312" y1="188" x2="338" y2="188" stroke="#FAF6ED" stroke-width="1.6" />
  </g>

  <!-- Gothic Arch & Renaissance Vitruvian Compass (Right) -->
  <g class="renaissance-arch">
    <path d="M 444 220 L 444 120 Q 524 44 604 120 L 604 220 Z" fill="#FFFDF8" stroke="#162D50" stroke-width="1.8" />
    <g class="rose-compass" style={`transform: scale(${roseScale});`}>
      <circle cx="524" cy="128" r="34" fill="none" stroke="#9E7823" stroke-width="2" />
      <rect x="500" y="104" width="48" height="48" fill="none" stroke="#162D50" stroke-width="1.2" />
      <circle cx="524" cy="128" r="14" fill="none" stroke="#B84322" stroke-width="1.4" />
      <line x1="524" y1="94" x2="524" y2="162" stroke="#162D50" stroke-width="1" />
      <line x1="490" y1="128" x2="558" y2="128" stroke="#162D50" stroke-width="1" />
    </g>
    <rect x="474" y="176" width="100" height="38" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.2" />
    <line x1="524" y1="176" x2="524" y2="214" stroke="#9E7823" stroke-width="1" />
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="118" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="325" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="524" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .world-antiquity-scene { display: block; width: 100%; height: 100%; }
  .med-ship, .rose-compass {
    transform-origin: 524px 128px;
    transition: transform 520ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .relay-arc {
    transition: stroke-dashoffset 520ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  @media (prefers-reduced-motion: reduce) {
    .med-ship, .rose-compass, .relay-arc { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .med-ship,
  :global([data-reduced-motion="true"]) .rose-compass,
  :global([data-reduced-motion="true"]) .relay-arc { transition-duration: 0.01ms !important; }
</style>
