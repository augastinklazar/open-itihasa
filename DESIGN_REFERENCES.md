# Open Itihasa — Design Language, Motion & Awwwards Reference Architecture

This document records the verified Google Design Language and Awwwards-winning museum/editorial references studied during the Open Itihasa 4.0 overhaul, and maps each transferable pattern to its zero-bloat implementation inside our `<= 180 KB` core entry JS gzip budget and WCAG 2.1 AA / AAA compliance envelope.

---

## 1. Researched Design References

1. **Google Material 3 Expressive & Motion Physics** (`material.io`)
   - **Core Principle**: Dual-track motion physics separating **Spatial Springs** (subtle intentional overshoot for card arrivals, sheet expansions, and active pill indicators) from **Critically Damped Effects** (zero bounce for color, opacity, and elevation transitions), paired with velocity-aware tactile press feedback (`scale(0.97)`).
2. **Google Arts & Culture / Experiments** (`withgoogle.com`, `prattsi.org`)
   - **Core Principle**: The "Curator Table" archival inspection model—generous specimen margins, serif specimen headings, structured accession metadata, multi-level zoom/pan with a corner **Spatial Context Radar** minimap HUD, and non-disruptive contextual drawers.
3. **The Pudding Scrollytelling Pattern** (`pudding.cool`)
   - **Core Principle**: Sticky visual stage (`position: sticky`) synchronized with `IntersectionObserver`-driven narrative beats so each scrolled story segment updates the stage cleanly without JS `scroll` listener frame jank.
4. **Amsterdam Museum** (Awwwards Site of the Day — *Bravoure*)
   - **Core Principle**: Editorial list hover states, archival color-blocking, smooth exhibition card reveals, and learner-authored participatory curation notes.
5. **Dallas Museum of Art — Octavio Medellín Retrospective** (Awwwards Site of the Day — *Fiasco Design & Nicolas Burrows*)
   - **Core Principle**: Expressive optical-size display serif typography (`Fraunces`) paired with crisp geometric sans (`Plus Jakarta Sans`) and monospace metadata (`JetBrains Mono`), disciplined editorial grid rhythm, and refined illustration micro-interactions.
6. **Penderecki's Garden** (Awwwards SOTD — *Huncwot*) & **Virtual Reconstruction of Persepolis** (Awwwards SOTD — *Monks*)
   - **Core Principle**: Multi-layered vector scene depth, progressive disclosure of archival layers, and mandatory DOM-accessible linear fallbacks under `prefers-reduced-motion`.

---

## 2. Zero-Bloat Implementation Map in Open Itihasa

Rather than bundling heavy runtime animation or WebGL libraries (~100+ KB gzip), Open Itihasa implements every pattern using native CSS, SVG, `IntersectionObserver`, and Svelte 5 primitives:

| Pattern | Source Inspiration | Open Itihasa Implementation | Key Files |
|---|---|---|---|
| **M3 Expressive Spring & Effects Tokens** | Google M3 Expressive | `--ease-spring-spatial: linear(...)` (~4% overshoot), `--ease-effects: cubic-bezier(0.2, 0, 0, 1)`, `--ease-drawer`, `.reveal-up`, `.tabular-nums`, and tactile press states on interactive controls | `apps/web/src/app.css`, `apps/web/src/ui/Button.svelte`, `apps/web/src/ui/Card.svelte`, `apps/web/src/ui/Drawer.svelte` |
| **CSS View Timelines + IO Fallback** | The Pudding & M3 Scroll Choreography | `@supports (animation-timeline: view())` `.scroll-reveal-card` progressive scroll choreography paired with `IntersectionObserver` beat tracking and `.reading-progress-bar` | `apps/web/src/app.css`, `apps/web/src/textbook/LessonReader.svelte` |
| **Archival Paper Grain & Museum Framing** | Google Arts & Culture, DMA Medellín | Self-hosted `@fontsource/fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`, inline `feTurbulence` SVG paper-grain overlay (`body::after`), `.archival-rule`, `.museum-frame-ticks`, `.story-dropcap` | `apps/web/src/app.css`, `apps/web/src/main.ts` |
| **Curator Table Zoom/Pan & Spatial Radar** | Google Arts & Culture, Amsterdam Museum | Multi-zoom (`1x`–`3x`) drag-to-pan and keyboard-arrow stage, interactive corner **Spatial Context Radar** minimap (`800x560` viewport tracking), persistent IndexedDB curation notes, and linked chapter citations | `apps/web/src/features/sangrahalaya/Sangrahalaya.svelte`, `apps/web/src/features/sangrahalaya/RestorationSprint.svelte` |
| **Sticky Animated SVG Story Dioramas** | The Pudding, Penderecki's Garden, Persepolis | Sticky `640x280` `StoryStage` across all 46 chapters (9 flagship bespoke scenes + 6 era/domain animated SVG diorama scenes + `HeroDiorama`), synced to active story beat in Full Scroll or Story Step Mode | `apps/web/src/textbook/scenes/StoryStage.svelte`, `apps/web/src/textbook/scenes/*.svelte` |
| **5-Clue Progressive Deduction & Trainer** | Amsterdam Museum, M3 Tactile Feedback | Step-by-step clue reveal choreography with Survey of India verified `TopoMapCanvas`, CBSE 8-Point Board Map Trainer, printable 40-min Teacher Kit with `meta.citations`, and animated Seixas Big Six radar | `apps/web/src/features/daily/DailyMystery.svelte`, `apps/web/src/features/teacher/BoardMapTrainer.svelte`, `apps/web/src/features/teacher/TeacherCard.svelte`, `apps/web/src/features/journal/FieldJournal.svelte` |
| **Trauma-Informed Calm Study & Reduced Motion** | Trauma-Informed Pedagogy, Penderecki's Garden | Mandatory suppression of combo/streak/multiplier/XP scoring on sensitive chapters in `RetentionLab` & `LessonReader` in favor of private Field Journal reflection; full `0.001ms` / `animation-timeline: none` overrides under `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]`; WCAG AAA `[data-theme="high-contrast"]` and RTL logical CSS (`inset-inline-*`, `dir="rtl"`) | `apps/web/src/app.css`, `apps/web/src/games/RetentionLab.svelte`, `apps/web/src/textbook/LessonReader.svelte` |

---

## 3. Budget & Accessibility Invariants Preserved

- **Zero External Network Requests**: All fonts, SVG textures (`feTurbulence`), maps, and plates are self-hosted or inline (DPDP Act 2023 zero-PII compliant).
- **Bundle Budget**: Core entry JS gzip remains well below the `180 KB` hard ceiling (`vite-plugin-pwa` caches all 46 chapters offline with `open-itihasa-content` `maxEntries >= 800`).
- **Accessibility**: 44 px minimum touch targets (`54 px` in Smartboard Mode), keyboard navigation across pan/zoom stages and maps, and 0 critical/serious `axe-core` WCAG 2.1 AA violations.
