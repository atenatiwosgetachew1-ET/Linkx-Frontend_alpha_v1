// What an analyst made on a graph that is not on a node or a link, so it can
// travel with the graph (owner decision 2026-12-03): in the JSON file
// (`linkx.analyst`) and in an evidence version (`view.analyst`; the Service
// keeps it as sent, B-66 answered 2026-12-03).
//
//   pins        the pinned evidence that is in this graph
//               [{ type: 'node' | 'edge', id, pinnedAt }], at most MAX_PINNED_EVIDENCE
//   savedViews  this graph's saved views (lib/savedViews.js records), at most
//               MAX_SAVED_VIEWS: places in the graph worth showing someone
//
// On the device both stay where they were (pinnedEvidence.js, savedViews.js);
// this only copies them out and back in.

import { MAX_PINNED_EVIDENCE, edgeKeyForPinned, evidenceItems, getPinnedEvidence, pinEvidence, pinnedInGraph } from './pinnedEvidence.js';
import { MAX_SAVED_VIEWS, graphScope, savedViewsFor, storeSavedView } from './savedViews.js';
import { sanitizeItem } from './graphFile.js';

const isObject = (value) => value != null && typeof value === 'object' && !Array.isArray(value);
const text = (value, max) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, max) : '');

// Whatever came from a file or the Service -> { pins, savedViews }, plain
// and bounded (a file is untrusted; sanitizeItem drops prototype keys and
// cuts depth and length).
export const readAnalystWork = (value) => {
  const source = isObject(value) ? value : {};
  const seen = new Set();
  const pins = (Array.isArray(source.pins) ? source.pins : [])
    .map((pin) => (isObject(pin) && (pin.type === 'node' || pin.type === 'edge') ? { type: pin.type, id: text(pin.id, 512), pinnedAt: text(pin.pinnedAt, 40) } : null))
    .filter((pin) => pin && pin.id && !seen.has(`${pin.type}:${pin.id}`) && seen.add(`${pin.type}:${pin.id}`))
    .slice(0, MAX_PINNED_EVIDENCE);
  const names = new Set();
  const savedViews = (Array.isArray(source.savedViews) ? source.savedViews : [])
    .filter(isObject)
    .map((view) => ({ ...sanitizeItem(view), name: text(view.name, 120) }))
    .filter((view) => view.name && !names.has(view.name) && names.add(view.name))
    .slice(0, MAX_SAVED_VIEWS);
  return { pins, savedViews };
};

export const hasAnalystWork = (work) => Boolean(work?.pins?.length || work?.savedViews?.length);

// From the device, for this graph. within: only pins on these elements
// ({ nodeIds: Set, edgeKeys: Set }; the JSON file holds what is drawn).
export const collectAnalystWork = (graph, within = null) => {
  const pins = getPinnedEvidence()
    .filter((item) => {
      if (item.type === 'node') return graph.hasNode(item.id) && (!within || within.nodeIds.has(item.id));
      const key = edgeKeyForPinned(graph, item.id);
      return Boolean(key) && (!within || within.edgeKeys.has(key));
    })
    .map((item) => ({ type: item.type, id: item.id, pinnedAt: item.pinnedAt || '' }));
  // Without the device's own scope id: the reader files them under its graph.
  const savedViews = savedViewsFor(graphScope(graph)).map((view) => {
    const copy = { ...view };
    delete copy.scopeId;
    return copy;
  });
  return { pins, savedViews };
};

// A short text that changes when this graph's pins or saved views do (the
// evidence window's "changed since saved").
export const analystWorkSignature = (graph) => {
  const work = collectAnalystWork(graph);
  return `${work.pins.map((pin) => `${pin.type}:${pin.id}`).sort().join(',')}|${work.savedViews.map((view) => view.name).sort().join(',')}`;
};

// Onto the device, for the graph as it is now: pins for what is in it
// (already pinned ones stay), and the views under this graph's scope (a view
// the analyst already has under the same name is kept, not replaced).
// -> { pins, views } added
export const applyAnalystWork = (graph, value, runRemarkText = '') => {
  const work = readAnalystWork(value);
  const targets = pinnedInGraph(graph, work.pins);
  const pins = targets.nodes.length || targets.edges.length
    ? pinEvidence(evidenceItems(graph, { nodeIds: targets.nodes, edgeKeys: targets.edges }), runRemarkText)
    : 0;
  const scope = graphScope(graph);
  const mine = new Set(savedViewsFor(scope).map((view) => String(view.name || '')));
  let views = 0;
  // Oldest first, so the newest ends on top, as they were.
  [...work.savedViews].reverse().forEach((view) => {
    if (mine.has(view.name) || mine.size >= MAX_SAVED_VIEWS) return;
    if (storeSavedView(scope, view)) {
      mine.add(view.name);
      views += 1;
    }
  });
  return { pins, views };
};
