# Privacy Policy & DPDP Act 2023 / DPDP Rules 2025 Compliance

**Effective Date:** 2026-12-06  
**Project:** Open Itihasa (`https://augastinklazar.github.io/open-itihasa/`)

Open Itihasa is engineered as a **strictly zero-PII, offline-first Digital Public Good**. It collects, transmits, processes, and stores **zero personal data** on any external server.

---

## 1. Compliance with India's Digital Personal Data Protection (DPDP) Act, 2023 & DPDP Rules, 2025

Under the DPDP Act, 2023 (and Rule 10 / Section 9 regarding verifiable parental consent for children under 18), obligations apply to Data Fiduciaries processing *digital personal data*. Open Itihasa eliminates server-side data processing by design:

1. **Zero Personal Data Collection**:
   - No user registration, login, email, phone number, Aadhaar, school ID, or student name is ever requested or transmitted.
   - Shared classroom tablet profiles default to anonymous labels (`"Learner 1"`), stored solely inside the local browser's IndexedDB (`open-itihasa-db`).
2. **Zero Tracking, Analytics, or Behavioral Profiling**:
   - No Google Analytics, telemetry beacons, fingerprinting scripts, advertising SDKs, or third-party tracking cookies.
   - No behavioral profiling or targeted advertising directed at children (satisfying DPDP Act Section 9(3) and Google Play Families Policy).
3. **Zero External Network Dependencies at Runtime**:
   - All fonts, TopoJSON maps, SVG museum plates, Ink cartridges, and translations are served locally from the same origin (or cached offline by the Service Worker / single-file HTML bundle / local Kolibri LAN server).
   - No external CDN requests leak student IP addresses or User-Agent headers during study sessions.
4. **Zero-PII Portable Save Codes**:
   - Students moving between school lab computers or home devices can export a compressed JSON/base64url Save Code or QR code.
   - Save codes contain only anonymous chapter progress, mastery ranks, SRS intervals, and user-authored study journal notes—never device identifiers, names, or contact details.

---

## 2. What Is Stored Locally on Your Device

All state persists strictly inside your browser's local storage (`IndexedDB` database `open-itihasa-db` and `localStorage` preferences):

- `profiles`: Local workspace slot ID and display label (default `"Learner 1"`).
- `progress`: Completed chapters, Ink decision outcomes, and ECD mastery rank (`Explorer`, `Archivist`, `Historian`).
- `journal`: Student's own Field Journal notes and reflections.
- `museum`: Unlocked archival SVG plate IDs.
- `srs`: Spaced-repetition review timestamps (`1–3–7–21` day schedule).
- `settings`: Theme (`archival` / `high-contrast`), font size, Smartboard mode, reduced motion, TTS/SFX toggles, and selected UI language.

Users or teachers can clear all local data at any time via the browser's site data settings or the in-app profile reset control.

---

## 3. Hosting & Static Distribution

When accessed via GitHub Pages (`https://augastinklazar.github.io/open-itihasa/`), standard HTTPS transport is provided by GitHub's static CDN. Open Itihasa deploys no backend APIs, server logs, or databases. For institutions requiring complete network isolation, deploy the **Single-File Portable HTML** (`OpenItihasa_Offline.html`) or the **Kolibri LAN ZIP** (`open-itihasa-kolibri.zip`).
