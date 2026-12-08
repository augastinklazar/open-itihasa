import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const OUT_DIR = path.join(ROOT, 'dist-exporters', 'vidyadaan');

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT_DIR, 'content', 'plates'), { recursive: true });

// Load media plates
const mediaManifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'assets', 'media', 'manifest.json'), 'utf8'),
);
const platesById = new Map();
for (const plate of mediaManifest.plates || []) {
  const srcSvg = path.join(ROOT, 'assets', 'media', 'plates', `${plate.id}.svg`);
  const altSvg = path.join(ROOT, 'assets', 'media', plate.file || '');
  const resolved = fs.existsSync(srcSvg) ? srcSvg : altSvg;
  let svgContent = '';
  if (fs.existsSync(resolved)) {
    fs.copyFileSync(resolved, path.join(OUT_DIR, 'content', 'plates', `${plate.id}.svg`));
    svgContent = fs.readFileSync(resolved, 'utf8');
  }
  platesById.set(plate.id, { ...plate, svgContent });
}

// Collect all chapter Source Detective & Retrieval units
const units = [];
const chaptersRoot = path.join(ROOT, 'content', 'chapters');
if (fs.existsSync(chaptersRoot)) {
  for (const gradeDir of fs.readdirSync(chaptersRoot, { withFileTypes: true })) {
    if (!gradeDir.isDirectory()) continue;
    const gradePath = path.join(chaptersRoot, gradeDir.name);
    for (const slugDir of fs.readdirSync(gradePath, { withFileTypes: true })) {
      if (!slugDir.isDirectory()) continue;
      const chDir = path.join(gradePath, slugDir.name);
      const metaPath = path.join(chDir, 'meta.yaml');
      const sourcesPath = path.join(chDir, 'sources.json');
      const cardsPath = path.join(chDir, 'retrieval_cards.json');
      if (!fs.existsSync(metaPath) || !fs.existsSync(sourcesPath)) continue;

      const meta = yaml.load(fs.readFileSync(metaPath, 'utf8'));
      const sourcesData = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
      const cardsData = fs.existsSync(cardsPath)
        ? JSON.parse(fs.readFileSync(cardsPath, 'utf8'))
        : { cards: [] };

      units.push({
        id: meta.id,
        grade: meta.grade,
        slug: meta.slug || slugDir.name,
        title: meta.title,
        book: meta.book,
        chapterNumber: meta.chapterNumber,
        era: meta.era,
        competencies: meta.competencies || [],
        contentAdvisory: meta.content_advisory || null,
        sources: (sourcesData.sources || []).map((s) => ({
          id: s.id,
          title: s.title,
          type: s.type,
          dateLabel: s.dateLabel,
          origin: s.origin,
          plateId: s.plateId || null,
          excerpt: s.excerpt,
          provenance: s.provenance,
          hotspots: s.hotspots || [],
        })),
        corroborations: sourcesData.corroborations || [],
        retrievalCards: cardsData.cards || [],
      });
    }
  }
}

units.sort((a, b) => a.grade - b.grade || a.slug.localeCompare(b.slug));

// 1. Standard H5P descriptor (h5p.json)
const h5pDescriptor = {
  title: 'Open Itihasa — Source Detective & Artifact Lab (Classes 6-12)',
  language: 'en',
  mainLibrary: 'H5P.QuestionSet',
  embedTypes: ['div', 'iframe'],
  license: 'CC BY-SA',
  licenseVersion: '4.0',
  authors: [{ name: 'Open Itihasa Contributors', role: 'Author' }],
  preloadedDependencies: [
    { machineName: 'H5P.QuestionSet', majorVersion: 1, minorVersion: 20 },
    { machineName: 'H5P.ImageHotspots', majorVersion: 1, minorVersion: 10 },
    { machineName: 'H5P.MultiChoice', majorVersion: 1, minorVersion: 16 },
  ],
};
fs.writeFileSync(path.join(OUT_DIR, 'h5p.json'), JSON.stringify(h5pDescriptor, null, 2) + '\n', 'utf8');

// 2. H5P content/content.json + DIKSHA VidyaDaan metadata
const h5pContent = {
  introPage: {
    showIntroPage: true,
    title: 'Open Itihasa — Primary Source Detective & Artifact Lab',
    introduction:
      'Inspect archival plates, evaluate historical provenance, and solve corroboration challenges across NCERT Classes 6-12.',
  },
  units,
};
fs.writeFileSync(
  path.join(OUT_DIR, 'content', 'content.json'),
  JSON.stringify(h5pContent, null, 2) + '\n',
  'utf8',
);

const vidyadaanManifest = {
  schema: 'diksha-vidyadaan-oer-1.0',
  name: 'Open Itihasa — Source Detective & Artifact Lab',
  license: 'CC-BY-SA-4.0',
  codeLicense: 'MIT',
  zeroPii: true,
  board: 'CBSE / NCERT (NCF-SE 2026-27)',
  grades: [6, 7, 8, 9, 10, 11, 12],
  unitCount: units.length,
  plateCount: platesById.size,
  entryHtml: 'index.html',
  h5pPackage: 'open-itihasa-source-detective.h5p',
};
fs.writeFileSync(
  path.join(OUT_DIR, 'vidyadaan-manifest.json'),
  JSON.stringify(vidyadaanManifest, null, 2) + '\n',
  'utf8',
);

// 3. Standalone zero-dependency interactive HTML5 Source Detective player
const embeddedData = JSON.stringify({
  units,
  plates: Object.fromEntries(
    [...platesById.entries()].map(([id, p]) => [
      id,
      { title: p.title, attribution: p.attribution, license: p.license, svg: p.svgContent },
    ]),
  ),
}).replace(/<\//g, '<\\/');

const standaloneHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Open Itihasa — VidyaDaan Source Detective &amp; Artifact Lab</title>
  <style>
    :root { --bg:#FBF7EE; --ink:#1E2430; --indigo:#1B365D; --terracotta:#B84A27; --brass:#9E7B2F; --card:#FFFFFF; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.5; }
    header { background:var(--indigo); color:#fff; padding:1rem 1.5rem; border-bottom:3px solid var(--brass); }
    header h1 { margin:0; font-size:1.25rem; }
    main { max-width:1080px; margin:1.25rem auto; padding:0 1rem 3rem; display:grid; gap:1rem; }
    .card { background:var(--card); border:1px solid #d9cfba; border-radius:8px; padding:1rem 1.25rem; }
    .toolbar { display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center; }
    select, button { font:inherit; padding:0.45rem 0.75rem; border-radius:6px; border:1px solid var(--indigo); background:#fff; color:var(--indigo); cursor:pointer; }
    button.primary { background:var(--indigo); color:#fff; }
    .plate-stage { position:relative; max-width:800px; border:1px solid #cbbda0; background:#f7f1e3; border-radius:6px; overflow:hidden; }
    .plate-stage svg { display:block; width:100%; height:auto; }
    .hotspot-dot { position:absolute; transform:translate(-50%,-50%); width:26px; height:26px; border-radius:50%; background:var(--terracotta); color:#fff; border:2px solid #fff; font-weight:700; font-size:0.75rem; cursor:pointer; }
    .feedback { margin-top:0.5rem; padding:0.65rem; border-left:4px solid var(--brass); background:#f5efe0; }
    .opt-btn { display:block; width:100%; text-align:left; margin:0.4rem 0; }
    .advisory { background:#fff3cd; border-left:4px solid #997404; padding:0.75rem; margin-bottom:0.75rem; }
  </style>
</head>
<body>
  <header>
    <h1>Open Itihasa — Interactive Source Detective &amp; Artifact Lab (VidyaDaan / H5P)</h1>
  </header>
  <main>
    <section class="card toolbar">
      <label for="unitSelect"><strong>Select Chapter Unit:</strong></label>
      <select id="unitSelect"></select>
      <span id="unitMeta" style="font-size:0.9rem;color:#4a5568;"></span>
    </section>
    <section id="workspace"></section>
  </main>
  <script>
    const DATA = ${embeddedData};
    const unitSelect = document.getElementById('unitSelect');
    const unitMeta = document.getElementById('unitMeta');
    const workspace = document.getElementById('workspace');

    function escapeHtml(val) {
      return String(val == null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    DATA.units.forEach((u, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = 'Class ' + u.grade + ' — ' + u.title;
      unitSelect.appendChild(opt);
    });

    function renderUnit(idx) {
      const u = DATA.units[idx];
      if (!u) return;
      unitMeta.textContent = u.book + ' (' + u.chapterNumber + ') • ' + u.era;
      workspace.innerHTML = '';

      if (u.contentAdvisory && u.contentAdvisory.required) {
        const adv = document.createElement('div');
        adv.className = 'advisory';
        adv.innerHTML = '<strong>Reflective Advisory:</strong> ' + escapeHtml(u.contentAdvisory.summary);
        workspace.appendChild(adv);
      }

      u.sources.forEach((src) => {
        const sec = document.createElement('div');
        sec.className = 'card';
        const h2 = document.createElement('h2');
        h2.textContent = src.title + ' (' + src.dateLabel + ')';
        sec.appendChild(h2);

        const p = document.createElement('p');
        p.textContent = src.excerpt;
        sec.appendChild(p);

        if (src.plateId && DATA.plates[src.plateId]) {
          const plate = DATA.plates[src.plateId];
          const stage = document.createElement('div');
          stage.className = 'plate-stage';
          stage.innerHTML = plate.svg;

          const detailBox = document.createElement('div');
          detailBox.className = 'feedback';
          detailBox.textContent = 'Select a numbered hotspot on the archival plate to inspect evidence.';

          (src.hotspots || []).forEach((hs, i) => {
            const btn = document.createElement('button');
            btn.className = 'hotspot-dot';
            btn.style.left = ((hs.x / 800) * 100) + '%';
            btn.style.top = ((hs.y / 560) * 100) + '%';
            btn.textContent = String(i + 1);
            btn.setAttribute('aria-label', hs.label);
            btn.onclick = () => {
              detailBox.innerHTML = '<strong>' + escapeHtml(hs.label) + ':</strong> ' + escapeHtml(hs.detail);
            };
            stage.appendChild(btn);
          });

          sec.appendChild(stage);
          sec.appendChild(detailBox);
          const cap = document.createElement('p');
          cap.style.fontSize = '0.8rem';
          cap.textContent = 'License: ' + plate.license + ' • Attribution: ' + plate.attribution;
          sec.appendChild(cap);
        }
        workspace.appendChild(sec);
      });

      (u.corroborations || []).forEach((c) => {
        const sec = document.createElement('div');
        sec.className = 'card';
        sec.innerHTML = '<h3>Corroboration Challenge</h3><p>' + escapeHtml(c.prompt) + '</p><p><em>Claim:</em> ' + escapeHtml(c.claim) + '</p>';
        const fb = document.createElement('div');
        fb.className = 'feedback';
        fb.style.display = 'none';
        (c.options || []).forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'opt-btn';
          btn.textContent = opt.text;
          btn.onclick = () => {
            fb.style.display = 'block';
            fb.innerHTML = '<strong>' + (opt.isCorrect ? 'Verified: ' : 'Reconsider: ') + '</strong>' + escapeHtml(opt.feedback);
          };
          sec.appendChild(btn);
        });
        sec.appendChild(fb);
        workspace.appendChild(sec);
      });
    }

    unitSelect.onchange = () => renderUnit(Number(unitSelect.value));
    if (DATA.units.length > 0) renderUnit(0);
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(OUT_DIR, 'index.html'), standaloneHtml, 'utf8');

// Package .h5p archive
const h5pPath = path.join(OUT_DIR, 'open-itihasa-source-detective.h5p');
await new Promise((resolve, reject) => {
  const out = fs.createWriteStream(h5pPath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  out.on('close', resolve);
  archive.on('error', reject);
  archive.pipe(out);
  archive.file(path.join(OUT_DIR, 'h5p.json'), { name: 'h5p.json' });
  archive.file(path.join(OUT_DIR, 'vidyadaan-manifest.json'), { name: 'vidyadaan-manifest.json' });
  archive.file(path.join(OUT_DIR, 'index.html'), { name: 'index.html' });
  archive.directory(path.join(OUT_DIR, 'content'), 'content');
  archive.finalize();
});

console.log(
  `[build-h5p-export] PASS: Exported ${units.length} VidyaDaan units, ${platesById.size} SVG plates, and ${h5pPath}.`,
);
