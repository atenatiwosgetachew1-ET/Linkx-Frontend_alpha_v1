import { SCHEMA_NAMES } from '../../features/chart/lib/chartColors.js';
import { LAYOUT_TYPES } from '../../features/graph/lib/graphSettings.js';
import { canPresentWindow, getWindowLimitBlock, WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';
import { buildWorkspaceCopy, companionStateOf, GRAPH_CONTENT } from './workspaceCopy.js';

export const PRESENTATION_GRID_SIZES = [[2, 1], [2, 2], [3, 2], [3, 3]];
const MAX_PANES = 9;
const { GRAPH, CHART } = WORKSPACE_WINDOW_TYPES;
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const linkField = (type) => type === CHART ? 'chartGraph' : 'tableGraph';
const stateField = (type) => type === CHART ? 'chartState' : 'tableState';
const BOARD_PREFIX = 'linkx.presentation.v1.';
const storageKey = (owner, domain) => `${BOARD_PREFIX}${encodeURIComponent(owner)}.${encodeURIComponent(domain)}`;

// One saved board per account and domain, in this browser. Kept: the newest
// few only (owner, 2026-12-26), as other per-user values are
// (preferenceOwner.js keeps the newest 20 owners): when one more is saved or
// opened, the least recently used boards beyond the cap are removed. Nothing
// is removed at sign-out, like the other preferences. The index holds key
// names and times only; boards from before the index count as the oldest.
export const PRESENTATION_BOARDS_INDEX_KEY = 'linkx.presentation.boards.v1';
export const PRESENTATION_BOARDS_MAX = 20;

function touchBoard(key) {
  try {
    const value = JSON.parse(localStorage.getItem(PRESENTATION_BOARDS_INDEX_KEY) || '{}');
    const index = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const all = { [key]: Date.now() };
    for (let position = 0; position < localStorage.length; position += 1) {
      const stored = localStorage.key(position);
      if (stored?.startsWith(BOARD_PREFIX) && stored !== key) all[stored] = Number(index[stored]) || 0;
    }
    const sorted = Object.entries(all).sort((a, b) => b[1] - a[1]);
    sorted.slice(PRESENTATION_BOARDS_MAX).forEach(([dropped]) => localStorage.removeItem(dropped));
    localStorage.setItem(PRESENTATION_BOARDS_INDEX_KEY, JSON.stringify(Object.fromEntries(sorted.slice(0, PRESENTATION_BOARDS_MAX))));
  } catch {
    // Storage refused: nothing to keep or remove.
  }
}

function cleanTracks(tracks, count) {
  if (!Array.isArray(tracks) || tracks.length !== count || tracks.some((size) => !Number.isFinite(size) || size <= 0 || size > 1)) return null;
  const sum = tracks.reduce((total, size) => total + size, 0);
  return tracks.map((size) => size / sum);
}

function cleanBoard(input) {
  const name = text(input?.name, 80);
  const id = text(input?.id, 80);
  const preset = input?.preset;
  if (!name || !/^[a-zA-Z0-9-]+$/.test(id) || !Number.isInteger(preset) || !PRESENTATION_GRID_SIZES[preset]) return null;
  const tracks = Object.fromEntries(PRESENTATION_GRID_SIZES.flatMap(([columns, rows], index) => {
    const entry = input.tracks?.[index];
    const widths = cleanTracks(entry?.widths, columns);
    const heights = cleanTracks(entry?.heights, rows);
    return widths && heights ? [[index, { widths, heights }]] : [];
  }));
  const slots = Array.from({ length: MAX_PANES }, (_, index) => {
    const slot = input.slots?.[index];
    const title = text(slot?.title, 120);
    if (!title) return null;
    return {
      title,
      windowId: text(slot.windowId, 60),
      options: {
        interactivity: slot.options?.interactivity !== false,
        ...(LAYOUT_TYPES.includes(slot.options?.layout) ? { layout: slot.options.layout } : {}),
        colorSchema: SCHEMA_NAMES.includes(slot.options?.colorSchema) ? slot.options.colorSchema : '',
      },
    };
  });
  const rawWindows = Array.isArray(input.windows) ? input.windows.filter(Boolean) : [];
  const windows = buildWorkspaceCopy({ windows: rawWindows }).windows.filter(canPresentWindow).map((item) => ({
    ...item,
    createdAt: text(rawWindows.find((raw) => raw.id === item.id)?.createdAt, 40),
  }));
  return { id, name, preset, tracks, slots, windows };
}

export function readPresentationBoard(owner, domain) {
  try {
    const key = storageKey(owner, domain);
    const board = cleanBoard(JSON.parse(localStorage.getItem(key) || 'null'));
    if (board) touchBoard(key);
    return board;
  } catch {
    return null;
  }
}

export function savePresentationBoard(owner, domain, draft) {
  const board = cleanBoard(draft);
  if (!board) return null;
  try {
    const key = storageKey(owner, domain);
    localStorage.setItem(key, JSON.stringify(board));
    touchBoard(key);
    return board;
  } catch {
    return null;
  }
}

export function capturePresentationWindows(slots, windows) {
  const ids = new Set(slots.map((slot) => slot?.windowId).filter(Boolean));
  windows.forEach((item) => {
    if (ids.has(item.id) && item.type !== GRAPH) ids.add(item.metadata?.[linkField(item.type)]);
  });
  return windows.filter((item) => ids.has(item.id) && canPresentWindow(item));
}

export function restorePresentationAssignments(board, windows, openWindow) {
  const available = [...windows];
  const savedById = new Map(board.windows.map((item) => [item.id, item]));
  const windowIndices = new Map(board.windows.map((item, index) => [item.id, index]));
  const resolved = new Map();

  const restore = (savedId) => {
    if (resolved.has(savedId)) return resolved.get(savedId);
    const saved = savedById.get(savedId);
    if (!saved) return '';
    const isGraph = saved.type === GRAPH;
    const linkedId = isGraph ? '' : restoreGraph(saved.metadata?.[linkField(saved.type)]);
    const existingId = `board-${board.id.slice(0, 40)}-${windowIndices.get(savedId)}`;
    const match = available.find((item) => item.type === saved.type
      && (item.id === existingId || (item.id === savedId && (
        (saved.createdAt && item.createdAt === saved.createdAt)
        || (isGraph && saved.graph === GRAPH_CONTENT.RUN && item.metadata?.graphTaskId === saved.metadata?.graphTaskId)
        || (isGraph && saved.graph === GRAPH_CONTENT.EVIDENCE && item.metadata?.evidence?.traceId === saved.metadata?.evidence?.traceId)
        || (!isGraph && linkedId && item.metadata?.[linkField(saved.type)] === linkedId
          && JSON.stringify(companionStateOf(saved.type, item.metadata?.[stateField(saved.type)]))
            === JSON.stringify(companionStateOf(saved.type, saved.metadata?.[stateField(saved.type)])))
      )))
      && (isGraph || (linkedId && item.metadata?.[linkField(saved.type)] === linkedId)));
    let id = match?.id || '';
    const metadata = { ...saved.metadata };
    if (isGraph && ![GRAPH_CONTENT.RUN, GRAPH_CONTENT.EVIDENCE].includes(saved.graph)) {
      resolved.set(savedId, id);
      return id;
    }
    if (!isGraph) metadata[linkField(saved.type)] = linkedId;
    if (!id && (isGraph || linkedId) && !available.some((item) => item.id === existingId)
      && !getWindowLimitBlock(available, saved.type)
      && openWindow(saved.type, {
        id: existingId,
        customTitle: saved.customTitle || board.slots.find((slot) => slot?.windowId === savedId)?.title,
        metadata,
      })) {
      id = existingId;
      available.push({ id, type: saved.type });
    }
    resolved.set(savedId, id);
    return id;
  };
  const restoreGraph = (id) => savedById.get(id)?.type === GRAPH ? restore(id) : '';

  return Object.fromEntries(board.slots.map((slot, index) => [index, slot ? restore(slot.windowId) : '']));
}
