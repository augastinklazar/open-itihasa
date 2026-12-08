<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug: _slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const ghurabPatrolX = $derived(Math.min(step, 3) * 16 - 12);
  const beaconActive = $derived(step >= 1);
</script>

<svg
  class="maratha-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Sahyadri mountain fort bastion with flickering hilltop watch-beacon, Konkan Sindhudurg sea fort waves, and patrolling Maratha ghurab vessel"
>
  <defs>
    <linearGradient id="mar-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F1E4CA" />
    </linearGradient>
    <radialGradient id="mar-beacon-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.72" />
      <stop offset="60%" stop-color="#9E7823" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="mar-sea" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E3F6B" />
      <stop offset="100%" stop-color="#162D50" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#mar-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Sahyadri Escarpment & Hilltop Bastion (Left) -->
  <g class="sahyadri-range">
    <!-- Distant Western Ghats ridge -->
    <polygon points="10,222 72,144 134,158 206,120 278,166 320,222" fill="#E3D4B7" stroke="#9E7823" stroke-width="0.9" />
    <!-- Basalt crag & Raigad fort plateau -->
    <polygon points="24,222 66,112 198,112 246,222" fill="#5C5243" stroke="#171411" stroke-width="1.2" />
    <polygon points="48,222 82,126 178,126 212,222" fill="#433B30" />
    <!-- Crenellated stone bastion & Maha-Darwaza -->
    <path
      d="M 66 112 L 66 94 L 80 94 L 80 100 L 94 100 L 94 94 L 108 94 L 108 100 L 122 100 L 122 94 L 136 94 L 136 100 L 150 100 L 150 94 L 164 94 L 164 100 L 178 100 L 178 94 L 198 94 L 198 112 Z"
      fill="#8D7A5E"
      stroke="#171411"
      stroke-width="1"
    />
    <!-- Bhagwa Pennant -->
    <line x1="92" y1="94" x2="92" y2="56" stroke="#171411" stroke-width="1.6" />
    <path class="bhagwa-flag" d="M 92 58 L 126 63 L 114 68 L 126 73 L 92 76 Z" fill="#B84322" />
  </g>

  <!-- Hilltop Watch-Beacon & Signal Rings -->
  <g class="watch-beacon" style={`opacity: ${beaconActive ? 1 : 0.72};`}>
    <circle cx="176" cy="78" r="28" fill="url(#mar-beacon-glow)" class="beacon-halo" />
    <circle cx="176" cy="78" r="20" fill="none" stroke="#B84322" stroke-width="1.1" class="beacon-ring" />
    <!-- Stone brazier -->
    <rect x="170" y="84" width="12" height="10" fill="#171411" />
    <path d="M 168 84 L 184 84 L 181 79 L 171 79 Z" fill="#9E7823" />
    <!-- Flickering flame -->
    <path class="beacon-flame" d="M 176 62 Q 183 72 176 80 Q 169 72 176 62 Z" fill="#B84322" />
    <path d="M 176 68 Q 179 74 176 79 Q 173 74 176 68 Z" fill="#FAF6ED" />
  </g>

  <!-- Konkan Coast & Sindhudurg Sea Fort (Right) -->
  <g class="konkan-sea">
    <!-- Arabian Sea basin -->
    <rect x="292" y="166" width="338" height="56" fill="url(#mar-sea)" />
    <!-- Sindhudurg rocky islet & curved sea wall -->
    <path d="M 488 168 Q 548 158 614 168 L 614 182 L 488 182 Z" fill="#5C5243" />
    <path
      d="M 498 168 L 498 140 L 512 140 L 512 146 L 528 146 L 528 140 L 544 140 L 544 146 L 560 146 L 560 140 L 576 140 L 576 146 L 592 146 L 592 140 L 606 140 L 606 168 Z"
      fill="#8D7A5E"
      stroke="#171411"
      stroke-width="1"
    />
    <rect x="546" y="124" width="22" height="16" fill="#B84322" stroke="#171411" stroke-width="0.9" />
    <line x1="557" y1="124" x2="557" y2="104" stroke="#171411" stroke-width="1.3" />
    <polygon points="557,105 574,110 557,115" fill="#B84322" />

    <!-- Konkan Ocean Wave Lines -->
    <path
      class="konkan-wave-a"
      d="M 298 184 Q 344 178 390 184 T 482 184 T 574 184 T 626 184"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.3"
      stroke-dasharray="12 10"
      opacity="0.72"
    />
    <path
      class="konkan-wave-b"
      d="M 298 202 Q 344 196 390 202 T 482 202 T 574 202 T 626 202"
      fill="none"
      stroke="#9E7823"
      stroke-width="1.1"
      stroke-dasharray="8 14"
      opacity="0.65"
    />

    <!-- Patrolling Maratha Ghurab Warship -->
    <g class="ghurab-patrol" style={`transform: translateX(${ghurabPatrolX}px);`}>
      <g class="ghurab-bob">
        <!-- Hull & prow -->
        <path d="M 352 178 L 418 178 L 430 169 L 408 188 L 360 188 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="1" />
        <!-- Twin masts & lateen sails -->
        <line x1="382" y1="178" x2="382" y2="132" stroke="#FAF6ED" stroke-width="1.6" />
        <line x1="404" y1="178" x2="404" y2="144" stroke="#FAF6ED" stroke-width="1.4" />
        <path d="M 382 134 L 406 162 L 382 168 Z" fill="#FAF6ED" />
        <path d="M 404 146 L 424 166 L 404 170 Z" fill="#B84322" />
        <polygon points="382,130 396,133 382,137" fill="#B84322" />
      </g>
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="134" y="242" text-anchor="middle">SAHYADRI HILL FORTS &amp; BEACON</text>
    <text x="394" y="242" text-anchor="middle">MARATHA GHURAB PATROL</text>
    <text x="554" y="242" text-anchor="middle">SINDHUDURG SEA FORT</text>
  </g>
</svg>

<style>
  .maratha-scene {
    display: block;
    width: 100%;
    height: 100%;
  }

  .bhagwa-flag {
    transform-origin: 92px 67px;
    animation: mar-flag 6s ease-in-out infinite;
  }

  .watch-beacon {
    transition: opacity 450ms ease-out;
  }

  .beacon-halo {
    transform-origin: 176px 78px;
    animation: mar-beacon-pulse 3.6s ease-in-out infinite;
  }

  .beacon-ring {
    transform-origin: 176px 78px;
    animation: mar-ring-expand 4.5s ease-out infinite;
  }

  .beacon-flame {
    transform-origin: 176px 78px;
    animation: mar-flame 2.8s ease-in-out infinite;
  }

  .konkan-wave-a {
    animation: mar-waves 9s linear infinite;
  }

  .konkan-wave-b {
    animation: mar-waves 12s linear infinite reverse;
  }

  .ghurab-patrol {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .ghurab-bob {
    transform-origin: 390px 180px;
    animation: mar-bob 6.5s ease-in-out infinite;
  }

  @keyframes mar-flag {
    0%, 100% { transform: skewY(0deg) scaleX(1); }
    50% { transform: skewY(-4deg) scaleX(0.94); }
  }

  @keyframes mar-beacon-pulse {
    0%, 100% { transform: scale(0.9); opacity: 0.72; }
    50% { transform: scale(1.15); opacity: 1; }
  }

  @keyframes mar-ring-expand {
    0% { transform: scale(0.6); opacity: 0.9; }
    100% { transform: scale(1.7); opacity: 0; }
  }

  @keyframes mar-flame {
    0%, 100% { transform: scaleY(1) rotate(-2deg); }
    50% { transform: scaleY(1.12) rotate(2deg); }
  }

  @keyframes mar-waves {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -44; }
  }

  @keyframes mar-bob {
    0%, 100% { transform: translateY(0px) rotate(-1deg); }
    50% { transform: translateY(-3px) rotate(1.4deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .bhagwa-flag, .beacon-halo, .beacon-ring, .beacon-flame,
    .konkan-wave-a, .konkan-wave-b, .ghurab-bob {
      animation: none !important;
    }
    .watch-beacon, .ghurab-patrol {
      transition-duration: 0.01ms !important;
    }
  }

  :global([data-reduced-motion="true"]) .bhagwa-flag,
  :global([data-reduced-motion="true"]) .beacon-halo,
  :global([data-reduced-motion="true"]) .beacon-ring,
  :global([data-reduced-motion="true"]) .beacon-flame,
  :global([data-reduced-motion="true"]) .konkan-wave-a,
  :global([data-reduced-motion="true"]) .konkan-wave-b,
  :global([data-reduced-motion="true"]) .ghurab-bob {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .watch-beacon,
  :global([data-reduced-motion="true"]) .ghurab-patrol {
    transition-duration: 0.01ms !important;
  }
</style>
