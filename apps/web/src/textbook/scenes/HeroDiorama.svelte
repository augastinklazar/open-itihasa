<script lang="ts">
  interface Props {
    activeGoal?: 'beginner' | 'board' | 'cuet';
  }

  let { activeGoal = 'beginner' }: Props = $props();

  const goalDescription = $derived(
    activeGoal === 'board'
      ? 'Board Exam precision highlighting Sanchi torana architecture and calibrated meridian rings'
      : activeGoal === 'cuet'
        ? 'CUET synthesis highlighting concentric astrolabe timeline rings and Dandi coastal lantern'
        : 'Beginner story track highlighting the Harappan bull seal medallion and monsoon dhow trade arc',
  );
</script>

<svg
  class="hero-diorama"
  viewBox="0 0 520 380"
  role="img"
  aria-label={`Archival brass astrolabe diorama of Indian history: ${goalDescription}`}
>
  <defs>
    <radialGradient id="hd-parchment-glow" cx="50%" cy="48%" r="58%">
      <stop offset="0%" stop-color="#FFFDF8" />
      <stop offset="68%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE5CF" />
    </radialGradient>
    <linearGradient id="hd-ocean-arc" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#162D50" stop-opacity="0.15" />
      <stop offset="50%" stop-color="#162D50" stop-opacity="0.85" />
      <stop offset="100%" stop-color="#265941" stop-opacity="0.3" />
    </linearGradient>
    <radialGradient id="hd-lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.55" />
      <stop offset="55%" stop-color="#9E7823" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="hd-brass-ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9E7823" />
      <stop offset="50%" stop-color="#C8A24B" />
      <stop offset="100%" stop-color="#7B5B17" />
    </linearGradient>
  </defs>

  <!-- Archival backdrop & editorial framing -->
  <rect width="520" height="380" fill="url(#hd-parchment-glow)" />
  <rect x="12" y="12" width="496" height="356" fill="none" stroke="#D6C7A9" stroke-width="1" />
  <g stroke="#D6C7A9" stroke-width="0.6" opacity="0.5">
    <line x1="260" y1="12" x2="260" y2="368" stroke-dasharray="3 5" />
    <line x1="12" y1="190" x2="508" y2="190" stroke-dasharray="3 5" />
    <circle cx="260" cy="190" r="168" fill="none" />
  </g>

  <!-- Concentric Brass Astrolabe Rings -->
  <g class="astrolabe-outer" class:goal-focus={activeGoal === 'cuet'}>
    <circle
      cx="260"
      cy="190"
      r="146"
      fill="none"
      stroke="url(#hd-brass-ring)"
      stroke-width={activeGoal === 'cuet' ? 2.4 : 1.5}
      opacity={activeGoal === 'cuet' ? 0.96 : 0.72}
    />
    <circle
      cx="260"
      cy="190"
      r="138"
      fill="none"
      stroke="#9E7823"
      stroke-width="1.2"
      stroke-dasharray="2 7.6"
      opacity="0.78"
    />
    <!-- Cardinal & Solstice Ticks -->
    <g stroke="#162D50" stroke-width="1.4" opacity="0.65">
      <line x1="260" y1="38" x2="260" y2="50" />
      <line x1="260" y1="330" x2="260" y2="342" />
      <line x1="108" y1="190" x2="120" y2="190" />
      <line x1="400" y1="190" x2="412" y2="190" />
      <line x1="156" y1="86" x2="165" y2="95" />
      <line x1="364" y1="86" x2="355" y2="95" />
      <line x1="156" y1="294" x2="165" y2="285" />
      <line x1="364" y1="294" x2="355" y2="285" />
    </g>
  </g>

  <g class="astrolabe-mid" class:goal-focus={activeGoal === 'board'}>
    <circle
      cx="260"
      cy="190"
      r="110"
      fill="none"
      stroke="#162D50"
      stroke-width={activeGoal === 'board' ? 2.1 : 1.2}
      stroke-dasharray="14 6 3 6"
      opacity={activeGoal === 'board' ? 0.95 : 0.62}
    />
    <circle
      cx="260"
      cy="190"
      r="84"
      fill="none"
      stroke="#9E7823"
      stroke-width="1"
      opacity="0.55"
    />
    <!-- Meridian ecliptic loop -->
    <ellipse
      cx="260"
      cy="190"
      rx="108"
      ry="44"
      transform="rotate(-24 260 190)"
      fill="none"
      stroke="#265941"
      stroke-width="1"
      stroke-dasharray="5 4"
      opacity={activeGoal === 'board' ? 0.82 : 0.42}
    />
  </g>

  <!-- Central Compass Rose -->
  <g class="astrolabe-core">
    <circle cx="260" cy="190" r="26" fill="#FAF6ED" stroke="#9E7823" stroke-width="1.3" />
    <polygon points="260,167 265,185 283,190 265,195 260,213 255,195 237,190 255,185" fill="#162D50" opacity="0.88" />
    <polygon points="260,174 263,187 276,190 263,193 260,206 257,193 244,190 257,187" fill="#FAF6ED" />
    <circle cx="260" cy="190" r="4" fill="#B84322" />
  </g>

  <!-- Monsoon Ocean Arc & Drifting Dhow Silhouette -->
  <g class="monsoon-band" class:goal-focus={activeGoal === 'beginner'}>
    <path
      d="M 76 266 Q 260 326 444 266"
      fill="none"
      stroke="url(#hd-ocean-arc)"
      stroke-width={activeGoal === 'beginner' ? 4 : 2.6}
      stroke-linecap="round"
    />
    <path
      class="monsoon-flow"
      d="M 90 256 Q 260 314 430 256"
      fill="none"
      stroke="#162D50"
      stroke-width="1.3"
      stroke-dasharray="7 7"
      opacity={activeGoal === 'beginner' ? 0.92 : 0.55}
    />
    <g class="dhow-vessel">
      <!-- Lateen sail dhow silhouette -->
      <path d="M 192 276 L 234 276 L 226 286 L 198 286 Z" fill="#162D50" />
      <line x1="212" y1="276" x2="212" y2="245" stroke="#162D50" stroke-width="1.6" />
      <path d="M 212 246 L 234 268 L 212 272 Z" fill="#B84322" opacity="0.9" />
      <path d="M 210 252 L 195 270 L 210 272 Z" fill="#FAF6ED" stroke="#162D50" stroke-width="1" />
    </g>
  </g>

  <!-- Quadrant 1 (Top-Left): Harappan Bull Seal Medallion -->
  <g class="medallion-harappa" class:goal-active={activeGoal === 'beginner'}>
    <circle
      cx="116"
      cy="108"
      r="46"
      fill="none"
      stroke="#B84322"
      stroke-width="1.5"
      stroke-dasharray="4 3"
      opacity={activeGoal === 'beginner' ? 0.95 : 0.25}
    />
    <rect x="82" y="74" width="68" height="68" rx="6" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.8" />
    <rect x="87" y="79" width="58" height="58" rx="3" fill="none" stroke="#B84322" stroke-width="0.9" opacity="0.7" />
    <!-- Indus script strokes along top register -->
    <g stroke="#162D50" stroke-width="1.3" stroke-linecap="round">
      <line x1="95" y1="88" x2="95" y2="95" />
      <path d="M 103 88 L 107 95 M 107 88 L 103 95" />
      <circle cx="116" cy="91" r="3" fill="none" />
      <path d="M 125 88 L 125 95 M 122 91 L 128 91" />
      <path d="M 134 88 L 137 95 L 140 88" fill="none" />
    </g>
    <!-- Humped Zebu / Unicorn Bull silhouette -->
    <path
      d="M 97 124 L 97 115 Q 99 106 108 106 Q 112 100 116 105 Q 124 106 128 110 L 135 103 Q 134 111 130 115 L 130 124 L 126 124 L 126 118 L 104 118 L 104 124 Z"
      fill="#162D50"
    />
    <!-- Ritual stand / manger in front -->
    <path d="M 134 124 L 134 115 M 130 115 L 138 115" stroke="#B84322" stroke-width="1.4" />
  </g>

  <!-- Quadrant 2 (Top-Right): Sanchi Stupa & Torana -->
  <g class="medallion-sanchi" class:goal-active={activeGoal === 'board'}>
    <circle
      cx="404"
      cy="108"
      r="46"
      fill="none"
      stroke="#162D50"
      stroke-width="1.5"
      stroke-dasharray="4 3"
      opacity={activeGoal === 'board' ? 0.95 : 0.25}
    />
    <circle cx="404" cy="108" r="38" fill="#FAF6ED" stroke="#9E7823" stroke-width="1.4" />
    <!-- Stupa Dome & Harmika -->
    <path d="M 374 127 A 30 28 0 0 1 434 127 Z" fill="#F3EAD6" stroke="#162D50" stroke-width="1.5" />
    <rect x="396" y="94" width="16" height="6" fill="#9E7823" stroke="#162D50" stroke-width="1" />
    <line x1="404" y1="84" x2="404" y2="94" stroke="#162D50" stroke-width="1.4" />
    <line x1="398" y1="87" x2="410" y2="87" stroke="#9E7823" stroke-width="1.5" />
    <line x1="400" y1="90" x2="408" y2="90" stroke="#9E7823" stroke-width="1.2" />
    <!-- Foreground Torana Gateway -->
    <line x1="392" y1="112" x2="392" y2="132" stroke="#B84322" stroke-width="2.2" />
    <line x1="416" y1="112" x2="416" y2="132" stroke="#B84322" stroke-width="2.2" />
    <path d="M 384 114 Q 404 110 424 114" fill="none" stroke="#B84322" stroke-width="2" />
    <path d="M 386 119 Q 404 115 422 119" fill="none" stroke="#9E7823" stroke-width="1.6" />
    <line x1="370" y1="132" x2="438" y2="132" stroke="#162D50" stroke-width="1.6" />
  </g>

  <!-- Quadrant 3 (Bottom-Center/Right): Dandi Coastal Lantern -->
  <g class="medallion-dandi" class:goal-active={activeGoal === 'cuet'}>
    <circle cx="388" cy="282" r="40" fill="url(#hd-lantern-glow)" class="lantern-pulse" />
    <circle
      cx="388"
      cy="282"
      r="36"
      fill="none"
      stroke="#9E7823"
      stroke-width="1.5"
      stroke-dasharray="3 3"
      opacity={activeGoal === 'cuet' ? 0.96 : 0.35}
    />
    <!-- Brass Lantern Cage -->
    <circle cx="388" cy="256" r="4" fill="none" stroke="#162D50" stroke-width="1.4" />
    <path d="M 378 265 L 398 265 L 394 260 L 382 260 Z" fill="#9E7823" stroke="#162D50" stroke-width="1" />
    <rect x="377" y="265" width="22" height="28" rx="2" fill="#FAF6ED" fill-opacity="0.88" stroke="#162D50" stroke-width="1.4" />
    <line x1="383" y1="265" x2="383" y2="293" stroke="#9E7823" stroke-width="1" />
    <line x1="393" y1="265" x2="393" y2="293" stroke="#9E7823" stroke-width="1" />
    <!-- Flame -->
    <path d="M 388 271 Q 393 279 388 286 Q 383 279 388 271 Z" fill="#B84322" />
    <path d="M 388 276 Q 390 281 388 285 Q 386 281 388 276 Z" fill="#FAF6ED" />
    <rect x="374" y="293" width="28" height="5" rx="1.5" fill="#162D50" />
    <!-- Salt crystal pyramid beside lantern -->
    <polygon points="410,298 418,286 426,298" fill="#FAF6ED" stroke="#162D50" stroke-width="1.1" />
    <polygon points="421,298 426,290 431,298" fill="#F3EAD6" stroke="#9E7823" stroke-width="1" />
  </g>

  <!-- Archival Meridian Labels -->
  <g font-family="ui-monospace, monospace" font-size="8.5" fill="#5C5243" letter-spacing="1.2">
    <text x="260" y="27" text-anchor="middle">CHRONOLOGY · 2600 BCE — 1950 CE</text>
    <text x="260" y="358" text-anchor="middle">INDUS · SANCHI · DANDI</text>
  </g>
</svg>

<style>
  .hero-diorama {
    display: block;
    width: 100%;
    height: auto;
    max-width: 520px;
    border-radius: 12px;
    border: 1px solid var(--border-manuscript, #D6C7A9);
    box-shadow: var(--shadow-card, 0 8px 24px rgba(22, 45, 80, 0.1));
  }

  .astrolabe-outer {
    transform-origin: 260px 190px;
    animation: hd-spin-cw 22s linear infinite;
    transition: opacity 450ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1)),
      transform 520ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .astrolabe-mid {
    transform-origin: 260px 190px;
    animation: hd-spin-ccw 16s linear infinite;
    transition: opacity 450ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .astrolabe-core {
    transform-origin: 260px 190px;
    transition: transform 420ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }

  .hero-diorama:hover .astrolabe-core {
    transform: scale(1.06);
  }

  .monsoon-flow {
    animation: hd-dash-flow 8s linear infinite;
  }

  .dhow-vessel {
    transform-origin: 212px 276px;
    animation: hd-dhow-drift 7s ease-in-out infinite;
  }

  .lantern-pulse {
    transform-origin: 388px 282px;
    animation: hd-lantern-breath 4.5s ease-in-out infinite;
  }

  .medallion-harappa,
  .medallion-sanchi,
  .medallion-dandi {
    transition: transform 560ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1)),
      opacity 400ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
    opacity: 0.84;
  }

  .medallion-harappa { transform-origin: 116px 108px; }
  .medallion-sanchi { transform-origin: 404px 108px; }
  .medallion-dandi { transform-origin: 388px 282px; }

  .goal-active {
    transform: scale(1.06);
    opacity: 1;
  }

  .goal-focus {
    opacity: 1;
  }

  @keyframes hd-spin-cw {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes hd-spin-ccw {
    from { transform: rotate(360deg); }
    to { transform: rotate(0deg); }
  }

  @keyframes hd-dash-flow {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -56; }
  }

  @keyframes hd-dhow-drift {
    0%, 100% { transform: translate(0px, 0px) rotate(-1.2deg); }
    50% { transform: translate(18px, -3px) rotate(1.5deg); }
  }

  @keyframes hd-lantern-breath {
    0%, 100% { transform: scale(0.95); opacity: 0.72; }
    50% { transform: scale(1.12); opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .astrolabe-outer,
    .astrolabe-mid,
    .monsoon-flow,
    .dhow-vessel,
    .lantern-pulse {
      animation: none !important;
    }
    .medallion-harappa,
    .medallion-sanchi,
    .medallion-dandi,
    .astrolabe-core {
      transition-duration: 0.01ms !important;
    }
    .hero-diorama:hover .astrolabe-core {
      transform: none;
    }
  }

  :global([data-reduced-motion="true"]) .astrolabe-outer,
  :global([data-reduced-motion="true"]) .astrolabe-mid,
  :global([data-reduced-motion="true"]) .monsoon-flow,
  :global([data-reduced-motion="true"]) .dhow-vessel,
  :global([data-reduced-motion="true"]) .lantern-pulse {
    animation: none !important;
  }

  :global([data-reduced-motion="true"]) .medallion-harappa,
  :global([data-reduced-motion="true"]) .medallion-sanchi,
  :global([data-reduced-motion="true"]) .medallion-dandi,
  :global([data-reduced-motion="true"]) .astrolabe-core {
    transition-duration: 0.01ms !important;
  }
  :global([data-reduced-motion="true"]) .hero-diorama:hover .astrolabe-core {
    transform: none;
  }
</style>
