<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const coinShift = $derived(Math.min(step, 3) * 6);
  const archReveal = $derived(step >= 1 ? 1 : 0.55);
  const shipSailX = $derived(Math.min(step, 3) * 14);

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'new-beginnings-cities-and-states':
      case 'kings-farmers-and-towns':
        return ['MAHAJANAPADA RAMPARTS', 'PUNCH-MARKED COINS', 'EDICTS & AGRARIAN TRADE'];
      case 'the-gupta-era':
        return ['MEHRAULI IRON PILLAR', 'GUPTA GOLD DINARA', 'NALANDA MONASTIC ARCH'];
      case 'age-of-reorganisation':
      case 'empires-and-kingdoms-6th-10th':
      case 'state-and-society-up-to-1000ce':
        return ['REGIONAL CAPITALS', 'TEMPLE & GUILD CHARTERS', 'INDIAN OCEAN VOYAGES'];
      default:
        return ['URBAN RAMPARTS', 'CLASSICAL SCHOLARSHIP', 'MARITIME GUILDS'];
    }
  });
</script>

<svg
  class="classical-polity-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Classical Indian fort rampart and iron pillar, punch-marked silver and Gupta gold coins, vaulted Nalanda arches, and Bay of Bengal trade ship"
>
  <defs>
    <linearGradient id="cps-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#F1E4CA" />
    </linearGradient>
    <linearGradient id="cps-sea" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1E416D" />
      <stop offset="100%" stop-color="#162D50" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#cps-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Rampart Gateway & Rustless Iron Pillar (Left) -->
  <g class="classical-citadel">
    <rect x="28" y="126" width="160" height="94" fill="#D9C398" stroke="#5C5243" stroke-width="1.2" />
    <path d="M 86 220 L 86 156 Q 108 134 130 156 L 130 220 Z" fill="#162D50" />
    <!-- Battlements -->
    <g fill="#B84322" stroke="#171411" stroke-width="0.9">
      <rect x="28" y="114" width="22" height="12" />
      <rect x="64" y="114" width="22" height="12" />
      <rect x="130" y="114" width="22" height="12" />
      <rect x="166" y="114" width="22" height="12" />
    </g>
    <!-- Iron Pillar Shaft -->
    <rect x="152" y="56" width="10" height="72" fill="#433B30" stroke="#171411" stroke-width="1" />
    <circle cx="157" cy="52" r="6" fill="#9E7823" stroke="#171411" stroke-width="1" />
  </g>

  <!-- Punch-Marked & Gupta Coinage + Nalanda Vaulted Courtyard (Center) -->
  <g class="nalanda-court" style={`opacity: ${archReveal};`}>
    <!-- Nalanda brick facade -->
    <rect x="218" y="112" width="184" height="108" fill="#B84322" stroke="#171411" stroke-width="1.2" />
    <g fill="#FAF6ED" stroke="#171411" stroke-width="0.9">
      <path d="M 236 220 L 236 162 Q 254 144 272 162 L 272 220 Z" />
      <path d="M 292 220 L 292 162 Q 310 144 328 162 L 328 220 Z" />
      <path d="M 348 220 L 348 162 Q 366 144 384 162 L 384 220 Z" />
    </g>
    <rect x="212" y="102" width="196" height="12" fill="#9E7823" stroke="#171411" stroke-width="1" />

    <!-- Elevated Coin Medallions -->
    <g class="coin-pair" style={`transform: translateY(${-coinShift}px);`}>
      <rect x="242" y="54" width="38" height="34" rx="4" fill="#E8E4DC" stroke="#162D50" stroke-width="1.4" />
      <circle cx="261" cy="71" r="7" fill="none" stroke="#B84322" stroke-width="1.3" />
      <circle cx="342" cy="71" r="19" fill="#E6BE5A" stroke="#7B5B17" stroke-width="1.5" />
      <circle cx="342" cy="71" r="13" fill="none" stroke="#162D50" stroke-width="1" stroke-dasharray="3 2" />
      <path d="M 336 78 L 342 62 L 348 78 Z" fill="#162D50" />
    </g>
  </g>

  <!-- Kaveri / Bay of Bengal Trade Port & Ship (Right) -->
  <g class="maritime-port">
    <rect x="424" y="164" width="198" height="56" fill="url(#cps-sea)" />
    <rect x="424" y="148" width="66" height="18" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <path
      class="sea-ripple"
      d="M 428 186 Q 470 180 512 186 T 596 186 T 620 186"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.2"
      stroke-dasharray="10 9"
      opacity="0.7"
    />
    <g class="port-ship" style={`transform: translateX(${shipSailX}px);`}>
      <g class="ship-bob">
        <path d="M 484 182 L 548 182 L 538 194 L 494 194 Z" fill="#9E7823" stroke="#FAF6ED" stroke-width="0.9" />
        <line x1="516" y1="182" x2="516" y2="128" stroke="#FAF6ED" stroke-width="1.6" />
        <path d="M 516 130 L 544 166 L 516 172 Z" fill="#FAF6ED" />
        <path d="M 514 138 L 494 166 L 514 170 Z" fill="#B84322" />
      </g>
    </g>
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="108" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="310" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="524" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .classical-polity-scene { display: block; width: 100%; height: 100%; }
  .nalanda-court { transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)); }
  .coin-pair, .port-ship {
    transition: transform 540ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .sea-ripple { animation: cps-wave 9s linear infinite; }
  .ship-bob {
    transform-origin: 516px 184px;
    animation: cps-bob 6s ease-in-out infinite;
  }

  @keyframes cps-wave {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -38; }
  }
  @keyframes cps-bob {
    0%, 100% { transform: translateY(0px) rotate(-1deg); }
    50% { transform: translateY(-2.5px) rotate(1.2deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .sea-ripple, .ship-bob { animation: none !important; }
    .nalanda-court, .coin-pair, .port-ship { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .sea-ripple,
  :global([data-reduced-motion="true"]) .ship-bob { animation: none !important; }
  :global([data-reduced-motion="true"]) .nalanda-court,
  :global([data-reduced-motion="true"]) .coin-pair,
  :global([data-reduced-motion="true"]) .port-ship { transition-duration: 0.01ms !important; }
</style>
