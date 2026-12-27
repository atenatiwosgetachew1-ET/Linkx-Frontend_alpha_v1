// Takes the user manual's screenshots (owner, 2026-12-01): the app in the dev
// server's demo mode (invented data only, src/dev/demo/), a fresh browser per
// shot, a fixed size, the NBE Daylight theme. One command retakes them all
// after UI changes:
//   npm run dev                 (in another terminal; or MANUAL_BASE_URL=…)
//   npm run manual:shots        every shot
//   npm run manual:shots -- welcome-workspace   only the shots named
// Each shot is saved as manual/images/<file>.png, the name a chapter uses.
// Shots are taken with docked windows (the app's default), except those marked `floating`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const BASE = process.env.MANUAL_BASE_URL || 'http://localhost:7153/';
// MANUAL_SHOTS_OUT: another folder (the screenshot comparison retakes into
// manual/.compare/, never over the manual's own images).
const out = process.env.MANUAL_SHOTS_OUT || join(dirname(fileURLToPath(import.meta.url)), '..', 'manual', 'images');
const VIEWPORT = { width: 1440, height: 900 };
const APP_PACKAGE_VERSION = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8')).version;

import { readdirSync } from 'node:fs';

import { changedEvidenceGraph, existingUsers, frontWindow, homeAtTop, launch, openEvidenceGraph, settingsTab, settle, sourceTo } from './manual-shots/helpers.mjs';

// The shot list. url: the demo's address part (role, sign-in); setup(page):
// what to click before the picture; clip: a part of the screen ({ selector }).
const SHOTS = [
  {
    file: 'welcome-sign-in',
    url: '?demo=analyst&signin',
    setup: async (page) => { await settle(page, 2500); },
  },
  {
    file: 'welcome-workspace',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 3000); },
  },
  {
    file: 'windows-floating',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await launch(page, 'Tasks');
      // Tasks smaller and aside, so Reports shows behind it.
      const tasks = page.locator('article.workspace_window', { hasText: 'Analysis tasks' }).first();
      const handle = tasks.locator('.workspace_window_resize_handle.is-bottom-right').first();
      const box = await handle.boundingBox();
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x - 380, box.y - 260, { steps: 8 });
        await page.mouse.up();
      }
      const bar = await tasks.locator('.workspace_window_header').first().boundingBox();
      if (bar) {
        await page.mouse.move(bar.x + 60, bar.y + 12);
        await page.mouse.down();
        await page.mouse.move(bar.x + 360, bar.y + 260, { steps: 10 });
        await page.mouse.up();
      }
      await settle(page, 800);
    },
  },
  {
    file: 'windows-docked',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await launch(page, 'Tasks');
      await launch(page, 'Switch to docked tabs');
    },
  },
  {
    file: 'windows-restore',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await launch(page, 'Tasks');
      await settle(page, 1500); // the workspace is kept a moment after each change
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByRole('dialog', { name: 'Restore your last workspace?' }).waitFor();
      await settle(page, 800);
    },
  },
  {
    file: 'lock-screen',
    url: '?demo=analyst',
    clock: true,
    setup: async (page) => {
      await settle(page, 2500);
      // An unsaved graph, so the lock screen lists what a sign-out would lose.
      await changedEvidenceGraph(page);
      // Past the demo's 15 minutes without activity.
      await page.clock.fastForward('16:00');
      await page.getByRole('dialog', { name: 'Workspace locked' }).waitFor();
      await settle(page, 800);
    },
  },
  ...['start', 'storage', 'dataframe', 'stream'].map((step) => ({
    file: `source-${step}`,
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await sourceTo(page, step); },
  })),
  {
    file: 'quick-panel',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const panel = page.getByRole('region', { name: 'Quick analysis' });
      await panel.getByText('Batch Source (1hr)').click();
      await panel.getByRole('button', { name: /Kafka Broker/ }).click();
      await page.mouse.move(1300, 880);
      await homeAtTop(page);
      await settle(page, 1000);
    },
  },
  {
    file: 'quick-running',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const panel = page.getByRole('region', { name: 'Quick analysis' });
      await panel.getByText('Batch Source (1hr)').click();
      await panel.getByRole('button', { name: /Kafka Broker/ }).click();
      await panel.getByRole('button', { name: /Analyze/ }).click();
      await page.mouse.move(1300, 880);
      await settle(page, 2900);
      await homeAtTop(page);
    },
  },
  {
    file: 'graph-window',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await openEvidenceGraph(page); },
  },
  {
    file: 'graph-timeline',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      const graph = frontWindow(page);
      await graph.getByRole('button', { name: 'Expand timeline' }).click().catch(() => {});
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'graph-cards',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      const graph = frontWindow(page);
      await graph.getByRole('button', { name: 'Expand Graph Alerts' }).click().catch(() => {});
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  ...[['table-window', 'Open as table'], ['chart-window', 'Open as chart']].map(([file, button]) => ({
    file,
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: button }).click();
      await page.mouse.move(1300, 880);
      await settle(page, 3500);
    },
  })),
  {
    file: 'tasks-window',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await launch(page, 'Tasks'); await settle(page, 1500); },
  },
  {
    file: 'reports-window',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await frontWindow(page).getByRole('tab', { name: /Service evidence/ }).first().click();
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'report-details',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').first().click();
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'analyst-note',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await launch(page, 'Analyst note'); await settle(page, 1000); },
  },
  {
    file: 'team-tasks',
    url: '?demo=manager',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await frontWindow(page).locator('.tasks_scope_owner select').selectOption('all');
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'users-existing',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await existingUsers(page); },
  },
  {
    file: 'users-privileges',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await existingUsers(page);
      await page.getByRole('button', { name: 'Edit demo.analyst' }).click();
      await settle(page, 800);
      const modify = page.getByRole('dialog', { name: 'Modify User' });
      await modify.getByRole('button', { name: 'Next' }).click();
      await settle(page, 800);
      await modify.getByRole('button', { name: /Privileges/ }).click();
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'users-domains',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await existingUsers(page);
      await page.getByRole('button', { name: 'Domain access of demo.analyst' }).click();
      await page.mouse.move(1300, 880);
      await settle(page, 1500);
    },
  },
  {
    file: 'service-accounts',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await settingsTab(page, 'Service Accounts'); },
  },
  {
    file: 'configuration-system',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await launch(page, 'Configuration'); await settle(page, 1500); },
  },
  {
    file: 'configuration-domains',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Configuration');
      await frontWindow(page).getByRole('button', { name: /^Domains/ }).first().click();
      await page.mouse.move(1300, 880);
      await settle(page, 2000);
    },
  },
  {
    file: 'libraries-rules',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await launch(page, 'Libraries'); await settle(page, 1500); },
  },
  {
    file: 'preferences',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Settings');
      await page.getByRole('button', { name: /^Preferences/ }).first().click();
      await settle(page, 1200);
    },
  },
];

// More shots, one file per chapter group: scripts/manual-shots/<group>.mjs.
const groupDir = join(dirname(fileURLToPath(import.meta.url)), 'manual-shots');
for (const name of readdirSync(groupDir).filter((file) => file.endsWith('.mjs') && file !== 'helpers.mjs').sort()) {
  const { default: more } = await import(join(groupDir, name));
  for (const shot of more) {
    const at = SHOTS.findIndex((known) => known.file === shot.file);
    if (at >= 0) SHOTS[at] = shot; else SHOTS.push(shot);
  }
}

// MANUAL_SHOTS_LIST=1: print the shot names, one per line, and stop.
if (process.env.MANUAL_SHOTS_LIST) {
  console.log(SHOTS.map((shot) => shot.file).join('\n'));
  process.exit(0);
}
const only = process.argv.slice(2);
const chosen = only.length ? SHOTS.filter((shot) => only.includes(shot.file)) : SHOTS;
if (!chosen.length) {
  console.error(`No such shot. Known: ${SHOTS.map((shot) => shot.file).join(', ')}`);
  process.exit(1);
}

// Pixel density (owner, 2026-12-03): every shot at twice the pixels, same
// layout, for sharper images (sizes.json keeps their display size).
// MANUAL_SCALE=1 takes one at the old density.
const SCALE = Math.min(3, Math.max(1, Number(process.env.MANUAL_SCALE) || 2));

// sizes.json beside the images: the display size (CSS pixels) of each image
// taken at a density above 1, so Help, the web manual and the PDF show it at
// its normal size, only sharper. Images not listed show at their own size.
const sizesFile = join(out, 'sizes.json');
const sizes = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : {};
const recordSize = (path, name) => {
  const buffer = readFileSync(path);
  if (SCALE > 1) sizes[name] = [Math.round(buffer.readUInt32BE(16) / SCALE), Math.round(buffer.readUInt32BE(20) / SCALE)];
  else delete sizes[name];
};

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const failures = [];
for (const shot of chosen) {
  const context = await browser.newContext({ viewport: shot.viewport || VIEWPORT, deviceScaleFactor: SCALE, reducedMotion: 'reduce' });
  const page = await context.newPage();
  // Every shot is a fresh browser, so a first arrival: the guided tour would
  // cover it. Kept away, unless a shot shows the tour itself.
  if (!shot.tour) await page.addInitScript(() => { window.__LINKX_NO_TOUR__ = true; });
  // The release announcement (What's new, since v1.2.0) would cover it too:
  // every release reads as seen, except in the shot of the announcement.
  if (!/release-preview/.test(shot.url)) {
    // Since 2026-12-26 the seen releases are one list per account
    // (linkx.release.seen.v1|<owner>); the old per-version keys still read as seen.
    await page.addInitScript((seen) => {
      const read = Storage.prototype.getItem;
      Storage.prototype.getItem = function getItem(key) {
        if (String(key).startsWith('linkx_release_seen:')) return '1';
        if (String(key).startsWith('linkx.release.seen.v1|')) return JSON.stringify(seen);
        return read.call(this, key);
      };
    }, [APP_PACKAGE_VERSION, 'dev']);
  }
  // Tooltips that show by themselves now and then (the run-settings note,
  // the run-going signal) would land in a picture by chance: kept out,
  // unless a shot is about them (shot.announce).
  if (!shot.announce) {
    await page.addInitScript(() => {
      window.addEventListener('linkx:tooltip-announce', (event) => event.stopImmediatePropagation(), { capture: true });
    });
  }
  // A shot that needs time to pass (the idle lock) runs on a clock it moves.
  if (shot.clock) await page.clock.install();
  const unanswered = new Set();
  page.on('console', (message) => {
    const match = message.text().match(/^\[demo\] no answer for (.+)$/);
    if (match) unanswered.add(match[1]);
  });
  try {
    await page.goto(new URL(shot.url, BASE).toString(), { waitUntil: 'networkidle', timeout: 60000 });
    // Docked, so each window has the room its screen is made for (owner,
    // 2026-12-01); the Windows chapter's floating shots are made floating
    // (docked is the app's default since 2026-12-04).
    if (!shot.url.includes('signin')) {
      const name = shot.floating ? 'Switch to floating windows' : 'Switch to docked tabs';
      const toggle = page.getByRole('navigation', { name: 'Workspace launcher' }).getByRole('button', { name, exact: true });
      if (await toggle.count()) {
        await toggle.first().click();
        await page.mouse.move(1300, 880);
      }
    }
    await shot.setup?.(page);
    const path = join(out, `${shot.file}.png`);
    if (shot.clip?.selector) await page.locator(shot.clip.selector).first().screenshot({ path });
    else await page.screenshot({ path });
    recordSize(path, `${shot.file}.png`);
    console.log(`✓ ${shot.file}${unanswered.size ? `  (demo had no answer for: ${[...unanswered].join(', ')})` : ''}`);
  } catch (error) {
    failures.push(shot.file);
    console.error(`✗ ${shot.file}: ${String(error.message).split('\n')[0]}`);
  }
  await context.close();
}
await browser.close();
writeFileSync(sizesFile, `${JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 2)}\n`);
if (failures.length) process.exit(1);
