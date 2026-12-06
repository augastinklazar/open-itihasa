# Content Policy & Editorial Guardrails

Open Itihasa operates under strict legal, cartographic, historiographical, and child-safety guardrails. Every pull request touching `content/`, `data/`, or `assets/` must satisfy both automated CI gates and human peer review.

---

## 1. Clean-Room Copyright Rule (*R.G. Anand v. Delux Films*)

Under Indian copyright jurisprudence (*R.G. Anand v. Delux Films*, AIR 1978 SC 1613), historical facts, dates, chronologies, and syllabus competency structures are not copyrightable, whereas an author's specific literary expression is protected.

**Mandatory Authoring Rules:**
- **Zero Verbatim NCERT Copying**: Authors MUST write 100% original narratives, primary-source reconstructions, Ink dilemmas, retrieval flashcards, and teacher guides.
- **Permitted Syllabus Inputs**: Only official chapter titles, class/book identifiers, historical dates, geographical coordinates, archaeological site metrics, and NCERT/NCF-SE competency codes.
- **Prohibited Inputs**: Never copy verbatim prose, "Let's Explore" / "In-Text" boxes, or verbatim end-of-chapter textbook questions from NCERT, state board, or commercial guidebooks.
- **Original Archival Plates**: Every SVG plate in `assets/media/plates/` must be an original diagram or verified public-domain/CC-BY-SA reconstruction with full `source_url`, `attribution`, and `alt_text` recorded in `assets/media/manifest.json`. Non-Commercial (`NC`) and No-Derivatives (`ND`) licenses are strictly banned by automated CI (`scripts/audit-licenses.mjs`).

---

## 2. Trauma-Informed Historical Pedagogy

History curricula across Classes 8–12 address violent colonial repressions, famines, communal displacement (1947 Partition), and mass atrocities (e.g., Jallianwala Bagh 1919, 1857 reprisals).

**Mandatory Design Guardrails:**
1. **No Arcade Gamification of Suffering**: Never award streaks, combo multipliers, speedrun timers, or point-scoring rewards for depicting mass violence, colonial brutality, or human suffering.
2. **Mandatory `content_advisory` Metadata**: Sensitive cartridges MUST declare `content_advisory` in `meta.yaml` with age-appropriate context before the passage loads.
3. **Reflective Synthesis Closing**: Sensitive Ink passages MUST conclude with a calm, reflective historical synthesis prompt in the Field Journal rather than a competitive score screen.
4. **Dignified Visual Restraint**: Archival plates depicting protest or hardship use documentary, schematic, or broadside typography rather than sensationalized depictions.

---

## 3. Survey of India (SoI) Cartographic Compliance

All contemporary Indian political maps MUST depict the complete external boundary of India as published by the Survey of India (`data/maps/india-soi-verified.topo.json`), including:
- Complete Jammu & Kashmir and Ladakh (including Gilgit-Baltistan, Aksai Chin, Siachen/Karakoram Pass)
- Complete Himachal Pradesh, Uttarakhand, Sikkim, and Arunachal Pradesh up to the McMahon Line
- Complete Northeast states, Gujarat/Kutch/Sir Creek, Kanyakumari, Andaman & Nicobar Islands, and Lakshadweep

To prevent unauthorized or accidental boundary alteration:
- `data/maps/soi.sha256` stores the cryptographic SHA-256 digest of `india-soi-verified.topo.json`.
- `scripts/verify-soi-checksum.mjs` runs on every PR, build, and deployment and fails the pipeline on any mismatch.
- Historical pre-1947 contexts (e.g., Harappan Bronze Age, Mauryan/Magadhan era) use `data/maps/india-physical-relief.topo.json` (coastline, rivers, and relief without modern national borders).

---

## 4. Two-Stage PR Review Gate

Every content or curriculum change undergoes a mandatory two-stage review:

### Stage 1 — Automated Technical & Legal CI (`ci.yml`)
- `compile:ink`: Validates Ink story compilation, zero errors/warnings, and zero unreachable knots.
- `validate:content`: Validates schema integrity, 46-chapter NCERT 2026–27 manifest completeness, and cross-references across `meta.yaml`, `sources.json`, `map_points.json`, `timeline.json`, `retrieval_cards.json`, `story.ink.json`, and `teacher_guide.md`.
- `verify:soi`: Confirms SHA-256 integrity of the Survey of India boundary file.
- `audit:licenses`: Verifies FSFE REUSE 3.3 coverage and blocks any `NC`/`ND` or unattributed media.
- `check:budgets` + WCAG `axe-core`: Enforces `<= 180 kB` core JS gzip, `<= 150 KB` per asset, and zero serious/critical WCAG 2.1 AA violations.

### Stage 2 — Historiographical & Pedagogical Peer Review
A human reviewer verifies:
1. **Clean-Room Check**: Prose is original and cites primary archaeological/archival evidence rather than textbook phrasing.
2. **Historiographical Accuracy**: Multiple primary perspectives are represented fairly; syllabus revision notes (such as Class 8 Part 2 `edition_status: "under_revision"`) match current NCERT advisories.
3. **Classroom Readiness**: `teacher_guide.md` fits a standard 40-minute CBSE period and includes clear differentiation for standard and CUET/UPSC challenge modes.
