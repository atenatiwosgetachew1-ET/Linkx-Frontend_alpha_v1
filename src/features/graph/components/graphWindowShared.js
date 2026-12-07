// Small helpers shared by GraphWindowBody and the hooks split out of it
// (useGraph*.js, 2026-12-07). Moved here unchanged.
import { useEffect, useState } from 'react';

import { snapFileName } from '../../chart/lib/chartSnaps.js';
import nbeLogoSvg from '../report/nbe_logo.svg?raw';

export const formatCount = (value) => Number(value || 0).toLocaleString();

// State kept in the window's graph store, so it survives the body remounting
// (docked <-> floating, docked tab switches). `restore` adjusts a kept value.
export const useWindowUiState = (store, key, initial, restore) => {
  const [value, setValue] = useState(() => {
    const kept = store.getUi(key, initial);
    return restore ? restore(kept) : kept;
  });
  useEffect(() => store.setUi(key, value), [store, key, value]);
  return [value, setValue];
};

// Loads whose alert auto-open has run (production __alertAutoScanDone): one
// per finished load, kept across remounts (a load is its status object).
export const ALERTS_AUTO_OPENED = new WeakSet();
export const PINNED_AUTO_OPENED = new WeakSet(); // the same for the Pinned Evidence card
export const COMBINED_AUTO_OPENED = new WeakSet(); // and for the Merged & Grouped card

// "LinkxGraph_<window title>_<yyyymmdd-hhmm>.pdf" (Print graph ▸ Download PDF).
export const graphPdfFileName = (windowTitle, now = new Date()) => snapFileName(windowTitle, '', now).replace(/^ChartSnap_/, 'LinkxGraph_').replace(/\.png$/, '.pdf');

// The NBE logo for the snap's frame header (the report's, as a data URL).
export const NBE_LOGO_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(nbeLogoSvg)}`;

export const describePartial = ({ received, expected, truncatedBy }) => (truncatedBy ? `the Service cut it (${truncatedBy.replace(/_/g, ' ')})${received && expected ? `: ${received.nodes.toLocaleString('en-GB')} of ${expected.nodes.toLocaleString('en-GB')} entities and ${received.edges.toLocaleString('en-GB')} of ${expected.edges.toLocaleString('en-GB')} links` : ''}` : received && expected
  ? `${received.nodes.toLocaleString('en-GB')} of ${expected.nodes.toLocaleString('en-GB')} entities and ${received.edges.toLocaleString('en-GB')} of ${expected.edges.toLocaleString('en-GB')} links came`
  : 'the last parts did not come');
