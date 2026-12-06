# Open Itihasa — NCERT History Lab (Classes 6–12)

[![FSFE REUSE 3.3](https://img.shields.io/badge/REUSE-3.3-blue.svg)](./REUSE.toml)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-green.svg)](./LICENSES/MIT.txt)
[![Content License: CC BY-SA 4.0](https://img.shields.io/badge/Content-CC%20BY--SA%204.0-lightgrey.svg)](./LICENSES/CC-BY-SA-4.0.txt)
[![Maps & Syllabi: CC0 1.0](https://img.shields.io/badge/Data-CC0%201.0-lightgrey.svg)](./LICENSES/CC0-1.0.txt)

**Open Itihasa** is an offline-first, zero-PII, Digital Public Good (DPG) interactive history laboratory covering all **46 NCERT History & Cultural Heritage chapters/themes across Classes 6–12** (2026–27 NCF-SE track, Legacy CBSE 2025 track, CUET UG 314, and UPSC Foundation).

---

## Core Pedagogical Engines (4 Archetypes)

1. **Historical Problem Space (Decision Simulation)**: Multi-variable Ink (`inkjs`) historical dilemmas balancing treasury, public trust, ecology, and social cohesion without arcade violence.
2. **Source Detective (Primary Source Lab)**: High-resolution archival SVG plates with interactive inspection hotspots, bias checks, and multi-source corroboration challenges.
3. **Chronicle & Map Lab (Survey of India Conformant Cartography)**: Interactive TopoJSON map explorer featuring the exact 8 CBSE Class 10 Board Map points, monsoon/Silk Road trade routes, and pre-1947 physical relief layers.
4. **Continuity & Retrieval Studio**: Spaced-repetition (1–3–7–21 day) retrieval flashcards, motif matching, and stealth Evidence-Centered Design (ECD) mastery tracking (`Explorer` → `Archivist` → `Historian`).

---

## Key Architecture & Offline Reach

- **Ultra-lean Web PWA**: Built with Svelte 5, Vite 6, Dexie (IndexedDB), `inkjs`, and `d3-geo` / `topojson-client`. Core entry bundle kept `<= 180 kB` gzipped; heavy libraries lazy-load per route.
- **7-Language UI**: English (`en`), Hindi (`hi`), Tamil (`ta`), Bengali (`bn`), Malayalam (`ml`), Telugu (`te`), and Urdu (`ur`, automatic `dir="rtl"`).
- **Zero-PII Local First**: All progress, Field Journal notes, and Museum unlocks live strictly inside browser IndexedDB (`open-itihasa-db`). Portable QR / base64url save codes allow device-to-device transfer without accounts or servers.
- **Multi-Channel Offline Exporters**:
  - **Single-File Portable HTML** (`dist-exporters/singlefile/OpenItihasa_Offline.html`) for `file://` double-click in offline school labs and USB distribution.
  - **Kolibri HTML5 ZIP Channel** (`dist-exporters/kolibri/open-itihasa-kolibri.zip`) for local-LAN NGO & school servers.
  - **DIKSHA VidyaDaan HTML5/H5P Pack** (`dist-exporters/vidyadaan/`) for national OER integration.
  - **Android TWA** (`packages/exporters/twa-manifest.json`) via Bubblewrap for Play Families compliance.

---

## Quickstart (Local Development)

> **Windows PowerShell 5.1 Note**: Use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Compile Ink stories, validate curriculum, sync static assets, and start dev server
npm.cmd run compile:ink
npm.cmd run validate:content
npm.cmd run sync:content
npm.cmd run dev
```

### Run Full CI Compliance Suite

```powershell
npm.cmd run ci
```

This sequentially executes:
1. `compile:ink` — Compiles `content/chapters/*/*/story.ink` via `inkjs/compiler` and checks for unreachable knots/errors.
2. `validate:content` — Validates all 46 syllabus entries (`ncert-2026-27.json`), daily puzzles, 7 locales, and 9 full playable chapter cartridges.
3. `sync:content` — Copies `content/`, `data/maps/*.topo.json`, and `assets/media/` into `apps/web/public/`.
4. `verify:soi` — Verifies SHA-256 integrity of `data/maps/india-soi-verified.topo.json` against `data/maps/soi.sha256`.
5. `audit:licenses` — Enforces FSFE REUSE 3.3 coverage, `LICENSES/` texts, and bans NC/ND media licenses.
6. `build` — Builds production Vite PWA bundle and generates `dist/404.html`.
7. `check:budgets` — Verifies core JS chunk `<= 180 kB` gzipped, every media asset `<= 150 KB`, total `dist/ <= 250 MB`, and required deployment markers.

### Build Offline Distribution Channels

```powershell
npm.cmd run export:singlefile
npm.cmd run export:kolibri
npm.cmd run export:h5p
```

---

## Legal, Privacy & Governance

- [Content Policy & Editorial Guardrails](./CONTENT_POLICY.md)
- [Teacher & Historian Contribution Guide](./CONTRIBUTING.md)
- [Privacy & DPDP Act 2023 Proof](./PRIVACY.md)
- [Digital Public Goods (DPG) Standard Compliance](./DPG_COMPLIANCE.md)
- [40-Minute Classroom Teacher Guide](./TEACHER_GUIDE.md)

## Licensing (FSFE REUSE 3.3)

- **Software & Build Pipeline** (`apps/web/`, `scripts/`, `packages/`, `.github/`): [MIT](./LICENSES/MIT.txt)
- **Curriculum Cartridges, Locales, Daily Puzzles & Plates** (`content/chapters/`, `content/locales/`, `content/daily/`, `assets/media/`): [CC BY-SA 4.0](./LICENSES/CC-BY-SA-4.0.txt)
- **Cartography & Syllabus Metadata** (`data/maps/`, `content/syllabi/`): [CC0 1.0](./LICENSES/CC0-1.0.txt)
