import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CHAPTERS_DIR = path.join(ROOT, 'content', 'chapters');

const require = createRequire(import.meta.url);

function loadCompiler() {
  try {
    const mod = require('inkjs/compiler');
    if (mod?.Compiler) return mod.Compiler;
  } catch {
    // Fallback for environments where subpath export differs
  }
  const full = require('inkjs/full');
  if (full?.Compiler) return full.Compiler;
  throw new Error('Could not resolve Compiler from inkjs/compiler or inkjs/full.');
}

function findStoryInkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const gradeEntry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!gradeEntry.isDirectory()) continue;
    const gradePath = path.join(dir, gradeEntry.name);
    for (const slugEntry of fs.readdirSync(gradePath, { withFileTypes: true })) {
      if (!slugEntry.isDirectory()) continue;
      const inkPath = path.join(gradePath, slugEntry.name, 'story.ink');
      if (fs.existsSync(inkPath)) {
        results.push(inkPath);
      }
    }
  }
  return results.sort();
}

/**
 * Static reachability check on Ink knots (`=== knot_name ===`).
 * Builds a directed graph of diverts (`-> target` or `-> target.stitch`)
 * starting from top-level flow (before first knot) or `start`.
 */
function findUnreachableKnots(normalizedSource) {
  const lines = normalizedSource.split('\n');
  const knotNodes = new Set();
  const edges = new Map();
  let currentKnot = '__root__';
  edges.set(currentKnot, new Set());

  for (const rawLine of lines) {
    const line = rawLine.replace(/\/\/.*$/, '');
    const knotMatch = /^\s*={2,}\s*(?:function\s+)?([a-zA-Z0-9_]+)\s*=*\s*$/.exec(line);
    if (knotMatch) {
      currentKnot = knotMatch[1];
      knotNodes.add(currentKnot);
      if (!edges.has(currentKnot)) {
        edges.set(currentKnot, new Set());
      }
      continue;
    }

    for (const divertMatch of line.matchAll(/->\s*([a-zA-Z0-9_]+)/g)) {
      const target = divertMatch[1];
      if (target === 'END' || target === 'DONE') continue;
      if (!edges.has(currentKnot)) edges.set(currentKnot, new Set());
      edges.get(currentKnot).add(target);
    }
  }

  const visited = new Set();
  const queue = ['__root__'];
  if (knotNodes.has('start')) queue.push('start');

  while (queue.length > 0) {
    const node = queue.shift();
    if (visited.has(node)) continue;
    visited.add(node);
    const next = edges.get(node);
    if (next) {
      for (const target of next) {
        if (!visited.has(target)) queue.push(target);
      }
    }
  }

  return [...knotNodes].filter((k) => !visited.has(k));
}

const Compiler = loadCompiler();
const storyFiles = findStoryInkFiles(CHAPTERS_DIR);

if (storyFiles.length === 0) {
  console.error(`[compile-ink] ERROR: No story.ink files found under ${CHAPTERS_DIR}`);
  process.exit(1);
}

let hasFailure = false;
let compiledCount = 0;

for (const inkPath of storyFiles) {
  const rel = path.relative(ROOT, inkPath).replace(/\\/g, '/');
  const raw = fs.readFileSync(inkPath, 'utf8');
  // Normalize Windows CRLF -> LF before compilation
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  const compilerErrors = [];
  const compilerWarnings = [];
  const compiler = new Compiler(normalized, {
    errorHandler: (message, errorType) => {
      if (errorType === 2 || /ERROR/i.test(String(message))) {
        compilerErrors.push(String(message));
      } else {
        compilerWarnings.push(String(message));
      }
    },
  });

  let story = null;
  try {
    story = compiler.Compile();
  } catch (err) {
    compilerErrors.push(err?.message || String(err));
  }

  if (Array.isArray(compiler.errors)) {
    for (const e of compiler.errors) {
      if (!compilerErrors.includes(String(e))) compilerErrors.push(String(e));
    }
  }
  if (Array.isArray(compiler.warnings)) {
    for (const w of compiler.warnings) {
      if (!compilerWarnings.includes(String(w))) compilerWarnings.push(String(w));
    }
  }

  const unreachable = findUnreachableKnots(normalized);
  if (unreachable.length > 0) {
    compilerErrors.push(`Unreachable knot(s): ${unreachable.join(', ')}`);
  }

  if (compilerErrors.length > 0 || !story) {
    hasFailure = true;
    console.error(`[compile-ink] FAIL ${rel}:`);
    for (const err of compilerErrors) {
      console.error(`  ERROR: ${err}`);
    }
    for (const warn of compilerWarnings) {
      console.warn(`  WARN: ${warn}`);
    }
    continue;
  }

  if (compilerWarnings.length > 0) {
    hasFailure = true;
    console.error(`[compile-ink] FAIL ${rel} (warnings treated as errors in CI):`);
    for (const warn of compilerWarnings) {
      console.error(`  WARN: ${warn}`);
    }
    continue;
  }

  const outPath = path.join(path.dirname(inkPath), 'story.ink.json');
  const compiledJson = story.ToJson();
  // Validate serialized JSON parses cleanly
  JSON.parse(compiledJson);
  fs.writeFileSync(outPath, compiledJson, 'utf8');
  compiledCount += 1;
  console.log(`[compile-ink] OK ${rel} -> ${path.basename(outPath)} (${Buffer.byteLength(compiledJson, 'utf8')} B)`);
}

if (hasFailure) {
  process.exit(1);
}

console.log(`[compile-ink] PASS: Compiled ${compiledCount} Ink story file(s) with 0 errors and 0 warnings.`);
