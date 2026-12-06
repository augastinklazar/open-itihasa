# Teacher Guide: 40-Minute CBSE Period & Smartboard Playbook

Open Itihasa is built for real Indian classrooms: 40-minute periods, interactive smartboards, shared Android/Linux tablets, and zero-internet computer labs.

---

## 1. Standard 40-Minute CBSE Classroom Blueprint

| Time | Phase | Classroom Activity |
|---|---|---|
| **00–05 min** | **Primary Source Hook** | Project the chapter's **Source Detective** plate on the Smartboard (e.g., *Harappan Unicorn Seal* or *1930 Dandi Dispatch*). Ask students: *"Who made this object, and what problem were they solving?"* |
| **05–22 min** | **Problem Space Inquiry** | Run the chapter's **Ink Decision Simulation** either as a whole-class vote on the Smartboard or in pairs on lab tablets. Pause at each trade-off to compare changes in Treasury, Trust, Ecology, and Cohesion. |
| **22–32 min** | **Chronicle & Map Corroboration** | Switch to the **Map Lab** (for Class 10, toggle the **8-Point Board Map** filter). Have students locate key sites and answer one **Corroboration Challenge** comparing two conflicting historical accounts. |
| **32–37 min** | **Retrieval Card Exit Ticket** | Complete 3–5 **Retrieval Cards** together or individually. For Class 11–12 aspirants, toggle **CUET 314 / UPSC Mode** in Settings for deeper source-critical prompts. |
| **37–40 min** | **Field Journal Reflection** | For sensitive topics (e.g., Jallianwala Bagh, 1857, Partition), guide students to write a 2-sentence reflective synthesis in the **Field Journal** (or print the chapter Teacher Card for homework). |

---

## 2. Using Smartboard Mode & Accessibility Controls

Open the top-bar **Settings** drawer:
- **Smartboard Mode**: Scales typography, tap targets, and map pins for visibility from the back row of a 40-student classroom.
- **High-Contrast Theme**: Switches from Archival Parchment to high-contrast ink for sunlit rooms or low-vision learners.
- **Font Size (`Normal` / `Large` / `XLarge`)** and **Reduced Motion**: Respects vestibular comfort and projector refresh rates.
- **7-Language Switcher (`en`, `hi`, `ta`, `bn`, `ml`, `te`, `ur`)**: Switch UI chrome instantaneously across languages; Urdu (`ur`) automatically flips layout direction to RTL.
- **Web Speech TTS**: Toggle spoken narration independently from subtle tactile sound effects.

---

## 3. Shared Classroom Tablets & Zero-PII Save Codes

1. **Multi-Profile Switching**: Up to multiple learners sharing one tablet can create separate local slots (`Learner 1`, `Batch A`, etc.) in the profile menu—no email or password needed.
2. **Transferring Progress via Save Code / QR**:
   - Open **Journal / Profile → Export Save Code**.
   - Scan the generated QR code or copy the compact `base64url` token to resume on a home phone or another lab workstation.
3. **Printing Lesson Cards**:
   - Navigate to `#/teacher/<grade>/<slug>` and press `Ctrl+P`. `@media print` stylesheets automatically hide navigation bars and format a clean A4 handout.

---

## 4. Offline & Low-Bandwidth Deployment Options

- **Browser PWA Offline Pack**: On the Home screen, click **Download Grade Pack Offline** to cache all SVG plates, TopoJSON maps, and Ink scripts for your class into the device's Service Worker cache.
- **USB Stick (Zero Internet / `file://`)**: Copy `OpenItihasa_Offline.html` onto a pen drive and double-click to open in Chrome, Edge, or Firefox on any lab PC.
- **School LAN Server (Kolibri)**: Import `open-itihasa-kolibri.zip` into your local Learning Equality Kolibri server so 40 tablets load modules instantaneously over local Wi-Fi.
