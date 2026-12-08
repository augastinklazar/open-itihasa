<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const strata1X = $derived(step >= 0 ? 10 : 0);
  const strata2X = $derived(step >= 1 ? 16 : 0);
  const strata3X = $derived(step >= 2 ? 22 : 0);
  const strata4X = $derived(step >= 3 ? 28 : 0);
</script>

<svg
  class="archaeology-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Four illuminated archaeological excavation strata peeling open by beat, carnelian bead necklace, carved steatite seal, and balancing Harappan chert cube weights"
>
  <defs>
    <linearGradient id="arc-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F0E3C7" />
    </linearGradient>
    <radialGradient id="arc-carnelian" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#E26D47" />
      <stop offset="100%" stop-color="#9A3015" />
    </radialGradient>
  </defs>

  <rect width="640" height="280" fill="url(#arc-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- 4 Illuminated Archaeological Excavation Strata (Left / Center-Left) -->
  <g class="strata-trench">
    <!-- Trench Frame & Depth Scale -->
    <rect x="28" y="42" width="260" height="178" fill="#EFE4CE" stroke="#9E7823" stroke-width="1.2" />
    <g stroke="#5C5243" stroke-width="0.9" opacity="0.7">
      <line x1="22" y1="64" x2="28" y2="64" />
      <line x1="22" y1="108" x2="28" y2="108" />
      <line x1="22" y1="152" x2="28" y2="152" />
      <line x1="22" y1="196" x2="28" y2="196" />
    </g>

    <!-- Stratum I: Surface / Late Harappan -->
    <g class="stratum" style={`transform: translateX(${strata1X}px); opacity: ${step === 0 ? 1 : 0.85};`}>
      <rect x="34" y="48" width="224" height="36" rx="2" fill="#D8C49E" stroke="#171411" stroke-width="1" />
      <path d="M 48 72 L 62 58 L 76 72 Z" fill="#B84322" opacity="0.8" />
      <text x="90" y="70" font-family="ui-monospace, monospace" font-size="8.5" fill="#171411">I · SURFACE POTTERY &amp; HEARTH</text>
    </g>

    <!-- Stratum II: Mature Harappan Baked Brick -->
    <g class="stratum" style={`transform: translateX(${strata2X}px); opacity: ${step >= 1 ? 1 : 0.45};`}>
      <rect x="34" y="90" width="224" height="38" rx="2" fill="#B84322" stroke="#171411" stroke-width="1" />
      <g stroke="#FAF6ED" stroke-width="0.8" opacity="0.5">
        <line x1="40" y1="102" x2="86" y2="102" />
        <line x1="40" y1="114" x2="86" y2="114" />
        <line x1="63" y1="90" x2="63" y2="128" />
      </g>
      <text x="94" y="113" font-family="ui-monospace, monospace" font-size="8.5" fill="#FAF6ED">II · MATURE BRICK DRAIN (1:2:4)</text>
    </g>

    <!-- Stratum III: Early Harappan Mudbrick -->
    <g class="stratum" style={`transform: translateX(${strata3X}px); opacity: ${step >= 2 ? 1 : 0.4};`}>
      <rect x="34" y="134" width="224" height="38" rx="2" fill="#9E7823" stroke="#171411" stroke-width="1" />
      <circle cx="56" cy="153" r="8" fill="#FAF6ED" opacity="0.7" />
      <text x="90" y="157" font-family="ui-monospace, monospace" font-size="8.5" fill="#FAF6ED">III · EARLY MUDBRICK &amp; COPPER</text>
    </g>

    <!-- Stratum IV: Alluvial Bedrock & Chert Cores -->
    <g class="stratum" style={`transform: translateX(${strata4X}px); opacity: ${step >= 3 ? 1 : 0.35};`}>
      <rect x="34" y="178" width="224" height="36" rx="2" fill="#162D50" stroke="#171411" stroke-width="1" />
      <text x="90" y="200" font-family="ui-monospace, monospace" font-size="8.5" fill="#FAF6ED">IV · ALLUVIAL SILT &amp; CHERT</text>
    </g>
  </g>

  <!-- Carnelian Bead Necklace (Top-Right) -->
  <g class="carnelian-necklace">
    <path d="M 334 52 Q 412 106 490 52" fill="none" stroke="#9E7823" stroke-width="1.4" />
    <g class="bead-gleam">
      <circle cx="348" cy="61" r="5" fill="url(#arc-carnelian)" stroke="#171411" stroke-width="0.8" />
      <ellipse cx="366" cy="70" rx="8" ry="5" transform="rotate(24 366 70)" fill="url(#arc-carnelian)" stroke="#171411" stroke-width="0.8" />
      <circle cx="386" cy="78" r="5.5" fill="#9E7823" stroke="#171411" stroke-width="0.8" />
      <ellipse cx="412" cy="82" rx="12" ry="6.5" fill="url(#arc-carnelian)" stroke="#171411" stroke-width="0.9" />
      <circle cx="438" cy="78" r="5.5" fill="#9E7823" stroke="#171411" stroke-width="0.8" />
      <ellipse cx="458" cy="70" rx="8" ry="5" transform="rotate(-24 458 70)" fill="url(#arc-carnelian)" stroke="#171411" stroke-width="0.8" />
      <circle cx="476" cy="61" r="5" fill="url(#arc-carnelian)" stroke="#171411" stroke-width="0.8" />
    </g>
  </g>

  <!-- Steatite Seal Medallion (Far Top-Right) -->
  <g class="steatite-seal">
    <rect x="524" y="42" width="84" height="84" rx="8" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.6" />
    <rect x="531" y="49" width="70" height="70" rx="4" fill="none" stroke="#162D50" stroke-width="0.9" />
    <!-- Script symbols -->
    <g stroke="#162D50" stroke-width="1.4" stroke-linecap="round">
      <line x1="542" y1="58" x2="542" y2="66" />
      <path d="M 552 58 L 557 66 M 557 58 L 552 66" />
      <circle cx="569" cy="62" r="3.5" fill="none" />
      <path d="M 580 58 L 584 66 L 588 58" fill="none" />
    </g>
    <!-- Carved Unicorn Seal Motifs -->
    <path
      d="M 544 106 L 544 92 Q 548 82 560 82 L 574 82 L 582 72 Q 581 84 576 90 L 576 106 L 571 106 L 571 97 L 549 97 L 549 106 Z"
      fill="#162D50"
    />
    <path d="M 584 106 L 584 94 M 579 94 L 589 94" stroke="#B84322" stroke-width="1.4" />
  </g>

  <!-- Harappan Chert Cube Weights Balancing (Bottom-Right) -->
  <g class="chert-balance">
    <!-- Fulcrum Pillar -->
    <polygon points="456,220 468,144 480,220" fill="#5C5243" stroke="#171411" stroke-width="1" />
    <rect x="424" y="216" width="88" height="7" rx="2" fill="#9E7823" />
    <!-- Oscillating Brass Balance Beam & Pans -->
    <g class="balance-beam">
      <line x1="382" y1="150" x2="554" y2="150" stroke="#9E7823" stroke-width="3" stroke-linecap="round" />
      <circle cx="468" cy="150" r="4" fill="#B84322" />
      <!-- Left Pan + Large Chert Cube (Ratio 4) -->
      <line x1="386" y1="150" x2="372" y2="186" stroke="#5C5243" stroke-width="1" />
      <line x1="386" y1="150" x2="400" y2="186" stroke="#5C5243" stroke-width="1" />
      <path d="M 366 186 Q 386 196 406 186 Z" fill="#9E7823" stroke="#171411" stroke-width="0.9" />
      <rect x="376" y="168" width="18" height="18" fill="#D9C398" stroke="#171411" stroke-width="1.1" />
      <!-- Right Pan + Binary Small Chert Cubes (1 + 2) -->
      <line x1="550" y1="150" x2="536" y2="186" stroke="#5C5243" stroke-width="1" />
      <line x1="550" y1="150" x2="564" y2="186" stroke="#5C5243" stroke-width="1" />
      <path d="M 530 186 Q 550 196 570 186 Z" fill="#9E7823" stroke="#171411" stroke-width="0.9" />
      <rect x="537" y="176" width="10" height="10" fill="#C89E68" stroke="#171411" stroke-width="1" />
      <rect x="551" y="172" width="14" height="14" fill="#D9C398" stroke="#171411" stroke-width="1" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="158" y="242" text-anchor="middle">EXCAVATION STRATA</text>
    <text x="468" y="242" text-anchor="middle">BINARY CHERT WEIGHTS · CARNELIAN · SEAL</text>
  </g>
</svg>

<style>
  .archaeology-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .stratum {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .bead-gleam {
    animation: arc-gleam 6s ease-in-out infinite;
  }

  .balance-beam {
    transform-origin: 468px 150px;
    animation: arc-balance 8s ease-in-out infinite;
  }

  @keyframes arc-gleam {
    0%, 100% { opacity: 0.88; }
    50% { opacity: 1; }
  }

  @keyframes arc-balance {
    0%, 100% { transform: rotate(-3.2deg); }
    50% { transform: rotate(3.2deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .bead-gleam, .balance-beam {
      animation: none !important;
    }
    .stratum {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .bead-gleam,
  :global([data-reduced-motion="true"]) .balance-beam {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .stratum {
    transition-duration: 0.01ms !important;
  }
</style>
