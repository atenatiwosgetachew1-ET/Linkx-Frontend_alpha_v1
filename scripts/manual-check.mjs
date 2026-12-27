// Checks the user manual against the code (owner, 2026-12-02 agreed;
// built 2026-12-24).   npm run manual:check   [-- --strict-labels]
//   1. Coverage: every window type, Settings, Configuration and right-panel
//      tab has a chapter that names it (front matter `windows:`), section
//      permissions exist, section ids are unique. Fails the command.
//   2. Labels: each **bold** label in the chapters is looked for in src/.
//      A label the code no longer contains usually means a renamed or
//      removed button. Reported only (bold also marks emphasis and values
//      the Service sends), unless --strict-labels.
//   3. Screenshots (only with --shots; needs the dev server): every shot
//      retaken into manual/.compare/ and compared with the manual's image
//      (scripts/manual-compare.mjs). Reported only, unless --strict-shots.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { readChapters } from '../src/shared/markdown/markdown.js';
import { MANUAL_KNOWN_GAPS, checkManualCoverage } from '../src/shared/manual/manualCoverage.js';
import { compareShots } from './manual-compare.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chaptersDir = join(root, 'manual', 'chapters');
const strictLabels = process.argv.includes('--strict-labels');
const files = readdirSync(chaptersDir).filter((name) => name.endsWith('.md')).sort();
const texts = files.map((name) => readFileSync(join(chaptersDir, name), 'utf8'));
const chapters = readChapters(texts);
let failed = false;

/* ── 1. Coverage ─────────────────────────────────────────────────────── */
const coverage = checkManualCoverage(chapters);
const missing = coverage.missing.filter((surface) => !MANUAL_KNOWN_GAPS.includes(surface));
const healed = MANUAL_KNOWN_GAPS.filter((surface) => !coverage.missing.includes(surface));
console.log('Coverage');
if (missing.length) { failed = true; console.log(`  No chapter names: ${missing.join(', ')}`); }
if (coverage.unknown.length) { failed = true; console.log(`  Named but not in the code: ${coverage.unknown.join(', ')}`); }
coverage.badRequires.forEach(({ chapter, section, permission }) => { failed = true; console.log(`  Unknown permission "${permission}" in ${chapter}${section ? ` #${section}` : ''}`); });
coverage.duplicateSections.forEach(({ chapter, section }) => { failed = true; console.log(`  Section id #${section} used twice in ${chapter}`); });
coverage.brokenLinks.forEach(({ chapter, href, text }) => { failed = true; console.log(`  Link "${text}" in ${chapter} goes nowhere: ${href}`); });
if (healed.length) { failed = true; console.log(`  No longer gaps, remove from MANUAL_KNOWN_GAPS: ${healed.join(', ')}`); }
if (MANUAL_KNOWN_GAPS.length) console.log(`  Known gaps, still to write: ${MANUAL_KNOWN_GAPS.join(', ')}`);
if (!failed) console.log('  Every window and tab has a chapter, and every link leads somewhere.');

/* ── 2. Labels ───────────────────────────────────────────────────────── */
// The app's own code, without tests and development-only code.
const sourceFiles = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) { if (name !== 'dev') walk(path); return; }
  if (/\.(jsx?|json)$/.test(name) && !/\.test\./.test(name)) sourceFiles.push(path);
});
walk(join(root, 'src'));
// Curly quotes and no-break spaces read as plain ones; case is ignored.
const tidy = (text) => text.replace(/[\u{2018}\u{2019}]/gu, "'").replace(/[\u{201C}\u{201D}]/gu, '"').replace(/\u{A0}/gu, ' ').toLowerCase();
const corpus = tidy(sourceFiles.map((path) => readFileSync(path, 'utf8')).join('\n'));
const lost = [];
files.forEach((name, index) => {
  texts[index].split('\n').forEach((line, at) => {
    for (const match of line.matchAll(/\*\*([^*]+)\*\*/g)) {
      // "Settings ▸ Preferences": each step on its own.
      match[1].split('▸').map((part) => part.trim()).forEach((label) => {
        if (!label || label.endsWith(':') || label.length < 2 || /^[\d\s.,%×x+-]+$/.test(label)) return;
        if (!corpus.includes(tidy(label))) lost.push({ file: name, line: at + 1, label });
      });
    }
  });
});
console.log(`\nLabels: ${lost.length} bold label(s) not found in src/${lost.length ? ' (check each: renamed, removed, or not a label)' : ''}`);
lost.forEach(({ file, line, label }) => console.log(`  manual/chapters/${file}:${line}  **${label}**`));
if (strictLabels && lost.length) failed = true;

/* ── 3. Screenshots ──────────────────────────────────────────────────── */
if (process.argv.includes('--shots')) {
  console.log('');
  const shots = await compareShots([], { strict: process.argv.includes('--strict-shots') });
  if (shots.failed) failed = true;
}

console.log(failed ? '\nmanual:check found problems.' : '\nmanual:check passed.');
process.exit(failed ? 1 : 0);
