// The manual's screenshot comparison (docs/manual-maintenance.md, built
// 2026-12-27): every shot is retaken into manual/.compare/shots/ (never over
// manual/images/), compared with the manual's image pixel by pixel, and
// reported: which images changed, by how much, and which chapter shows each.
// A side-by-side page is written to manual/.compare/report.html.
//   npm run dev                         (in another terminal; or MANUAL_BASE_URL=…)
//   npm run manual:compare              every shot
//   npm run manual:compare -- a b       only the shots named
//   npm run manual:check -- --shots     the same, after the other checks
// Reported only; --strict makes a changed image fail the command.
// Tiny differences are ignored: a pixel counts when a colour channel moved by
// more than 24 of 255, an image when over 0.5% of its pixels did (clock
// times and other small live parts of the demo).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const images = join(root, 'manual', 'images');
const work = join(root, 'manual', '.compare');
const fresh = join(work, 'shots');
const CHANNEL = 24;
const SHARE = 0.005;

const imageChapters = () => {
  const dir = join(root, 'manual', 'chapters');
  const uses = {};
  readdirSync(dir).filter((name) => name.endsWith('.md')).forEach((name) => {
    for (const match of readFileSync(join(dir, name), 'utf8').matchAll(/images\/([\w.-]+\.png)/g)) {
      (uses[match[1]] ||= new Set()).add(name.replace(/\.md$/, ''));
    }
  });
  return Object.fromEntries(Object.entries(uses).map(([file, set]) => [file, [...set].sort()]));
};

const dataUrl = (path) => `data:image/png;base64,${readFileSync(path).toString('base64')}`;

// In the headless browser's canvas: the share of pixels that differ, and a
// picture of where (changed pixels red over a faded copy of the new shot).
const comparePage = async (browser) => {
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  return async (before, after) => page.evaluate(async ({ before: a, after: b, channel }) => {
    const load = (src) => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
    const [x, y] = await Promise.all([load(a), load(b)]);
    if (x.width !== y.width || x.height !== y.height) return { share: 1, size: [x.width, x.height, y.width, y.height], diff: '' };
    const pixels = (img) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const context = canvas.getContext('2d');
      context.drawImage(img, 0, 0);
      return { canvas, context, data: context.getImageData(0, 0, img.width, img.height) };
    };
    const p = pixels(x); const q = pixels(y);
    const out = q.context.createImageData(y.width, y.height);
    let changed = 0;
    for (let i = 0; i < p.data.data.length; i += 4) {
      const moved = Math.abs(p.data.data[i] - q.data.data[i]) > channel
        || Math.abs(p.data.data[i + 1] - q.data.data[i + 1]) > channel
        || Math.abs(p.data.data[i + 2] - q.data.data[i + 2]) > channel;
      if (moved) { changed += 1; out.data.set([230, 30, 40, 255], i); }
      else {
        const grey = (q.data.data[i] + q.data.data[i + 1] + q.data.data[i + 2]) / 3;
        out.data.set([grey, grey, grey, 70], i);
      }
    }
    q.context.putImageData(out, 0, 0);
    return { share: changed / (x.width * x.height), diff: changed ? q.canvas.toDataURL('image/png') : '' };
  }, { before, after, channel: CHANNEL });
};

const html = (rows) => `<!doctype html><meta charset="utf-8"><title>Manual screenshots compared</title>
<style>body{font:14px system-ui;margin:24px;color:#1b2430}h2{margin:32px 0 6px;font-size:16px}p{margin:4px 0 10px;color:#4a5566}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.row figure{margin:0}.row img{width:100%;border:1px solid #c9d2dd}
figcaption{font-size:12px;color:#4a5566;margin-bottom:4px}</style>
<h1>Manual screenshots compared</h1><p>Manual image, new shot, and the pixels that differ (red). ${rows.length} image(s) changed.</p>
${rows.map((row) => `<h2>${row.file} · ${(row.share * 100).toFixed(1)}%</h2><p>Shown in: ${row.chapters.join(', ') || 'no chapter'}${row.size ? ` · size ${row.size[0]}×${row.size[1]} → ${row.size[2]}×${row.size[3]}` : ''}</p>
<div class="row"><figure><figcaption>In the manual</figcaption><img src="../images/${row.file}"></figure><figure><figcaption>Taken now</figcaption><img src="shots/${row.file}"></figure><figure><figcaption>Difference</figcaption>${row.diff ? `<img src="${row.diff}">` : '<p>Size changed</p>'}</figure></div>`).join('\n')}`;

export const compareShots = async (names = [], { strict = false } = {}) => {
  rmSync(fresh, { recursive: true, force: true });
  mkdirSync(fresh, { recursive: true });
  console.log('Screenshots: retaking into manual/.compare/shots/ …');
  const run = spawnSync(process.execPath, [join(root, 'scripts', 'manual-shots.mjs'), ...names], {
    cwd: root, env: { ...process.env, MANUAL_SHOTS_OUT: fresh }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
  });
  const failedShots = `${run.stdout}\n${run.stderr}`.split('\n').filter((line) => line.startsWith('✗')).map((line) => line.slice(2));
  if (/ERR_CONNECTION_REFUSED/.test(run.stderr) && !readdirSync(fresh).some((name) => name.endsWith('.png'))) {
    console.log('  The dev server is not running (npm run dev, port 7153): nothing compared.');
    return { failed: true };
  }
  const uses = imageChapters();
  const browser = await chromium.launch();
  const compare = await comparePage(browser);
  const changed = [];
  const fresh_ = readdirSync(fresh).filter((name) => name.endsWith('.png')).sort();
  let same = 0;
  for (const file of fresh_) {
    const kept = join(images, file);
    if (!existsSync(kept)) { changed.push({ file, share: 1, chapters: uses[file] || [], diff: '', fresh: true }); continue; }
    const result = await compare(dataUrl(kept), dataUrl(join(fresh, file)));
    if (result.share > SHARE) changed.push({ file, chapters: uses[file] || [], ...result });
    else same += 1;
  }
  await browser.close();
  changed.sort((a, b) => b.share - a.share);
  writeFileSync(join(work, 'report.html'), html(changed));
  const byHand = readdirSync(images).filter((name) => name.endsWith('.png') && !fresh_.includes(name) && !failedShots.includes(name.replace(/\.png$/, '')));
  console.log(`  ${fresh_.length} compared: ${same} unchanged, ${changed.length} changed${failedShots.length ? `, ${failedShots.length} could not be taken` : ''}.`);
  changed.forEach((row) => console.log(`  ${row.file}  ${row.fresh ? 'not in the manual yet' : `${(row.share * 100).toFixed(1)}% changed`}${row.size ? ' (size changed)' : ''}  · ${row.chapters.join(', ') || 'no chapter'}`));
  failedShots.forEach((line) => console.log(`  could not take: ${line}`));
  if (!names.length && byHand.length) console.log(`  Not compared (placed by hand, no shot): ${byHand.length} image(s).`);
  if (changed.length) console.log('  Side by side: manual/.compare/report.html. To keep a new shot: npm run manual:shots -- <name>.');
  return { failed: failedShots.length > 0 || (strict && changed.length > 0), changed };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const { failed } = await compareShots(args.filter((arg) => !arg.startsWith('--')), { strict: args.includes('--strict') });
  process.exit(failed ? 1 : 0);
}
