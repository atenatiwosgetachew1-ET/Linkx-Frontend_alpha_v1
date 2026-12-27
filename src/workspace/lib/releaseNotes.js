/* global __LINKX_RELEASE_NOTES__, __LINKX_NEXT_RELEASE_NOTES__ */
import { APP_VERSION } from '../../shared/appVersion.js';

export const NEXT_RELEASE_VERSION = '1.2.0';

export const RELEASE_NOTES = {
  '1.1.3': {
    summary: 'Settings now protect sealed style customizations.',
  },
  [NEXT_RELEASE_VERSION]: {
    announce: true,
    summary: 'Fullscreen Presentation boards, new graph layouts, and faster large-graph navigation.',
    sections: [
      {
        heading: 'Presentation boards',
        items: [
          'Show Graph, Chart, and Table windows together in resizable fullscreen grids of up to nine panes.',
          'Save a named board, lock its controls, and focus a pane for a closer look.',
          'Refresh live sources on a schedule and open analysis alerts to find the affected entities.',
        ],
      },
      {
        heading: 'Graph layout and editing',
        items: [
          'Use Timeline, Minimize crossed links, entity spacing, and link routing to organize the graph.',
          'Apply layouts to selected entities and move related entities together in a Group Frame.',
          'Use grid snapping, alignment, and keyboard shortcuts to arrange and copy entities. Drag a link between entities to open its label and styling controls.',
        ],
      },
      {
        heading: 'Inspect and save your work',
        items: [
          'Explore neighbours in Info ▸ Overview, add typed properties to entities, and import property values from CSV or Excel.',
          'Add shapes, images, and dated event frames. Explore mapped entities with the Geo location halo.',
          'Save a loaded graph from a running analysis to My graphs as a snapshot of its current results.',
        ],
      },
      {
        heading: 'Drawing and themes',
        items: [
          'Pan and zoom more smoothly on graphs with many links. The timeline player has a lighter panel and a clearer divider.',
          'NBE Darknight pairs the navy and gold accents with dark surfaces. NBE Daylight notifications have a more opaque background.',
        ],
      },
    ],
  },
};

const buildNotes = typeof __LINKX_RELEASE_NOTES__ === 'undefined' ? null : __LINKX_RELEASE_NOTES__;
// Development only: the CHANGELOG's "## Unreleased" section, as the next
// release will announce it (null in a production build).
const nextNotes = typeof __LINKX_NEXT_RELEASE_NOTES__ === 'undefined' ? null : __LINKX_NEXT_RELEASE_NOTES__;
export const nextReleasePreview = () => nextNotes;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// The What's new popup's pill (owner, 2026-12-27): the version and its release
// date only, never the notes' text. "Version 1.2.3 · Released 27 December 2026".
export const releaseStamp = (version, date = '') => {
  const [year, month, day] = String(date).split('-').map(Number);
  const when = year && month >= 1 && month <= 12 && day ? `${day} ${MONTHS[month - 1]} ${year}` : '';
  return [`Version ${version}`, when && `Released ${when}`].filter(Boolean).join(' · ');
};
const unavailableNotes = { summary: 'Release details are unavailable for this build.', sections: [] };

export function releaseNotesFor(version) {
  if (Object.hasOwn(RELEASE_NOTES, version)) return RELEASE_NOTES[version];
  return (version === APP_VERSION ? buildNotes : null) ?? unavailableNotes;
}

// The versions each account has seen announced, newest few only, under the
// usual per-user key (`linkx.release.seen.v1|<owner>`, preferenceOwner.js), so
// an owner who falls out of the newest 20 is cleaned with the rest (coverage
// D gap 18, 2026-12-26). A rollback keeps the newer version's mark, so
// returning to it does not show it again.
// Before: one key per version per account, never removed
// (`linkx_release_seen:<version>:<owner>` = "1"); taken over once, then removed.
export const RELEASE_SEEN_BASE = 'linkx.release.seen.v1';
const LEGACY_PREFIX = 'linkx_release_seen:';
export const RELEASE_SEEN_KEEP = 5;
const seenThisVisit = new Set();

const seenKey = (owner) => `${RELEASE_SEEN_BASE}|${owner}`;

// Newest first, by the numbers in the version ("1.10.0" after "1.9.2").
const byNewest = (a, b) => {
  const pa = String(a).split(/[.-]/).map((part) => Number.parseInt(part, 10) || 0);
  const pb = String(b).split(/[.-]/).map((part) => Number.parseInt(part, 10) || 0);
  for (let index = 0; index < Math.max(pa.length, pb.length); index += 1) {
    const diff = (pb[index] || 0) - (pa[index] || 0);
    if (diff) return diff;
  }
  return 0;
};
const keepNewest = (versions) => [...new Set(versions.filter((item) => typeof item === 'string' && item).map((item) => item.slice(0, 40)))].sort(byNewest).slice(0, RELEASE_SEEN_KEEP);

const readSeen = (owner) => {
  try {
    const value = JSON.parse(localStorage.getItem(seenKey(owner)) || '[]');
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
};
const writeSeen = (owner, versions) => {
  try { localStorage.setItem(seenKey(owner), JSON.stringify(keepNewest(versions))); } catch { /* kept for this visit */ }
};

// The old one-key-per-version marks, every account's, become the new lists.
let legacyTaken = false;
const takeLegacyMarks = () => {
  if (legacyTaken) return;
  legacyTaken = true;
  try {
    const found = {};
    const keys = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(LEGACY_PREFIX)) continue;
      keys.push(key);
      // <version>:<owner>, the version perhaps "preview:<version>" (dev).
      const rest = key.slice(LEGACY_PREFIX.length);
      const preview = rest.startsWith('preview:') ? 'preview:' : '';
      const body = rest.slice(preview.length);
      const cut = body.indexOf(':');
      if (cut <= 0 || localStorage.getItem(key) !== '1') continue;
      const who = body.slice(cut + 1);
      if (who) (found[who] ||= []).push(preview + body.slice(0, cut));
    }
    Object.entries(found).forEach(([who, versions]) => writeSeen(who, [...readSeen(who), ...versions]));
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing to take over.
  }
};

export function hasSeenRelease(version, owner) {
  if (seenThisVisit.has(`${version}|${owner}`)) return true;
  takeLegacyMarks();
  return readSeen(owner).includes(version);
}

export function markReleaseSeen(version, owner) {
  seenThisVisit.add(`${version}|${owner}`);
  takeLegacyMarks();
  writeSeen(owner, [version, ...readSeen(owner)]);
}

// Tests only: the old marks are looked for again.
export const resetReleaseSeenForTests = () => {
  legacyTaken = false;
  seenThisVisit.clear();
};
