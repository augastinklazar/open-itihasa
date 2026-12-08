<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const reservoirShiftY = $derived(Math.max(0, 22 - Math.min(step, 3) * 7));
  const boatAdvanceX = $derived(Math.min(step, 3) * 14);
  const gridOpacity = $derived(step >= 1 ? 1 : 0.72);
</script>

<svg
  class="harappa-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Harappan urban architecture: terraced Citadel and Lower Town grid, flowing Indus river waves, rising monsoon water inside Dholavira stepped stone reservoir, and Lothal tidal dock sailboat"
>
  <defs>
    <linearGradient id="hrp-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F2E7D0" />
    </linearGradient>
    <linearGradient id="hrp-water" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#274E7D" stop-opacity="0.88" />
      <stop offset="100%" stop-color="#162D50" stop-opacity="0.96" />
    </linearGradient>
    <linearGradient id="hrp-brick" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C85936" />
      <stop offset="100%" stop-color="#9A361A" />
    </linearGradient>
    <clipPath id="hrp-reservoir-clip">
      <rect x="332" y="138" width="124" height="74" />
    </clipPath>
    <clipPath id="hrp-dock-clip">
      <rect x="488" y="152" width="124" height="68" />
    </clipPath>
  </defs>

  <rect width="640" height="280" fill="url(#hrp-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Warm Monsoon Sun & Horizon Contour -->
  <circle cx="96" cy="64" r="24" fill="#9E7823" opacity="0.18" />
  <circle cx="96" cy="64" r="14" fill="#B84322" opacity="0.22" />
  <path d="M 10 102 Q 160 88 320 100 T 630 96" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Flowing Indus River Wave Paths (Northern Plain) -->
  <g class="indus-river">
    <path
      d="M 18 92 Q 92 78 166 92 T 314 90 T 462 92 T 622 86"
      fill="none"
      stroke="#162D50"
      stroke-width="2.4"
      opacity="0.72"
    />
    <path
      class="river-wave-a"
      d="M 24 88 Q 96 74 168 88 T 316 86 T 464 88 T 618 82"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.2"
      stroke-dasharray="10 12"
    />
    <path
      class="river-wave-b"
      d="M 24 96 Q 96 82 168 96 T 316 94 T 464 96 T 618 90"
      fill="none"
      stroke="#162D50"
      stroke-width="1.1"
      stroke-dasharray="8 14"
      opacity="0.55"
    />
  </g>

  <!-- Terraced Citadel (Left) -->
  <g class="citadel-block">
    <!-- Mudbrick mound base -->
    <polygon points="24,224 44,126 174,126 194,224" fill="#E5D5B5" stroke="#9E7823" stroke-width="1.2" />
    <!-- Baked brick bastion courses -->
    <rect x="50" y="106" width="118" height="22" fill="url(#hrp-brick)" stroke="#171411" stroke-width="1" />
    <!-- Great Bath colonnade arches -->
    <rect x="64" y="112" width="12" height="16" fill="#FAF6ED" />
    <rect x="84" y="112" width="12" height="16" fill="#FAF6ED" />
    <rect x="104" y="112" width="12" height="16" fill="#FAF6ED" />
    <rect x="124" y="112" width="12" height="16" fill="#FAF6ED" />
    <rect x="144" y="112" width="12" height="16" fill="#FAF6ED" />
    <!-- Great Bath inner basin -->
    <rect x="68" y="142" width="84" height="26" fill="#162D50" opacity="0.86" stroke="#9E7823" stroke-width="1.2" />
    <line x1="74" y1="149" x2="146" y2="149" stroke="#FAF6ED" stroke-width="0.9" opacity="0.6" />
    <line x1="74" y1="156" x2="146" y2="156" stroke="#FAF6ED" stroke-width="0.9" opacity="0.45" />
  </g>

  <!-- Lower Town Orthogonal Street Grid (Center-Left) -->
  <g class="lower-town" style={`opacity: ${gridOpacity};`}>
    <rect x="198" y="142" width="112" height="82" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.2" />
    <!-- Orthogonal street & drainage lines -->
    <g stroke="#162D50" stroke-width="1.8" opacity="0.72">
      <line x1="234" y1="142" x2="234" y2="224" />
      <line x1="272" y1="142" x2="272" y2="224" />
      <line x1="198" y1="170" x2="310" y2="170" />
      <line x1="198" y1="198" x2="310" y2="198" />
    </g>
    <!-- Baked brick residential blocks -->
    <g fill="#B84322" opacity="0.82">
      <rect x="204" y="147" width="24" height="18" rx="1" />
      <rect x="240" y="147" width="26" height="18" rx="1" />
      <rect x="278" y="147" width="26" height="18" rx="1" />
      <rect x="204" y="175" width="24" height="18" rx="1" />
      <rect x="240" y="175" width="26" height="18" rx="1" />
      <rect x="278" y="175" width="26" height="18" rx="1" />
      <rect x="204" y="203" width="24" height="16" rx="1" />
      <rect x="240" y="203" width="26" height="16" rx="1" />
      <rect x="278" y="203" width="26" height="16" rx="1" />
    </g>
    <!-- Courtyards inside blocks -->
    <g fill="#FAF6ED">
      <rect x="211" y="152" width="10" height="8" />
      <rect x="248" y="152" width="10" height="8" />
      <rect x="286" y="180" width="10" height="8" />
      <rect x="248" y="180" width="10" height="8" />
    </g>
  </g>

  <!-- Dholavira Stepped Stone Reservoir (Center-Right) -->
  <g class="dholavira-reservoir">
    <rect x="326" y="132" width="136" height="88" fill="#E9DEC6" stroke="#9E7823" stroke-width="1.3" />
    <!-- Stepped stone tiers -->
    <rect x="332" y="138" width="124" height="74" fill="#D6C7A9" stroke="#5C5243" stroke-width="0.9" />
    <rect x="342" y="148" width="104" height="58" fill="#C9B794" stroke="#5C5243" stroke-width="0.9" />
    <rect x="352" y="158" width="84" height="42" fill="#B9A47C" stroke="#5C5243" stroke-width="0.9" />
    <!-- Rising Monsoon Water clipped inside reservoir -->
    <g clip-path="url(#hrp-reservoir-clip)">
      <g class="reservoir-water" style={`transform: translateY(${reservoirShiftY}px);`}>
        <rect x="330" y="154" width="128" height="76" fill="url(#hrp-water)" />
        <path
          class="reservoir-ripple"
          d="M 332 158 Q 362 153 394 158 T 456 158"
          fill="none"
          stroke="#FAF6ED"
          stroke-width="1.3"
          stroke-dasharray="9 7"
          opacity="0.72"
        />
        <path
          d="M 338 172 Q 372 168 406 172 T 452 172"
          fill="none"
          stroke="#FAF6ED"
          stroke-width="0.9"
          opacity="0.45"
        />
      </g>
    </g>
    <!-- Stone steps overlay on left flank -->
    <g fill="#F3EAD6" stroke="#5C5243" stroke-width="0.8">
      <rect x="332" y="142" width="14" height="5" />
      <rect x="336" y="149" width="14" height="5" />
      <rect x="340" y="156" width="14" height="5" />
      <rect x="344" y="163" width="14" height="5" />
    </g>
  </g>

  <!-- Lothal Tidal Dock & Gliding Sailboat (Right) -->
  <g class="lothal-dock">
    <!-- Brick dockyard basin walls -->
    <rect x="480" y="144" width="138" height="80" fill="#B84322" stroke="#171411" stroke-width="1" />
    <rect x="488" y="152" width="124" height="68" fill="#162D50" />
    <g clip-path="url(#hrp-dock-clip)">
      <path
        class="dock-tide"
        d="M 488 186 Q 520 181 552 186 T 616 186"
        fill="none"
        stroke="#FAF6ED"
        stroke-width="1.1"
        stroke-dasharray="8 8"
        opacity="0.6"
      />
      <!-- Gliding Harappan sailboat -->
      <g class="lothal-boat" style={`transform: translateX(${boatAdvanceX}px);`}>
        <g class="lothal-boat-bob">
          <path d="M 500 192 Q 524 202 548 192 L 542 186 L 506 186 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.9" />
          <line x1="524" y1="186" x2="524" y2="156" stroke="#FAF6ED" stroke-width="1.5" />
          <path d="M 524 157 L 544 179 L 524 182 Z" fill="#FAF6ED" />
          <path d="M 522 162 L 508 180 L 522 182 Z" fill="#B84322" />
        </g>
      </g>
    </g>
    <!-- Spillway channel -->
    <rect x="610" y="176" width="18" height="18" fill="#162D50" />
  </g>

  <!-- Editorial Plate Captions -->
  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="109" y="242" text-anchor="middle">CITADEL &amp; GREAT BATH</text>
    <text x="254" y="242" text-anchor="middle">LOWER TOWN GRID</text>
    <text x="394" y="242" text-anchor="middle">DHOLAVIRA RESERVOIR</text>
    <text x="549" y="242" text-anchor="middle">LOTHAL TIDAL DOCK</text>
  </g>
</svg>

<style>
  .harappa-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .river-wave-a {
    animation: hrp-river 9s linear infinite;
  }

  .river-wave-b {
    animation: hrp-river 13s linear infinite reverse;
  }

  .reservoir-water {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .reservoir-ripple {
    animation: hrp-river 8s linear infinite;
  }

  .lower-town {
    transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .dock-tide {
    animation: hrp-river 10s linear infinite;
  }

  .lothal-boat {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .lothal-boat-bob {
    transform-origin: 524px 188px;
    animation: hrp-bob 6s ease-in-out infinite;
  }

  @keyframes hrp-river {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -44; }
  }

  @keyframes hrp-bob {
    0%, 100% { transform: translateY(0px) rotate(-1deg); }
    50% { transform: translateY(-2.5px) rotate(1.2deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .river-wave-a,
    .river-wave-b,
    .reservoir-ripple,
    .dock-tide,
    .lothal-boat-bob {
      animation: none !important;
    }
    .reservoir-water,
    .lower-town,
    .lothal-boat {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .river-wave-a,
  :global([data-reduced-motion="true"]) .river-wave-b,
  :global([data-reduced-motion="true"]) .reservoir-ripple,
  :global([data-reduced-motion="true"]) .dock-tide,
  :global([data-reduced-motion="true"]) .lothal-boat-bob {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .reservoir-water,
  :global([data-reduced-motion="true"]) .lower-town,
  :global([data-reduced-motion="true"]) .lothal-boat {
    transition-duration: 0.01ms !important;
  }
</style>
