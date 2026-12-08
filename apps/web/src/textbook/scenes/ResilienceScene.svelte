<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const tank1FillY = $derived(step >= 0 ? 0 : 18);
  const tank2FillY = $derived(step >= 1 ? 0 : 18);
  const tank3FillY = $derived(step >= 2 ? 0 : 18);
  const boatsAdvanceX = $derived(Math.min(step, 3) * 14);
</script>

<svg
  class="resilience-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Cascading Kakatiya stone tank sluices filling in sequence, turning Hampi stone chariot wheel, and Ahom river boats advancing across the Brahmaputra at Saraighat"
>
  <defs>
    <linearGradient id="res-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F2E7CF" />
    </linearGradient>
    <linearGradient id="res-tank-water" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#28588A" />
      <stop offset="100%" stop-color="#162D50" />
    </linearGradient>
    <linearGradient id="res-brahmaputra" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#162D50" />
      <stop offset="50%" stop-color="#224D78" />
      <stop offset="100%" stop-color="#265941" />
    </linearGradient>
    <clipPath id="res-tank1-clip"><rect x="30" y="96" width="66" height="26" /></clipPath>
    <clipPath id="res-tank2-clip"><rect x="76" y="136" width="76" height="26" /></clipPath>
    <clipPath id="res-tank3-clip"><rect x="128" y="176" width="84" height="28" /></clipPath>
  </defs>

  <rect width="640" height="280" fill="url(#res-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Cascading Kakatiya Stone Tank Sluices (Left) -->
  <g class="kakatiya-tanks">
    <!-- Granite check-dam stone frames -->
    <rect x="24" y="90" width="78" height="36" fill="#D6C7A9" stroke="#5C5243" stroke-width="1.2" />
    <rect x="70" y="130" width="88" height="36" fill="#D6C7A9" stroke="#5C5243" stroke-width="1.2" />
    <rect x="122" y="170" width="96" height="38" fill="#D6C7A9" stroke="#5C5243" stroke-width="1.2" />

    <!-- Tank 1 Water -->
    <g clip-path="url(#res-tank1-clip)">
      <rect
        class="sluice-water"
        x="30"
        y="98"
        width="66"
        height="26"
        fill="url(#res-tank-water)"
        style={`transform: translateY(${tank1FillY}px);`}
      />
    </g>
    <!-- Sluice spill 1 -> 2 -->
    <path
      class="sluice-stream"
      d="M 88 122 Q 94 128 94 138"
      fill="none"
      stroke="#162D50"
      stroke-width="2.4"
      stroke-dasharray="4 4"
      opacity={step >= 1 ? 0.9 : 0.3}
    />

    <!-- Tank 2 Water -->
    <g clip-path="url(#res-tank2-clip)">
      <rect
        class="sluice-water"
        x="76"
        y="138"
        width="76"
        height="26"
        fill="url(#res-tank-water)"
        style={`transform: translateY(${tank2FillY}px);`}
      />
    </g>
    <!-- Sluice spill 2 -> 3 -->
    <path
      class="sluice-stream"
      d="M 142 162 Q 148 168 148 178"
      fill="none"
      stroke="#162D50"
      stroke-width="2.4"
      stroke-dasharray="4 4"
      opacity={step >= 2 ? 0.9 : 0.3}
    />

    <!-- Tank 3 Water -->
    <g clip-path="url(#res-tank3-clip)">
      <rect
        class="sluice-water"
        x="128"
        y="178"
        width="84"
        height="28"
        fill="url(#res-tank-water)"
        style={`transform: translateY(${tank3FillY}px);`}
      />
    </g>
  </g>

  <!-- Hampi Vittala Stone Chariot & Turning Wheel (Center) -->
  <g class="hampi-chariot">
    <!-- Stepped granite plinth -->
    <rect x="248" y="196" width="144" height="14" fill="#9E7823" opacity="0.35" stroke="#5C5243" stroke-width="1" />
    <!-- Dravida Vimana Shrine Body -->
    <rect x="268" y="120" width="104" height="66" fill="#E6D6B8" stroke="#171411" stroke-width="1.2" />
    <!-- Pilaster columns -->
    <g stroke="#9E7823" stroke-width="1.4">
      <line x1="282" y1="120" x2="282" y2="186" />
      <line x1="302" y1="120" x2="302" y2="186" />
      <line x1="338" y1="120" x2="338" y2="186" />
      <line x1="358" y1="120" x2="358" y2="186" />
    </g>
    <!-- Central sanctum niche -->
    <rect x="309" y="132" width="22" height="46" fill="#162D50" opacity="0.88" />
    <path d="M 306 132 L 320 116 L 334 132 Z" fill="#B84322" />
    <!-- Stepped Gopuram / Brick Shikara -->
    <polygon points="282,120 296,92 344,92 358,120" fill="#B84322" stroke="#171411" stroke-width="1" />
    <polygon points="298,92 310,70 330,70 342,92" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <circle cx="320" cy="64" r="5" fill="#9E7823" />

    <!-- Carved Granite Chariot Wheels (Left & Right) -->
    <g class="chariot-wheel-l">
      <circle cx="282" cy="192" r="21" fill="#F3EAD6" stroke="#171411" stroke-width="2" />
      <circle cx="282" cy="192" r="16" fill="none" stroke="#9E7823" stroke-width="1.1" />
      <circle cx="282" cy="192" r="4" fill="#B84322" />
      <g stroke="#5C5243" stroke-width="1.2">
        <line x1="282" y1="171" x2="282" y2="213" />
        <line x1="261" y1="192" x2="303" y2="192" />
        <line x1="267" y1="177" x2="297" y2="207" />
        <line x1="297" y1="177" x2="267" y2="207" />
      </g>
    </g>
    <g class="chariot-wheel-r">
      <circle cx="358" cy="192" r="21" fill="#F3EAD6" stroke="#171411" stroke-width="2" />
      <circle cx="358" cy="192" r="16" fill="none" stroke="#9E7823" stroke-width="1.1" />
      <circle cx="358" cy="192" r="4" fill="#B84322" />
      <g stroke="#5C5243" stroke-width="1.2">
        <line x1="358" y1="171" x2="358" y2="213" />
        <line x1="337" y1="192" x2="379" y2="192" />
        <line x1="343" y1="177" x2="373" y2="207" />
        <line x1="373" y1="177" x2="343" y2="207" />
      </g>
    </g>
  </g>

  <!-- Brahmaputra River Boats at Saraighat (Right) -->
  <g class="saraighat-river">
    <!-- Kamarupa hills backdrop -->
    <path d="M 418 164 Q 470 118 524 148 Q 574 114 630 156 L 630 168 L 418 168 Z" fill="#265941" opacity="0.28" />
    <rect x="418" y="168" width="212" height="52" fill="url(#res-brahmaputra)" />
    <path
      class="brahmaputra-wave"
      d="M 422 184 Q 464 179 506 184 T 590 184 T 626 184"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.1"
      stroke-dasharray="9 9"
      opacity="0.65"
    />
    <path
      class="brahmaputra-wave"
      d="M 424 204 Q 466 199 508 204 T 592 204 T 626 204"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="0.9"
      stroke-dasharray="6 12"
      opacity="0.45"
    />

    <!-- Ahom Bachari Nao War-Canoes -->
    <g class="ahom-fleet" style={`transform: translateX(${boatsAdvanceX}px);`}>
      <g class="ahom-boat-bob">
        <!-- Lead canoe -->
        <path d="M 432 178 Q 464 188 504 176 L 494 186 Q 464 192 436 185 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.8" />
        <polygon points="462,179 462,162 478,168 462,173" fill="#B84322" />
        <!-- Support canoe -->
        <path d="M 484 194 Q 518 204 558 192 L 548 202 Q 518 208 488 201 Z" fill="#FAF6ED" stroke="#162D50" stroke-width="0.8" />
        <polygon points="516,195 516,179 532,185 516,190" fill="#265941" />
      </g>
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="122" y="242" text-anchor="middle">KAKATIYA CASCADING TANKS</text>
    <text x="320" y="242" text-anchor="middle">HAMPI STONE CHARIOT</text>
    <text x="524" y="242" text-anchor="middle">SARAIGHAT BRAHMAPUTRA</text>
  </g>
</svg>

<style>
  .resilience-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .sluice-water {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .sluice-stream {
    animation: res-flow 6s linear infinite;
    transition: opacity 450ms ease-out;
  }

  .chariot-wheel-l {
    transform-origin: 282px 192px;
    animation: res-wheel 14s linear infinite;
  }

  .chariot-wheel-r {
    transform-origin: 358px 192px;
    animation: res-wheel 14s linear infinite;
  }

  .brahmaputra-wave {
    animation: res-flow 10s linear infinite;
  }

  .ahom-fleet {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .ahom-boat-bob {
    transform-origin: 495px 188px;
    animation: res-bob 6s ease-in-out infinite;
  }

  @keyframes res-flow {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -36; }
  }

  @keyframes res-wheel {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes res-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-2.5px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .sluice-stream, .chariot-wheel-l, .chariot-wheel-r,
    .brahmaputra-wave, .ahom-boat-bob {
      animation: none !important;
    }
    .sluice-water, .ahom-fleet {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .sluice-stream,
  :global([data-reduced-motion="true"]) .chariot-wheel-l,
  :global([data-reduced-motion="true"]) .chariot-wheel-r,
  :global([data-reduced-motion="true"]) .brahmaputra-wave,
  :global([data-reduced-motion="true"]) .ahom-boat-bob {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .sluice-water,
  :global([data-reduced-motion="true"]) .ahom-fleet {
    transition-duration: 0.01ms !important;
  }
</style>
