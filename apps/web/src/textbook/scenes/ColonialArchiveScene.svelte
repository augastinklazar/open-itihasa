<script lang="ts">
  interface Props {
    beatIndex?: number;
    slug?: string;
  }

  let { beatIndex = 0, slug = '' }: Props = $props();

  const step = $derived(Math.max(0, Math.floor(beatIndex)));
  const constitutionScale = $derived(step >= 2 ? 1 : 0.92);
  const sealOpacity = $derived(step >= 1 ? 1 : 0.58);
  const threadShift = $derived(Math.min(step, 3) * 8);

  const captionSet = $derived.by(() => {
    switch (slug) {
      case 'colonial-era-in-india':
      case 'colonialism-and-the-countryside':
        return ['ARTISAN HANDLOOM', 'REVENUE ARCHIVE LEDGER', 'PEASANT & TOWN RECORDS'];
      case 'rebels-and-the-raj':
        return ['AWADH CIVIC ARCHWAY', '1857 PROCLAMATION SEAL', 'PRIMARY ARCHIVAL RECORD'];
      case 'indias-long-road-to-independence':
        return ['CIVIC SOLIDARITY', 'ARCHIVE OF TESTIMONIES', 'SOVEREIGN DAWN'];
      case 'framing-of-the-constitution':
        return ['ASSEMBLY DEBATES', 'CALLIGRAPHY FOLIO', 'REPUBLICAN EMBLEM'];
      default:
        return ['CRAFT & ECONOMY', 'ARCHIVAL LEDGER', 'CONSTITUTIONAL FOLIO'];
    }
  });
</script>

<svg
  class="colonial-archive-scene"
  viewBox="0 0 640 280"
  role="img"
  aria-label="Dignified archival vignette: weaver loom shuttle, revenue and civic proclamation ledger with wax seal, and illuminated Constitutional calligraphy folio"
>
  <defs>
    <linearGradient id="cas-sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FAF6ED" />
      <stop offset="100%" stop-color="#EFE4CE" />
    </linearGradient>
  </defs>

  <rect width="640" height="280" fill="url(#cas-sky)" />
  <rect x="10" y="10" width="620" height="260" fill="none" stroke="#D6C7A9" stroke-width="1" />

  <!-- Handloom Warp & Civic Archway (Left) -->
  <g class="loom-arch">
    <rect x="34" y="76" width="156" height="142" rx="4" fill="#F3EAD6" stroke="#9E7823" stroke-width="1.4" />
    <!-- Vertical warp threads -->
    <g stroke="#162D50" stroke-width="1" opacity="0.62">
      <line x1="56" y1="88" x2="56" y2="206" />
      <line x1="74" y1="88" x2="74" y2="206" />
      <line x1="92" y1="88" x2="92" y2="206" />
      <line x1="110" y1="88" x2="110" y2="206" />
      <line x1="128" y1="88" x2="128" y2="206" />
      <line x1="146" y1="88" x2="146" y2="206" />
      <line x1="164" y1="88" x2="164" y2="206" />
    </g>
    <!-- Woven terracotta weft band -->
    <rect x="46" y="148" width="132" height="32" fill="#B84322" opacity="0.22" />
    <!-- Moving shuttle -->
    <g class="loom-shuttle" style={`transform: translateX(${threadShift}px);`}>
      <path d="M 64 140 Q 98 130 132 140 Q 98 150 64 140 Z" fill="#9E7823" stroke="#171411" stroke-width="1" />
      <circle cx="98" cy="140" r="3" fill="#FAF6ED" />
    </g>
  </g>

  <!-- Archival Proclamation & Revenue Ledger (Center) -->
  <g class="archival-ledger" style={`opacity: ${sealOpacity};`}>
    <rect x="226" y="66" width="172" height="152" rx="4" fill="#FFFDF8" stroke="#5C5243" stroke-width="1.5" />
    <line x1="258" y1="66" x2="258" y2="218" stroke="#B84322" stroke-width="1.1" opacity="0.7" />
    <g stroke="#433B30" stroke-width="1.2" opacity="0.72">
      <line x1="270" y1="92" x2="380" y2="92" />
      <line x1="270" y1="110" x2="372" y2="110" />
      <line x1="270" y1="128" x2="380" y2="128" />
      <line x1="270" y1="146" x2="360" y2="146" />
      <line x1="270" y1="164" x2="374" y2="164" />
    </g>
    <!-- Dignified Archival Wax Seal -->
    <circle cx="348" cy="192" r="16" fill="#B84322" stroke="#171411" stroke-width="1" />
    <circle cx="348" cy="192" r="10" fill="none" stroke="#FAF6ED" stroke-width="1.1" stroke-dasharray="3 2" />
  </g>

  <!-- Constitutional Calligraphy Folio & Sovereign Emblem (Right) -->
  <g class="constitution-folio" style={`transform: scale(${constitutionScale});`}>
    <rect x="434" y="54" width="174" height="164" rx="5" fill="#FFFDF8" stroke="#9E7823" stroke-width="2" />
    <rect x="444" y="64" width="154" height="144" rx="2" fill="none" stroke="#162D50" stroke-width="1.3" />
    <rect x="450" y="70" width="142" height="132" fill="none" stroke="#B84322" stroke-width="0.9" stroke-dasharray="4 3" />
    <!-- Preamble header & gilded border motif -->
    <rect x="472" y="84" width="98" height="10" fill="#162D50" />
    <g stroke="#433B30" stroke-width="1.2" opacity="0.8">
      <line x1="464" y1="110" x2="578" y2="110" />
      <line x1="464" y1="124" x2="578" y2="124" />
      <line x1="464" y1="138" x2="564" y2="138" />
      <line x1="464" y1="152" x2="572" y2="152" />
    </g>
    <!-- Wheel & Lotus Sovereign Seal -->
    <circle cx="521" cy="179" r="14" fill="#265941" stroke="#9E7823" stroke-width="1.5" />
    <circle cx="521" cy="179" r="7" fill="none" stroke="#FAF6ED" stroke-width="1.2" />
  </g>

  <g font-family="ui-monospace, monospace" font-size="8" fill="#433B30" letter-spacing="0.8">
    <text x="112" y="244" text-anchor="middle">{captionSet[0]}</text>
    <text x="312" y="244" text-anchor="middle">{captionSet[1]}</text>
    <text x="521" y="244" text-anchor="middle">{captionSet[2]}</text>
  </g>
</svg>

<style>
  .colonial-archive-scene { display: block; width: 100%; height: 100%; }
  .loom-shuttle, .constitution-folio {
    transform-origin: 521px 136px;
    transition: transform 520ms var(--ease-spring-spatial, cubic-bezier(0.34, 1.45, 0.64, 1));
  }
  .archival-ledger {
    transition: opacity 420ms var(--ease-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  @media (prefers-reduced-motion: reduce) {
    .loom-shuttle, .constitution-folio, .archival-ledger { transition-duration: 0.01ms !important; }
  }
  :global([data-reduced-motion="true"]) .loom-shuttle,
  :global([data-reduced-motion="true"]) .constitution-folio,
  :global([data-reduced-motion="true"]) .archival-ledger { transition-duration: 0.01ms !important; }
</style>
