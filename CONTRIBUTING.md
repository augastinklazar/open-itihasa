# Contributing to Open Itihasa

Teachers, historians, translators, and software engineers can contribute to Open Itihasa either through the browser-based **Sveltia CMS (`/admin`)** editorial workflow or directly via **Git Pull Requests**.

Before authoring content, read [CONTENT_POLICY.md](./CONTENT_POLICY.md) (Clean-Room Copyright, Trauma-Informed Guardrails, and Survey of India Cartography).

---

## Path A — Visual Editing for Teachers & Translators (Sveltia CMS `/admin`)

Open Itihasa ships a zero-backend Git-based CMS configured at `apps/web/public/admin/index.html` and `apps/web/public/admin/config.yml`.

1. Open `/admin/` on the deployed site (or `http://localhost:5173/open-itihasa/admin/` locally).
2. Sign in with your GitHub account (Sveltia CMS uses GitHub OAuth PKCE; no separate CMS database exists).
3. Choose a collection:
   - **Chapter Metadata (`meta.yaml`)**: Update competencies, reading time, era tags, or `content_advisory`.
   - **Syllabus Manifests (`content/syllabi/`)**: Update chapter status notes (e.g., `under_revision` / `active`) or exam tags.
   - **UI Locales (`content/locales/`)**: Add or refine translations for `en`, `hi`, `ta`, `bn`, `ml`, `te`, or `ur`.
4. Save your changes — Sveltia CMS automatically opens a Git Pull Request that triggers all automated CI gates (`compile:ink`, `validate:content`, `audit:licenses`).

---

## Path B — Authoring a Full Chapter Cartridge via Git

Each playable chapter lives in `content/chapters/<grade>/<slug>/` and contains 7 required files:

| File | Format | Purpose |
|---|---|---|
| `meta.yaml` | YAML | Title, class, book, NCF-SE competencies, archetypes, exam tags, advisory |
| `story.ink` | Ink | Branching Problem Space simulation (`treasury`, `trust`, `ecology`, `cohesion`) |
| `sources.json` | JSON | Primary sources, plate IDs, inspection hotspots, corroboration challenges |
| `map_points.json` | JSON | WGS84 coordinates, dates, exam map flags, trade/movement arcs |
| `timeline.json` | JSON | Chronological events, motif matches, continuity/change cards |
| `retrieval_cards.json` | JSON | Spaced-repetition flashcards (standard + CUET/UPSC mode) |
| `teacher_guide.md` | Markdown | 40-minute CBSE classroom lesson plan, discussion prompts, print guide |

### Ink Authoring Rules
- Use LF (`\n`) line endings (though `scripts/compile-ink.mjs` normalizes CRLF cleanly before compiling).
- Declare standard state variables cleanly (`VAR treasury = 60`, `VAR trust = 60`, `VAR ecology = 60`, `VAR cohesion = 60`).
- Ensure every knot is reachable from `=== start ===` (or root flow) and terminates cleanly with `-> END`.
- Never leave unescaped `#` or dangling `-> target` diverts.

---

## Local Verification Commands (Windows PowerShell 5.1)

Always verify locally before opening a PR:

```powershell
# Compile Ink scripts to story.ink.json
npm.cmd run compile:ink

# Validate all 46 syllabus entries, 9 cartridges, daily puzzles, and 7 locales
npm.cmd run validate:content

# Check Survey of India boundary SHA-256 integrity
npm.cmd run verify:soi

# Audit FSFE REUSE 3.3 + asset license manifest
npm.cmd run audit:licenses

# Sync content into apps/web/public and build production bundle + check budgets
npm.cmd run ci
```

---

## Licensing Agreement for Contributors

By submitting a Pull Request, you agree to license your contributions under the repository's REUSE 3.3 split defined in [REUSE.toml](./REUSE.toml):
- Code (`apps/web/`, `scripts/`, `packages/`, `.github/`) → **MIT**
- Educational content, Ink scripts, plates, and locales (`content/chapters/`, `content/locales/`, `content/daily/`, `assets/media/`) → **CC-BY-SA-4.0**
- Cartography & syllabus metadata (`data/maps/`, `content/syllabi/`) → **CC0-1.0**
