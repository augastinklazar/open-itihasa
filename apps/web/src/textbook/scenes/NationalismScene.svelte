<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  // Route path total length ~260; reveal progressively across beats
  const marchOffset = $derived(Math.max(0, 195 - Math.min(step, 3) * 65));
  const saltSparkleOpacity = $derived(step >= 1 ? 1 : 0.48);
</script>

<svg
  class="nationalism-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Spinning wooden Charkha wheel, dotted Sabarmati-to-Dandi march arc drawing across the Gujarat coast, and sparkling coastal salt pans at dawn"
>
  <defs>
    <linearGradient id="nat-dawn" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="70%" stop-color="#F4E6CC" />
      <stop offset="100%" stop-color="#EDD4AC" />
    </linearGradient>
    <linearGradient id="nat-sea" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E416D" />
      <stop offset="100%" stop-color="#162D50" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#nat-dawn)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Dawn Sun Arc -->
  <circle cx="528" cy="148" r="36" fill="#B84322" opacity="0.16" />
  <circle cx="528" cy="148" r="22" fill="#9E7823" opacity="0.22" />

  <!-- Spinning Wooden Charkha Wheel (Left) -->
  <g class="charkha-unit">
    <!-- Base timber frame -->
    <rect x="42" y="196" width="166" height="14" rx="2" fill="#7B5B17" stroke="#171411" stroke-width="1.1" />
    <rect x="64" y="128" width="12" height="68" fill="#6E4E12" stroke="#171411" stroke-width="1" />
    <rect x="182" y="162" width="10" height="34" fill="#6E4E12" stroke="#171411" stroke-width="1" />
    <!-- Spindle & drive pulley -->
    <line x1="156" y1="176" x2="206" y2="176" stroke="#162D50" stroke-width="2" />
    <circle cx="187" cy="176" r="7" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <!-- Khadi cotton spool -->
    <rect x="195" y="170" width="12" height="12" rx="2" fill="#FAF6ED" stroke="#162D50" stroke-width="1" />
    <!-- Drive cord loop -->
    <line x1="70" y1="86" x2="187" y2="169" stroke="#5C5243" stroke-width="1.1" stroke-dasharray="3 2" />
    <line x1="70" y1="174" x2="187" y2="183" stroke="#5C5243" stroke-width="1.1" stroke-dasharray="3 2" />

    <!-- Rotating 12-spoke wooden drive wheel -->
    <g class="charkha-wheel">
      <circle cx="78" cy="130" r="44" fill="none" stroke="#7B5B17" stroke-width="5" />
      <circle cx="78" cy="130" r="40" fill="none" stroke="#FAF6ED" stroke-width="1.2" />
      <circle cx="78" cy="130" r="7" fill="#B84322" stroke="#171411" stroke-width="1" />
      <g stroke="#7B5B17" stroke-width="1.8">
        <line x1="78" y1="88" x2="78" y2="172" />
        <line x1="36" y1="130" x2="120" y2="130" />
        <line x1="48" y1="100" x2="108" y2="160" />
        <line x1="108" y1="100" x2="48" y2="160" />
        <line x1="57" y1="93" x2="99" y2="167" />
        <line x1="99" y1="93" x2="57" y2="167" />
      </g>
    </g>
  </g>

  <!-- Sabarmati-to-Dandi Coastal March Arc (Center-Top) -->
  <g class="dandi-corridor">
    <!-- Gujarat coastline contour -->
    <path
      d="M 244 48 L 352 48 L 372 132 L 328 148 L 304 114 L 244 128 Z"
      fill="#EADDC1"
      stroke="#9E7823"
      stroke-width="1.2"
    />
    <!-- Dotted Sabarmati -> Dandi route drawing progressively -->
    <path
      d="M 278 66 Q 320 96 344 134"
      fill="none"
      stroke="#D6C7A9"
      stroke-width="2"
      stroke-dasharray="4 5"
    />
    <path
      class="march-arc"
      d="M 278 66 Q 320 96 344 134"
      fill="none"
      stroke="#B84322"
      stroke-width="2.6"
      stroke-dasharray="195"
      stroke-dashoffset={marchOffset}
      stroke-linecap="round"
    />
    <!-- Sabarmati Ashram Node -->
    <circle cx="278" cy="66" r="5" fill="#162D50" />
    <text x="278" y="56" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7.5" fill="#162D50">SABARMATI</text>
    <!-- Dandi Shore Node -->
    <circle cx="344" cy="134" r="5.5" fill="#B84322" />
    <text x="346" y="147" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7.5" fill="#B84322">DANDI</text>
  </g>

  <!-- Coastal Gujarat Salt Pans Sparkling at Dawn (Right) -->
  <g class="salt-pans" style={`opacity: ${saltSparkleOpacity};`}>
    <!-- Arabian Sea horizon strip -->
    <rect x="386" y="148" width="236" height="22" fill="url(#nat-sea)" />
    <!-- Geometric evaporative salt grid -->
    <rect x="386" y="170" width="236" height="50" fill="#E6D7B9" stroke="#9E7823" stroke-width="1" />
    <g fill="#FAF6ED" stroke="#9E7823" stroke-width="1">
      <rect x="398" y="176" width="46" height="16" />
      <rect x="452" y="176" width="46" height="16" />
      <rect x="506" y="176" width="46" height="16" />
      <rect x="560" y="176" width="48" height="16" />
      <rect x="398" y="198" width="46" height="16" />
      <rect x="452" y="198" width="46" height="16" />
      <rect x="506" y="198" width="46" height="16" />
      <rect x="560" y="198" width="48" height="16" />
    </g>
    <!-- Sparkling salt mounds & crystal stars -->
    <g fill="#FFFDF8" stroke="#162D50" stroke-width="0.9">
      <polygon points="416,192 424,180 432,192" />
      <polygon points="470,214 478,202 486,214" />
      <polygon points="524,192 532,180 540,192" />
      <polygon points="578,214 586,202 594,214" />
    </g>
    <g class="salt-twinkle" fill="#B84322">
      <polygon points="424,172 426,177 431,179 426,181 424,186 422,181 417,179 422,177" />
      <polygon points="532,172 534,177 539,179 534,181 532,186 530,181 525,179 530,177" />
      <polygon points="586,194 588,199 593,201 588,203 586,208 584,203 579,201 584,199" />
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="124" y="242" text-anchor="middle">SWADESHI CHARKHA</text>
    <text x="310" y="242" text-anchor="middle">240-MILE SALT MARCH</text>
    <text x="504" y="242" text-anchor="middle">COASTAL SALT PANS AT DAWN</text>
  </g>
</svg>

<style>
  .nationalism-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .charkha-wheel {
    transform-origin: 78px 130px;
    animation: nat-spin 10s linear infinite;
  }

  .march-arc {
    transition: stroke-dashoffset 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .salt-pans {
    transition: opacity 450ms ease-out;
  }

  .salt-twinkle {
    animation: nat-sparkle 4.2s ease-in-out infinite;
  }

  @keyframes nat-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes nat-sparkle {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .charkha-wheel, .salt-twinkle {
      animation: none !important;
    }
    .march-arc, .salt-pans {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .charkha-wheel,
  :global([data-reduced-motion="true"]) .salt-twinkle {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .march-arc,
  :global([data-reduced-motion="true"]) .salt-pans {
    transition-duration: 0.01ms !important;
  }
</style>
