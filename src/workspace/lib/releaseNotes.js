/* global __LINKX_RELEASE_NOTES__ */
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
const unavailableNotes = { summary: 'Release details are unavailable for this build.', sections: [] };

export function releaseNotesFor(version) {
  if (Object.hasOwn(RELEASE_NOTES, version)) return RELEASE_NOTES[version];
  return (version === APP_VERSION ? buildNotes : null) ?? unavailableNotes;
}

// Keep one flag per announced version and account. A rollback leaves the flag
// for the newer version intact, so returning to it does not show it again.
const seenKey = (version, owner) => `linkx_release_seen:${version}:${owner}`;
const seenThisVisit = new Set();

export function hasSeenRelease(version, owner) {
  const key = seenKey(version, owner);
  if (seenThisVisit.has(key)) return true;
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}

export function markReleaseSeen(version, owner) {
  const key = seenKey(version, owner);
  seenThisVisit.add(key);
  try { localStorage.setItem(key, '1'); } catch { /* Dismissal still lasts for this visit. */ }
}
