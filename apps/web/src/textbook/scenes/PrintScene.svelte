<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const sheetReveal2 = $derived(step >= 1 ? 1 : 0.35);
  const sheetReveal3 = $derived(step >= 2 ? 1 : 0.25);
  const inkWaveScale = $derived(0.85 + Math.min(step, 3) * 0.12);
</script>

<svg
  class="print-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Wooden screw printing press lever descending, newly printed broadsheet folios floating upward, and rising vernacular ink-wave rings across India"
>
  <defs>
    <linearGradient id="prt-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F3EAD6" />
    </linearGradient>
    <linearGradient id="prt-wood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6F4C28" />
      <stop offset="100%" stop-color="#4A3219" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#prt-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Wooden Gutenberg / Serampore Screw-Press (Left) -->
  <g class="screw-press">
    <!-- Press base & cheek uprights -->
    <rect x="44" y="206" width="142" height="14" fill="url(#prt-wood)" stroke="#171411" stroke-width="1.1" />
    <rect x="64" y="64" width="16" height="142" fill="url(#prt-wood)" stroke="#171411" stroke-width="1.1" />
    <rect x="150" y="64" width="16" height="142" fill="url(#prt-wood)" stroke="#171411" stroke-width="1.1" />
    <!-- Crown beam & till -->
    <rect x="52" y="54" width="126" height="16" rx="2" fill="url(#prt-wood)" stroke="#171411" stroke-width="1.1" />
    <rect x="78" y="108" width="74" height="10" fill="#5C5243" />
    <!-- Press bed & inked type chase -->
    <rect x="68" y="176" width="94" height="12" fill="#433B30" />
    <rect x="82" y="170" width="66" height="6" fill="#162D50" />

    <!-- Moving brass screw, platen & lever -->
    <g class="press-ram">
      <!-- Threaded brass screw -->
      <rect x="109" y="70" width="12" height="62" fill="#9E7823" stroke="#171411" stroke-width="0.9" />
      <g stroke="#171411" stroke-width="1">
        <line x1="109" y1="80" x2="121" y2="84" />
        <line x1="109" y1="90" x2="121" y2="94" />
        <line x1="109" y1="100" x2="121" y2="104" />
        <line x1="109" y1="110" x2="121" y2="114" />
      </g>
      <!-- Wooden platen -->
      <rect x="80" y="132" width="70" height="16" fill="#9E7823" stroke="#171411" stroke-width="1.1" />
      <!-- Lever handle -->
      <line x1="115" y1="96" x2="184" y2="116" stroke="#171411" stroke-width="3.2" stroke-linecap="round" />
      <circle cx="184" cy="116" r="5" fill="#B84322" />
    </g>
  </g>

  <!-- Floating Broadsheet Folios (Center) -->
  <g class="broadsheets">
    <!-- Folio 1 -->
    <g class="sheet-float-1">
      <rect x="234" y="138" width="64" height="82" rx="2" fill="#FFFDF8" stroke="#162D50" stroke-width="1.2" />
      <rect x="242" y="146" width="48" height="8" fill="#162D50" />
      <line x1="242" y1="162" x2="290" y2="162" stroke="#B84322" stroke-width="1.4" />
      <g stroke="#5C5243" stroke-width="1.1" opacity="0.72">
        <line x1="242" y1="170" x2="264" y2="170" />
        <line x1="268" y1="170" x2="290" y2="170" />
        <line x1="242" y1="178" x2="264" y2="178" />
        <line x1="268" y1="178" x2="290" y2="178" />
        <line x1="242" y1="186" x2="264" y2="186" />
        <line x1="268" y1="186" x2="290" y2="186" />
        <line x1="242" y1="194" x2="290" y2="194" />
        <line x1="242" y1="202" x2="282" y2="202" />
      </g>
    </g>

    <!-- Folio 2 -->
    <g class="sheet-float-2" style={`opacity: ${sheetReveal2};`}>
      <rect x="292" y="88" width="60" height="76" rx="2" fill="#FFFDF8" stroke="#9E7823" stroke-width="1.2" />
      <rect x="299" y="96" width="46" height="7" fill="#B84322" />
      <g stroke="#162D50" stroke-width="1" opacity="0.7">
        <line x1="299" y1="112" x2="345" y2="112" />
        <line x1="299" y1="120" x2="345" y2="120" />
        <line x1="299" y1="128" x2="345" y2="128" />
        <line x1="299" y1="136" x2="334" y2="136" />
        <line x1="299" y1="144" x2="345" y2="144" />
      </g>
    </g>

    <!-- Folio 3 -->
    <g class="sheet-float-3" style={`opacity: ${sheetReveal3};`}>
      <rect x="242" y="48" width="54" height="68" rx="2" fill="#FFFDF8" stroke="#162D50" stroke-width="1.1" />
      <rect x="248" y="55" width="42" height="6" fill="#265941" />
      <g stroke="#5C5243" stroke-width="0.9" opacity="0.65">
        <line x1="248" y1="68" x2="290" y2="68" />
        <line x1="248" y1="76" x2="290" y2="76" />
        <line x1="248" y1="84" x2="290" y2="84" />
        <line x1="248" y1="92" x2="278" y2="92" />
      </g>
    </g>
  </g>

  <!-- Rising Vernacular Ink-Wave Rings Across India (Right) -->
  <g class="vernacular-india">
    <!-- Stylized Indian Subcontinent Silhouette -->
    <path
      d="M 464 56 L 494 46 L 520 68 L 566 86 L 592 78 L 574 114 L 542 132 L 516 178 L 496 220 L 478 182 L 456 142 L 434 126 L 444 96 Z"
      fill="#EADDC1"
      stroke="#9E7823"
      stroke-width="1.4"
    />

    <!-- Expanding Press Pulse Rings (Bengal / Serampore, Bombay / Poona, Madras) -->
    <g class="ink-waves" style={`transform: scale(${inkWaveScale});`}>
      <!-- Calcutta / Serampore hub -->
      <circle cx="554" cy="112" r="14" fill="none" stroke="#B84322" stroke-width="1.4" class="ink-ring-1" />
      <circle cx="554" cy="112" r="24" fill="none" stroke="#B84322" stroke-width="1" class="ink-ring-2" />
      <circle cx="554" cy="112" r="4" fill="#B84322" />

      <!-- Bombay / Poona hub -->
      <circle cx="462" cy="144" r="12" fill="none" stroke="#162D50" stroke-width="1.4" class="ink-ring-1" />
      <circle cx="462" cy="144" r="22" fill="none" stroke="#162D50" stroke-width="1" class="ink-ring-2" />
      <circle cx="462" cy="144" r="4" fill="#162D50" />

      <!-- Madras hub -->
      <circle cx="508" cy="186" r="12" fill="none" stroke="#265941" stroke-width="1.4" class="ink-ring-1" />
      <circle cx="508" cy="186" r="22" fill="none" stroke="#265941" stroke-width="1" class="ink-ring-2" />
      <circle cx="508" cy="186" r="4" fill="#265941" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="115" y="242" text-anchor="middle">WOODEN SCREW-PRESS</text>
    <text x="292" y="242" text-anchor="middle">BROADSHEET FOLIOS</text>
    <text x="510" y="242" text-anchor="middle">VERNACULAR PRINT WAVES</text>
  </g>
</svg>

<style>
  .print-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .press-ram {
    animation: prt-press 8s ease-in-out infinite;
  }

  .sheet-float-1 {
    animation: prt-float-a 7s ease-in-out infinite;
  }

  .sheet-float-2 {
    animation: prt-float-b 8.5s ease-in-out infinite 0.8s;
    transition: opacity 450ms ease-out;
  }

  .sheet-float-3 {
    animation: prt-float-a 9.5s ease-in-out infinite 1.6s;
    transition: opacity 450ms ease-out;
  }

  .ink-waves {
    transform-origin: 508px 144px;
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .ink-ring-1 {
    animation: prt-pulse 4s ease-out infinite;
  }

  .ink-ring-2 {
    animation: prt-pulse 4s ease-out infinite 1.5s;
  }

  @keyframes prt-press {
    0%, 100% { transform: translateY(0px); }
    45%, 60% { transform: translateY(20px); }
  }

  @keyframes prt-float-a {
    0%, 100% { transform: translateY(0px) rotate(-1deg); }
    50% { transform: translateY(-9px) rotate(1.5deg); }
  }

  @keyframes prt-float-b {
    0%, 100% { transform: translateY(0px) rotate(1.5deg); }
    50% { transform: translateY(-11px) rotate(-1deg); }
  }

  @keyframes prt-pulse {
    0% { opacity: 0.95; }
    100% { opacity: 0.15; }
  }

  @media (prefers-reduced-motion: reduce) {
    .press-ram, .sheet-float-1, .sheet-float-2, .sheet-float-3,
    .ink-ring-1, .ink-ring-2 {
      animation: none !important;
    }
    .sheet-float-2, .sheet-float-3, .ink-waves {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .press-ram,
  :global([data-reduced-motion="true"]) .sheet-float-1,
  :global([data-reduced-motion="true"]) .sheet-float-2,
  :global([data-reduced-motion="true"]) .sheet-float-3,
  :global([data-reduced-motion="true"]) .ink-ring-1,
  :global([data-reduced-motion="true"]) .ink-ring-2 {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .sheet-float-2,
  :global([data-reduced-motion="true"]) .sheet-float-3,
  :global([data-reduced-motion="true"]) .ink-waves {
    transition-duration: 0.01ms !important;
  }
</style>
