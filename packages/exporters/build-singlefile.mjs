import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const WEB_DIR = path.join(ROOT, 'apps', 'web');
const OUT_DIR = path.join(ROOT, 'dist-exporters', 'singlefile');
const STAGING_DIR = path.join(OUT_DIR, '_staging');
const CHAPTERS_OUT_DIR = path.join(OUT_DIR, 'chapters');

function runNode(scriptRel) {
  execFileSync(process.execPath, [path.join(ROOT, scriptRel)], {
    cwd: ROOT,
    stdio: 'inherit',
  });
}

function collectPublicAssets(publicDir) {
  const bundle = {};
  const groups = ['content', 'maps', 'media'];
  for (const group of groups) {
    const baseDir = path.join(publicDir, group);
    if (!fs.existsSync(baseDir)) continue;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile()) {
          const rel = path.relative(publicDir, full).replace(/\\/g, '/');
          // Skip raw .ink source to keep offline bundle compact (story.ink.json is included)
          if (rel.endsWith('.ink')) continue;
          bundle[rel] = fs.readFileSync(full, 'utf8');
        }
      }
    };
    walk(baseDir);
  }
  return bundle;
}

console.log('[build-singlefile] Syncing content, maps, and media...');
runNode('scripts/sync-public-content.mjs');

console.log('[build-singlefile] Building Vite single-file bundle (VITE_SINGLEFILE=1)...');
const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const webViteBin = path.join(WEB_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
const resolvedVite = fs.existsSync(webViteBin) ? webViteBin : viteBin;

fs.mkdirSync(STAGING_DIR, { recursive: true });
execFileSync(process.execPath, [resolvedVite, 'build', '--outDir', STAGING_DIR, '--emptyOutDir'], {
  cwd: WEB_DIR,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_SINGLEFILE: '1',
    VITE_BASE: './',
  },
});

const builtIndexPath = path.join(STAGING_DIR, 'index.html');
if (!fs.existsSync(builtIndexPath)) {
  throw new Error(`Expected singlefile build at ${builtIndexPath}`);
}

let html = fs.readFileSync(builtIndexPath, 'utf8');
fs.rmSync(STAGING_DIR, { recursive: true, force: true });
const publicDir = path.join(WEB_DIR, 'public');
const embeddedAssets = collectPublicAssets(publicDir);

// Escape </script> inside embedded JSON safely
const serializedAssets = JSON.stringify(embeddedAssets).replace(/<\//g, '<\\/');

const offlineShim = `<script>
(function () {
  var ASSETS = ${serializedAssets};
  window.__OPEN_ITIHASA_OFFLINE__ = true;
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  function normalizeKey(input) {
    var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    url = url.split('?')[0].split('#')[0];
    var bestIdx = Math.max(
      url.lastIndexOf('/content/'),
      url.lastIndexOf('/maps/'),
      url.lastIndexOf('/media/')
    );
    if (bestIdx !== -1) return url.slice(bestIdx + 1);
    var relMatch = url.match(/(?:^|\\/)((?:content|maps|media)\\/.*)$/);
    if (relMatch) return relMatch[1];
    return url.replace(/^\\.\\//, '').replace(/^\\//, '');
  }
  function contentType(key) {
    if (key.endsWith('.json')) return 'application/json; charset=utf-8';
    if (key.endsWith('.svg')) return 'image/svg+xml; charset=utf-8';
    if (key.endsWith('.md') || key.endsWith('.yaml')) return 'text/plain; charset=utf-8';
    return 'application/octet-stream';
  }
  window.fetch = function (input, init) {
    var key = normalizeKey(input);
    if (Object.prototype.hasOwnProperty.call(ASSETS, key)) {
      return Promise.resolve(new Response(ASSETS[key], {
        status: 200,
        headers: { 'Content-Type': contentType(key) }
      }));
    }
    if (origFetch) return origFetch(input, init);
    return Promise.reject(new Error('Offline asset not found: ' + key));
  };
  function inlineSvgImgs(root) {
    if (!root || !root.querySelectorAll) return;
    var imgs = root.querySelectorAll('img[src]');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var src = img.getAttribute('src') || '';
      if (src.indexOf('data:') === 0) continue;
      var key = normalizeKey(src);
      if (key.endsWith('.svg') && Object.prototype.hasOwnProperty.call(ASSETS, key)) {
        img.setAttribute('src', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ASSETS[key]));
      }
    }
  }
  if (typeof MutationObserver !== 'undefined') {
    var obs = new MutationObserver(function () { inlineSvgImgs(document); });
    document.addEventListener('DOMContentLoaded', function () {
      inlineSvgImgs(document);
      if (document.body) obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    });
  }
})();
</script>`;

const iconSvgPath = path.join(publicDir, 'icons', 'icon.svg');
if (fs.existsSync(iconSvgPath)) {
  const iconSvg = fs.readFileSync(iconSvgPath, 'utf8');
  const iconDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
  html = html.replace(
    /<link\s+rel="icon"[^>]*href=["'](?:\.\/|\/)?icons\/icon\.svg["'][^>]*\/?>/i,
    `<link rel="icon" type="image/svg+xml" href="${iconDataUri}" />`,
  );
} else {
  html = html.replace(/<link\s+rel="icon"[^>]*href=["'](?:\.\/|\/)?icons\/icon\.svg["'][^>]*\/?>\s*/i, '');
}

html = html.replace('<head>', `<head>\n${offlineShim}`);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(CHAPTERS_OUT_DIR, { recursive: true });

const masterOut = path.join(OUT_DIR, 'OpenItihasa_Offline.html');
fs.writeFileSync(masterOut, html, 'utf8');

// Emit per-chapter portable file:// launchers
const chaptersRoot = path.join(ROOT, 'content', 'chapters');
let launcherCount = 0;
if (fs.existsSync(chaptersRoot)) {
  for (const gradeDir of fs.readdirSync(chaptersRoot, { withFileTypes: true })) {
    if (!gradeDir.isDirectory()) continue;
    const gradeFull = path.join(chaptersRoot, gradeDir.name);
    for (const slugDir of fs.readdirSync(gradeFull, { withFileTypes: true })) {
      if (!slugDir.isDirectory()) continue;
      const metaPath = path.join(gradeFull, slugDir.name, 'meta.yaml');
      if (!fs.existsSync(metaPath)) continue;
      const meta = yaml.load(fs.readFileSync(metaPath, 'utf8')) || {};
      const grade = meta.grade || gradeDir.name.replace('class-', '');
      const slug = meta.slug || slugDir.name;
      const target = `../OpenItihasa_Offline.html#/chapter/${grade}/${slug}`;
      const launcherHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${meta.title || slug} — Open Itihasa Offline</title>
  <meta http-equiv="refresh" content="0; url=${target}" />
  <script>window.location.replace(${JSON.stringify(target)});</script>
</head>
<body style="font-family:system-ui,sans-serif;background:#FBF7EE;color:#1B365D;padding:2rem;">
  <p>Opening <strong>${meta.title || slug}</strong> in Open Itihasa Offline...</p>
  <p><a href="${target}">Click here if not redirected automatically.</a></p>
</body>
</html>
`;
      fs.writeFileSync(
        path.join(CHAPTERS_OUT_DIR, `${gradeDir.name}-${slug}.html`),
        launcherHtml,
        'utf8',
      );
      launcherCount += 1;
    }
  }
}

const sizeMb = (fs.statSync(masterOut).size / (1024 * 1024)).toFixed(2);
console.log(
  `[build-singlefile] PASS: Wrote ${masterOut} (${sizeMb} MB, ${Object.keys(embeddedAssets).length} embedded assets) + ${launcherCount} per-chapter launchers.`,
);
