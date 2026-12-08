<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const caveStrokeOffset = $derived(Math.max(0, 1 - Math.min(step + 1, 4) * 0.25));
  const riverFlowShift = $derived(Math.min(step, 3) * 10);
  const stupaGlow = $derived(step >= 1 ? 1 : 0.68);
  const folioLift = $derived(step >= 2 ? -5 : 0);

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'timeline-and-sources-of-history':
      case 'early-humans-and-civilisation':
        return ['BHIMBETKA ROCK ART', 'EARLY HEARTH & TOOLS', 'ARCHIVAL INSCRIPTIONS'];
      case 'india-that-is-bharat':
      case 'how-the-land-becomes-sacred':
        return ['SAPTA-SINDHU RIVERS', 'SACRED GEOGRAPHY', 'PILGRIMAGE NETWORKS'];
      case 'indias-cultural-roots':
      case 'unity-in-diversity':
      case 'kinship-caste-and-class':
        return ['VEDIC & UPANISHADIC', 'TEXTILE & FOLK ROOTS', 'MANY IN THE ONE'];
      case 'thinkers-beliefs-and-buildings':
        return ['UPANISHADIC DEBATE', 'SANCHI STUPA TORANA', 'DHAMMA & JAINA PATHS'];
      default:
        return ['ROCK ART & HEARTH', 'SACRED LANDSCAPE', 'HERITAGE & THOUGHT'];
    }
  });
</script>

<svg
  class="prehistory-sacred-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Ochre rock-shelter art drawing by beat, palm-leaf and philosophical hearth, sacred mountain river valleys, and carved stone torana arch"
>
  <defs>
    <linearGradient id="phs-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE2C7" />
    </linearGradient>
    <linearGradient id="phs-sandstone" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D9C398" />
      <stop offset="100%" stop-color="#B59360" />
    </linearGradient>
    <radialGradient id="phs-hearth" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#B84322" stop-opacity="0.55" />
      <stop offset="65%" stop-color="#9E7823" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#9E7823" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="640" height="280" fill="url(#phs-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Distant Vindhya & Himalayan Contours (Parallax Layer) -->
  <g class="horizon-ridge" style={`transform: translateX(${-riverFlowShift * 0.4}px);`}>
    <path d="M 10 170 Q 110 112 220 156 T 430 132 T 636 164 L 636 226 L 10 226 Z" fill="#EADBC0" opacity="0.72" />
  </g>

  <!-- Bhimbetka Sandstone Shelter & Ochre Cave Art (Left) -->
  <g class="rock-shelter">
    <path d="M 24 222 L 24 88 Q 52 52 178 68 L 198 112 L 178 222 Z" fill="url(#phs-sandstone)" stroke="#5C5243" stroke-width="1.2" />
    <path d="M 46 222 L 46 106 Q 78 78 164 92 L 174 222 Z" fill="#F4E9D2" stroke="#9E7823" stroke-width="1" />

    <!-- Animated stroke-drawn ochre deer & dancers -->
    <g fill="none" stroke="#B84322" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path
        class="ochre-stroke"
        d="M 68 158 L 96 158 L 104 142 M 96 158 L 106 176 M 72 158 L 64 176 M 104 142 L 116 134 M 104 142 L 96 132"
        pathLength="1"
        style={`stroke-dasharray: 1; stroke-dashoffset: ${caveStrokeOffset * 0.5};`}
      />
      <path
        class="ochre-stroke"
        d="M 124 148 Q 134 136 144 148 M 134 136 L 134 166 M 134 166 L 126 182 M 134 166 L 142 182"
        pathLength="1"
        style={`stroke-dasharray: 1; stroke-dashoffset: ${caveStrokeOffset * 0.5};`}
      />
      <circle cx="134" cy="128" r="4" fill="#B84322" />
    </g>

    <!-- Warm Hearth Glow -->
    <circle cx="110" cy="204" r="24" fill="url(#phs-hearth)" class="hearth-pulse" />
    <path d="M 102 216 Q 110 194 118 216 Z" fill="#B84322" />
    <path d="M 106 216 Q 110 203 114 216 Z" fill="#FAF6ED" />
  </g>

  <!-- Sacred River & Palm-Leaf Cultural Folio (Center) -->
  <g class="sacred-folio" style={`transform: translateY(${folioLift}px);`}>
    <path d="M 218 192 Q 320 174 422 192 T 618 188" fill="none" stroke="#162D50" stroke-width="4.5" opacity="0.82" />
    <path
      class="river-ripple"
      d="M 222 192 Q 320 174 422 192 T 614 188"
      fill="none"
      stroke="#FAF6ED"
      stroke-width="1.3"
      stroke-dasharray="9 10"
    />

    <!-- Palm-leaf manuscript strips -->
    <rect x="234" y="92" width="164" height="32" rx="8" fill="#FFFDF8" stroke="#9E7823" stroke-width="1.4" />
    <rect x="242" y="130" width="164" height="32" rx="8" fill="#F3EAD6" stroke="#162D50" stroke-width="1.2" />
    <circle cx="272" cy="108" r="3" fill="#B84322" />
    <circle cx="360" cy="108" r="3" fill="#B84322" />
    <circle cx="280" cy="146" r="3" fill="#162D50" />
    <circle cx="368" cy="146" r="3" fill="#162D50" />
    <g stroke="#433B30" stroke-width="1.1" opacity="0.78">
      <line x1="286" y1="104" x2="348" y2="104" />
      <line x1="286" y1="112" x2="348" y2="112" />
      <line x1="294" y1="142" x2="356" y2="142" />
      <line x1="294" y1="150" x2="356" y2="150" />
    </g>
    <!-- Floating earthen diya -->
    <g class="diya-float">
      <path d="M 304 188 Q 316 196 328 188 Z" fill="#B84322" />
      <path d="M 316 177 Q 320 183 316 188 Q 312 183 316 177 Z" fill="#9E7823" />
    </g>
  </g>

  <!-- Sanchi Stupa Dome & Torana Gateway (Right) -->
  <g class="sanchi-sanctuary" style={`opacity: ${stupaGlow};`}>
    <line x1="436" y1="220" x2="616" y2="220" stroke="#162D50" stroke-width="2" />
    <!-- Hemispherical Anda dome -->
    <path d="M 454 218 A 72 68 0 0 1 598 218 Z" fill="#EADBC0" stroke="#162D50" stroke-width="1.5" />
    <rect x="510" y="138" width="32" height="12" fill="#9E7823" stroke="#171411" stroke-width="1" />
    <line x1="526" y1="118" x2="526" y2="138" stroke="#171411" stroke-width="1.6" />
    <line x1="514" y1="124" x2="538" y2="124" stroke="#9E7823" stroke-width="2" />
    <line x1="517" y1="130" x2="535" y2="130" stroke="#9E7823" stroke-width="1.5" />

    <!-- Carved Stone Torana -->
    <line x1="494" y1="164" x2="494" y2="220" stroke="#B84322" stroke-width="3.2" />
    <line x1="558" y1="164" x2="558" y2="220" stroke="#B84322" stroke-width="3.2" />
    <path d="M 480 166 Q 526 158 572 166" fill="none" stroke="#B84322" stroke-width="3" />
    <path d="M 484 176 Q 526 168 568 176" fill="none" stroke="#9E7823" stroke-width="2.2" />
    <circle cx="526" cy="152" r="9" fill="none" stroke="#162D50" stroke-width="1.5" class="chakra-spin" />
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="112" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="316" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="526" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .prehistory-sacred-scene { display: block; width: 100%; height: 100%; }
  .horizon-ridge, .sacred-folio {
    transition: transform 520ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .ochre-stroke {
    transition: stroke-dashoffset 600ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .sanchi-sanctuary {
    transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }
  .hearth-pulse {
    transform-origin: 110px 204px;
    animation: phs-pulse 4.4s ease-in-out infinite;
  }
  .river-ripple {
    animation: phs-flow 10s linear infinite;
  }
  .diya-float {
    transform-origin: 316px 186px;
    animation: phs-bob 5.5s ease-in-out infinite;
  }
  .chakra-spin {
    transform-origin: 526px 152px;
    animation: phs-spin 18s linear infinite;
  }

  @keyframes phs-pulse {
    0%, 100% { transform: scale(0.92); opacity: 0.72; }
    50% { transform: scale(1.1); opacity: 1; }
  }
  @keyframes phs-flow {
    from { stroke-dashoffset: 0; }
    to { stroke-dashoffset: -38; }
  }
  @keyframes phs-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-3px); }
  }
  @keyframes phs-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .hearth-pulse, .river-ripple, .diya-float, .chakra-spin { animation: none !important; }
    .horizon-ridge, .sacred-folio, .ochre-stroke, .sanchi-sanctuary { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .hearth-pulse,
  :global([data-reduced-motion="true"]) .river-ripple,
  :global([data-reduced-motion="true"]) .diya-float,
  :global([data-reduced-motion="true"]) .chakra-spin { animation: none !important; }
  :global([data-reduced-motion="true"]) .horizon-ridge,
  :global([data-reduced-motion="true"]) .sacred-folio,
  :global([data-reduced-motion="true"]) .ochre-stroke,
  :global([data-reduced-motion="true"]) .sanchi-sanctuary { transition-duration: 0.01ms !important; }
</style>
