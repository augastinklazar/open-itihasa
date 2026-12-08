<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const lantern2On = $derived(step >= 1);
  const lantern3On = $derived(step >= 2);
  const scrollScaleY = $derived(step >= 2 ? 1 : 0.72);
  const scrollOpacity = $derived(step >= 1 ? 1 : 0.55);
</script>

<svg
  class="gandhi-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Glowing telegraph dispatch pulses across Indian cities, Salt March coastal lanterns lighting up, spinning charkha emblem, and framed constitutional manuscript unfurling"
>
  <defs>
    <linearGradient id="gan-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F2E7D0" />
    </linearGradient>
    <radialGradient id="gan-lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.6" />
      <stop offset="60%" stop-color="#9E7823" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="640" height="280" fill="url(#gan-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Glowing Telegraph Dispatch Network Across Indian Cities (Top-Left/Center) -->
  <g class="telegraph-network">
    <!-- Subtle India Outline Framing -->
    <path
      d="M 102 36 L 138 28 L 172 52 L 222 68 L 246 62 L 228 96 L 194 114 L 166 142 L 146 164 L 122 132 L 96 106 L 78 88 Z"
      fill="#EADDC1"
      stroke="#9E7823"
      stroke-width="1"
    />

    <!-- Dispatch Telegraph Lines -->
    <path
      class="telegraph-wire"
      d="M 102 92 Q 140 60 156 58 T 218 82"
      fill="none"
      stroke="#162D50"
      stroke-width="1.6"
      stroke-dasharray="6 6"
    />
    <path
      class="telegraph-wire"
      d="M 102 92 Q 134 116 148 144"
      fill="none"
      stroke="#B84322"
      stroke-width="1.4"
      stroke-dasharray="5 6"
    />
    <path
      class="telegraph-wire"
      d="M 156 58 Q 186 78 198 106"
      fill="none"
      stroke="#265941"
      stroke-width="1.3"
      stroke-dasharray="5 6"
    />

    <!-- City Dispatch Nodes & Pulses -->
    <g>
      <circle cx="102" cy="92" r="9" fill="none" stroke="#B84322" stroke-width="1.2" class="dispatch-pulse" />
      <circle cx="102" cy="92" r="4" fill="#B84322" />
      <text x="64" y="95" font-family="ui-monospace, monospace" font-size="7" fill="#162D50">SABARMATI</text>

      <circle cx="156" cy="58" r="8" fill="none" stroke="#162D50" stroke-width="1.2" class="dispatch-pulse" />
      <circle cx="156" cy="58" r="3.5" fill="#162D50" />
      <text x="156" y="47" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7" fill="#162D50">LAHORE</text>

      <circle cx="218" cy="82" r="8" fill="none" stroke="#265941" stroke-width="1.2" class="dispatch-pulse" />
      <circle cx="218" cy="82" r="3.5" fill="#265941" />
      <text x="234" y="85" font-family="ui-monospace, monospace" font-size="7" fill="#265941">CHAMPARAN</text>

      <circle cx="148" cy="144" r="7" fill="none" stroke="#9E7823" stroke-width="1.1" class="dispatch-pulse" />
      <circle cx="148" cy="144" r="3.5" fill="#9E7823" />
    </g>
  </g>

  <!-- Salt March Coastal Lanterns Lighting Up in Sequence (Bottom-Left) -->
  <g class="coastal-lanterns">
    <line x1="46" y1="216" x2="278" y2="216" stroke="#162D50" stroke-width="2" />

    <!-- Lantern 1 (Always lit) -->
    <g transform="translate(86, 190)">
      <circle cx="0" cy="4" r="24" fill="url(#gan-lantern-glow)" class="lantern-halo" />
      <rect x="-8" y="-8" width="16" height="22" rx="2" fill="#FFFDF8" stroke="#162D50" stroke-width="1.3" />
      <path d="M 0 -4 Q 4 3 0 9 Q -4 3 0 -4 Z" fill="#B84322" />
      <rect x="-10" y="14" width="20" height="4" fill="#9E7823" />
    </g>

    <!-- Lantern 2 (Lights up on beat >= 1) -->
    <g transform="translate(158, 190)" style={`opacity: ${lantern2On ? 1 : 0.36};`}>
      {#if lantern2On}
        <circle cx="0" cy="4" r="24" fill="url(#gan-lantern-glow)" class="lantern-halo" />
      {/if}
      <rect x="-8" y="-8" width="16" height="22" rx="2" fill="#FFFDF8" stroke="#162D50" stroke-width="1.3" />
      <path d="M 0 -4 Q 4 3 0 9 Q -4 3 0 -4 Z" fill={lantern2On ? '#B84322' : '#D6C7A9'} />
      <rect x="-10" y="14" width="20" height="4" fill="#9E7823" />
    </g>

    <!-- Lantern 3 (Lights up on beat >= 2) -->
    <g transform="translate(230, 190)" style={`opacity: ${lantern3On ? 1 : 0.36};`}>
      {#if lantern3On}
        <circle cx="0" cy="4" r="24" fill="url(#gan-lantern-glow)" class="lantern-halo" />
      {/if}
      <rect x="-8" y="-8" width="16" height="22" rx="2" fill="#FFFDF8" stroke="#162D50" stroke-width="1.3" />
      <path d="M 0 -4 Q 4 3 0 9 Q -4 3 0 -4 Z" fill={lantern3On ? '#B84322' : '#D6C7A9'} />
      <rect x="-10" y="14" width="20" height="4" fill="#9E7823" />
    </g>
  </g>

  <!-- Spinning Wheel & Framed Constitutional Manuscript Unfurling (Right) -->
  <g class="freedom-scroll-panel">
    <!-- Spinning Charkha Emblem -->
    <g class="mini-charkha">
      <circle cx="348" cy="134" r="34" fill="none" stroke="#162D50" stroke-width="3.2" />
      <circle cx="348" cy="134" r="28" fill="none" stroke="#9E7823" stroke-width="1" />
      <circle cx="348" cy="134" r="5" fill="#B84322" />
      <g stroke="#162D50" stroke-width="1.4">
        <line x1="348" y1="100" x2="348" y2="168" />
        <line x1="314" y1="134" x2="382" y2="134" />
        <line x1="324" y1="110" x2="372" y2="158" />
        <line x1="372" y1="110" x2="324" y2="158" />
      </g>
    </g>

    <!-- Framed Constitutional Manuscript Unfurling -->
    <g class="manuscript-scroll" style={`transform: scaleY(${scrollScaleY}); opacity: ${scrollOpacity};`}>
      <!-- Top brass scroll rod -->
      <rect x="424" y="42" width="176" height="10" rx="5" fill="#9E7823" stroke="#171411" stroke-width="1" />
      <!-- Parchment folio -->
      <rect x="434" y="52" width="156" height="154" fill="#FFFDF8" stroke="#9E7823" stroke-width="1.4" />
      <rect x="442" y="60" width="140" height="138" fill="none" stroke="#B84322" stroke-width="0.9" />
      <!-- Preamble header & ink lines -->
      <rect x="466" y="72" width="92" height="8" fill="#162D50" />
      <g stroke="#433B30" stroke-width="1.2" opacity="0.78">
        <line x1="456" y1="94" x2="568" y2="94" />
        <line x1="456" y1="106" x2="568" y2="106" />
        <line x1="456" y1="118" x2="560" y2="118" />
        <line x1="456" y1="130" x2="568" y2="130" />
        <line x1="456" y1="142" x2="548" y2="142" />
        <line x1="456" y1="154" x2="562" y2="154" />
      </g>
      <!-- Brass Sovereign Seal -->
      <circle cx="512" cy="178" r="11" fill="#265941" stroke="#9E7823" stroke-width="1.3" />
      <circle cx="512" cy="178" r="5" fill="#FAF6ED" />
      <!-- Bottom brass scroll rod -->
      <rect x="424" y="206" width="176" height="10" rx="5" fill="#9E7823" stroke="#171411" stroke-width="1" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="156" y="242" text-anchor="middle">TELEGRAPH &amp; COASTAL LANTERNS</text>
    <text x="348" y="242" text-anchor="middle">SWARAJ WHEEL</text>
    <text x="512" y="242" text-anchor="middle">CONSTITUTIONAL FOLIO</text>
  </g>
</svg>

<style>
  .gandhi-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .telegraph-wire {
    animation: gan-wire 8s linear infinite;
  }

  .dispatch-pulse {
    animation: gan-pulse 3.6s ease-out infinite;
  }

  .lantern-halo {
    animation: gan-glow 4s ease-in-out infinite;
  }

  .mini-charkha {
    transform-origin: 348px 134px;
    animation: gan-spin 11s linear infinite;
  }

  .manuscript-scroll {
    transform-origin: 512px 47px;
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  @keyframes gan-wire {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -48; }
  }

  @keyframes gan-pulse {
    0% { opacity: 0.95; }
    100% { opacity: 0.12; }
  }

  @keyframes gan-glow {
    0%, 100% { opacity: 0.7; }
    50% { opacity: 1; }
  }

  @keyframes gan-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .telegraph-wire, .dispatch-pulse, .lantern-halo, .mini-charkha {
      animation: none !important;
    }
    .manuscript-scroll {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .telegraph-wire,
  :global([data-reduced-motion="true"]) .dispatch-pulse,
  :global([data-reduced-motion="true"]) .lantern-halo,
  :global([data-reduced-motion="true"]) .mini-charkha {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .manuscript-scroll {
    transition-duration: 0.01ms !important;
  }
</style>
