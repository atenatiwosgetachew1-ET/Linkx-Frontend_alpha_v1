// Production right-click menu (graphs_basic.html GB:2096 "oncontext"), item
// for item and in the same order. Items whose feature has not been ported
// yet are listed but unavailable, with the slice that brings them, so the
// menu already shows everything production offers.
//
// contextMenuItems({ kind, nodeId, selection, ... }) -> { header?, items }
//   kind: 'canvas' | 'node' | 'edge'
//   items: [{ action, label, enabled, pending? }]  (pending: why not yet)
//          or groups { group, label, items: [...], enabled, pending? }
//          shown as submenus (see CANVAS_GROUPS).

import { ARRANGE_ACTIONS, arrangeMin } from './graphArrange.js';
import { AREA_ACTIONS, AREA_MENU_ACTIONS, AREA_TYPES } from './graphAreas.js';

const ARRANGE_KEYS = Object.keys(ARRANGE_ACTIONS);

// Link Nodes: the action -> the direction lib/graphStore.js linkNodes takes.
export const LINK_DIRECTIONS = { link: 'to', link_back: 'from', link_both: 'both' };
const LINK_ACTIONS = Object.keys(LINK_DIRECTIONS);

const PENDING = {
  analysis: 'Coming with the analysis tools.',
  review: 'Coming with alerts, pinned evidence and saved views.',
  editing: 'Coming with graph editing.',
};

// Which slice brings each action (docs/graph-chart-plan.md §4).
const ACTION_PHASE = {
  paste: 'editing',
  add_node: 'editing',
  add_label: 'editing',
  add_comment_box: 'editing',
  add_text_block: 'editing',
  add_event_frame: 'editing',
  add_theme_line: 'editing',
  add_ole_object: 'editing',
  copy: 'editing',
  delete: 'editing',
  ungroup: 'editing',
  unlink: 'editing',
  unlinks: 'editing',
  link: 'editing',
  group: 'editing',
  merge_nodes: 'editing',
  bring_to_front: 'editing',
  toggle_edge_bundling: 'editing',
  configure_edge_bundling: 'editing',
  visual_degree: 'analysis',
  visual_property: 'analysis',
  filter_elements: 'analysis',
  path_finder: 'analysis',
  find_all_paths: 'analysis',
  link_traversal: 'analysis',
  cut_points: 'analysis',
  clear_path: 'analysis',
  apply_community_detection: 'analysis',
  save_view: 'review',
  load_view: 'review',
  toggle_alert_rules: 'review',
  configure_alert_rules: 'review',
  run_alert_scan: 'review',
  show_pinned_evidence: 'review',
  clear_pinned_evidence: 'review',
  pin_evidence: 'review',
  unpin_evidence: 'review',
};

// Actions this build can run. Grows slice by slice.
export const AVAILABLE_ACTIONS = new Set([
  'expand_neighborhood', 'collapse_neighborhood',
  // G2.3 analysis tools
  'path_finder', 'find_all_paths', 'link_traversal', 'cut_points', 'clear_path',
  'apply_community_detection', 'visual_degree', 'visual_property', 'filter_elements', 'reset_node_styles',
  // G2.4 alerts
  'toggle_alert_rules', 'configure_alert_rules', 'run_alert_scan',
  // G2.4 pinned evidence
  'pin_evidence', 'unpin_evidence', 'show_pinned_evidence', 'clear_pinned_evidence',
  // G2.4 saved views
  'save_view', 'load_view', 'remove_saved_views',
  // G3.1 graph editing
  'add_node', 'delete', 'link', 'link_back', 'link_both', 'unlink', 'unlinks', 'copy', 'paste', 'bring_to_front',
  // G3.3 annotations
  'add_label', 'add_comment_box', 'add_text_block', 'add_event_frame', 'add_theme_line', 'add_ole_object',
  // Shapes and images (lib/graphAreas.js)
  ...AREA_ACTIONS, ...AREA_MENU_ACTIONS,
  // G3.4 group / merge
  'group', 'ungroup', 'merge_nodes', 'add_group_frame', 'rename_group_frame', 'select_group_members', 'remove_group_frame',
  // Alignment and Spacing of a selection (lib/graphArrange.js)
  ...Object.keys(ARRANGE_ACTIONS),
  // G3.5 edge bundling
  'toggle_edge_bundling', 'configure_edge_bundling',
  // G3.6 selection tools (after i2 Analyst's Notebook; not in production)
  'select_all', 'invert_selection', 'select_by_type', 'select_by_property', 'select_link_ends', 'show_hidden',
  'select_linked', 'select_same_type', 'hide_selected',
  // Link aggregation (G3.5 i2 #2).
  'expand_links', 'collapse_links',
  // Network measures (G3.5 i2 #3).
  'measure_betweenness', 'measure_closeness', 'measure_eigenvector',
  // Conditional formatting (G3.5 i2 #4).
  'conditional_formatting',
  // Table window (G3.5 i2 #5).
  // The graph's companion windows (twins: wherever one is offered, so is the
  // other; analyst decision 2026-11-18).
  'show_in_table', 'show_in_chart',
  // Another Table / Chart window beside those open (analyst decision
  // 2026-11-19), within the window limit.
  'new_table', 'new_chart',
]);

// What changes the graph, its styles, its settings or what is kept with
// it, and what takes its data out (copy): not offered to an account that
// may only view graphs (no graph:create; the Viewer role). Viewing stays:
// selecting, hiding / showing, expanding, paths, traversal, cut points,
// alert scans, Table / Chart, saved views loaded.
export const READ_ONLY_BLOCKED = new Set([
  'paste', 'add_node', 'add_label', 'add_comment_box', 'add_text_block', 'add_event_frame', 'add_theme_line', 'add_ole_object',
  'delete', 'link', 'link_back', 'link_both', 'unlink', 'unlinks', 'group', 'ungroup', 'merge_nodes', 'bring_to_front',
  'add_group_frame', 'rename_group_frame', 'remove_group_frame',
  'visual_degree', 'visual_property', 'measure_betweenness', 'measure_closeness', 'measure_eigenvector',
  'conditional_formatting', 'apply_community_detection', 'reset_node_styles',
  'configure_alert_rules', 'configure_edge_bundling', 'toggle_alert_rules', 'toggle_edge_bundling', 'copy',
  'pin_evidence', 'unpin_evidence', 'clear_pinned_evidence', 'save_view', 'remove_saved_views',
  ...Object.keys(ARRANGE_ACTIONS),
  ...AREA_ACTIONS, ...AREA_MENU_ACTIONS,
]);
export const READ_ONLY_HINT = 'Your account can view this graph, not change or export it.';

// Why an item is greyed (owner, 2026-12-24: every greyed item says why, as
// the manual promises). Each disabled item below carries one of these.
export const MENU_HINTS = Object.freeze({
  nothingDrawn: 'Nothing is drawn yet.',
  twoNodes: 'Select at least 2 nodes first.',
  oneNode: 'Select a node first.',
  oneLink: 'Select a link first.',
  exactlyTwo: 'Select exactly 2 nodes.',
  noneHidden: 'No node is hidden in this view.',
  measure: (needed) => `Needs at least ${needed} drawn nodes.`,
  rulesOff: 'Alert rules are off: choose Enable Alert Rules first.',
  nothingPinned: 'Nothing is pinned on this device.',
  allPinned: 'Already pinned.',
  nonePinned: 'Not pinned.',
  frameTimeline: 'Group frames are not drawn on the Timeline layout.',
  frameMembers: 'Select at least 2 shown entities (frames do not count).',
});

// hint: why a disabled item is disabled (its tooltip). readOnly: the
// account may only view (READ_ONLY_BLOCKED items are unavailable).
let readOnlyMenu = false;
const item = (action, label, { disabled = false, hint = '' } = {}) => {
  const ported = AVAILABLE_ACTIONS.has(action);
  const blocked = readOnlyMenu && READ_ONLY_BLOCKED.has(action);
  return {
    action,
    label,
    enabled: ported && !disabled && !blocked,
    ...(ported ? {} : { pending: PENDING[ACTION_PHASE[action]] || PENDING.analysis }),
    ...(ported && blocked ? { hint: READ_ONLY_HINT } : ported && disabled && hint ? { hint } : {}),
  };
};

// Production edge information block (edge right-click).
// aggregate (link aggregation): { count, total, totalKey, forward, backward,
// mode, expanded } of the pair the link belongs to.
export const edgeMenuHeader = (edge = {}, { isCdr = false, aggregate = null } = {}) => ({
  title: aggregate && !aggregate.expanded ? `Aggregated Links (${aggregate.count})` : 'Edge Information',
  rows: [
    ...(aggregate && !aggregate.expanded ? [
      ['Links', String(aggregate.count)],
      ...(aggregate.mode === 'combined' ? [['Directions', `${aggregate.forward} → · ${aggregate.backward} ←`]] : []),
      ...(aggregate.totalKey ? [[`Total ${aggregate.totalKey}`, aggregate.total === null ? 'N/A' : aggregate.totalText]] : []),
    ] : []),
    ['Semantic', edge.edge_semantic || 'N/A'],
    [isCdr ? 'Call Session Flow' : 'Financial Flow', edge.financial_flow ? 'Yes' : 'No'],
    ['Directed Display', edge.directed_display ? 'Yes' : 'No'],
    ...(edge.reason ? [['Reason', String(edge.reason)]] : []),
  ],
});

// Nested grouping (analyst decision 2026-11-14: production's flat list
// needed a scrollbar). Items keep production's order inside each group;
// `null` groups stay at the top level.
const CANVAS_GROUPS = [
  [null, ['paste']],
  ['Add', ['add_node', 'add_label', 'add_comment_box', 'add_text_block', 'add_event_frame', 'add_theme_line', 'add_ole_object', 'add_shape', 'add_image']],
  ['Select', ['select_all', 'invert_selection', 'select_by_type', 'select_by_property', 'select_link_ends', 'show_hidden']],
  ['Analyze', ['visual_degree', 'measure_betweenness', 'measure_closeness', 'measure_eigenvector', 'conditional_formatting', 'visual_property', 'filter_elements', 'apply_community_detection', 'link_traversal', 'cut_points', 'reset_node_styles']],
  // Not analysis: other views of this graph, named as the toolbar's Open as
  // table / Open as chart (analyst decision 2026-11-18).
  ['Open as', ['show_in_table', 'show_in_chart', 'new_table', 'new_chart']],
  [null, ['clear_path']],
  ['Views', ['save_view', 'load_view', 'remove_saved_views']],
  ['Edge Bundling', ['toggle_edge_bundling', 'configure_edge_bundling']],
  ['Alert Rules', ['toggle_alert_rules', 'configure_alert_rules', 'run_alert_scan']],
  ['Pinned Evidence', ['show_pinned_evidence', 'clear_pinned_evidence']],
];
const NODE_GROUPS = [
  [null, ['expand_neighborhood', 'collapse_neighborhood']],
  ['Select', ['select_linked', 'select_same_type', 'hide_selected']],
  ['Edit', ['copy', 'delete', 'ungroup', 'unlink', 'bring_to_front']],
  ['Evidence', ['pin_evidence', 'unpin_evidence']],
  ['Analyze', ['link_traversal', 'cut_points']],
  [null, ['clear_path']],
];
const SELECTION_GROUPS = [
  ['Select', ['select_linked', 'select_same_type', 'hide_selected']],
  ['Edit', ['copy', 'unlinks', 'group', 'add_group_frame', 'merge_nodes', 'add_theme_line', 'bring_to_front', 'area_front', 'area_back']],
  // Which way the new links run (owner, 2026-12-07): by the order the
  // entities were selected in.
  ['Link Nodes', LINK_ACTIONS],
  ['Alignment', ARRANGE_KEYS.filter((action) => ARRANGE_ACTIONS[action].group === 'align')],
  ['Spacing', ARRANGE_KEYS.filter((action) => ARRANGE_ACTIONS[action].group === 'space')],
  ['Paths', ['path_finder', 'find_all_paths']],
  ['Evidence', ['pin_evidence', 'unpin_evidence']],
  ['Analyze', ['link_traversal', 'cut_points']],
  [null, ['clear_path']],
];

// -> [item | { group, label, items, enabled, pending? }]
const groupItems = (items, layout) => {
  const byAction = new Map(items.map((entry) => [entry.action, entry]));
  const result = [];
  layout.forEach(([label, actions]) => {
    const members = actions.map((action) => byAction.get(action)).filter(Boolean);
    actions.forEach((action) => byAction.delete(action));
    if (!members.length) return;
    if (!label) {
      result.push(...members);
      return;
    }
    const enabled = members.some((entry) => entry.enabled);
    result.push({
      group: label.toLowerCase().replace(/\s+/g, '_'),
      label,
      items: members,
      enabled,
      ...(enabled ? {} : { pending: members.find((entry) => entry.pending)?.pending || '' }),
    });
  });
  byAction.forEach((entry) => result.push(entry)); // anything not laid out
  return result;
};

// Every leaf item, groups flattened (order kept).
export const flattenMenuItems = (items) => items.flatMap((entry) => (entry.items ? entry.items : [entry]));

export const contextMenuItems = (options = {}) => {
  // A shape or an image right-clicked (`area`: 'shape' | 'image'; alone, not
  // as part of a selection): it may cover the whole canvas, so the menu is
  // the canvas's own, with the shape's or image's items in a group on top.
  if (options.kind === 'node' && options.area && (options.selection || []).length <= 1) {
    const canvas = menuItemsFor({ ...options, kind: 'canvas', selection: [], area: null });
    const title = options.visualGroup ? 'Group Frame' : AREA_TYPES[options.area] || AREA_TYPES.shape;
    const own = options.visualGroup ? [
      item('rename_group_frame', 'Rename…'),
      item('select_group_members', 'Select Members'),
      item('copy', 'Copy'),
      item('remove_group_frame', 'Remove Frame'),
    ] : [
      item('area_resize', 'Customize and Resize…'),
      item('area_front', 'Bring to Front'),
      item('area_back', 'Send to Back'),
      item('copy', 'Copy'),
      item('delete', `Delete ${title}`),
    ];
    return { items: [{ group: 'area', label: title, items: own, enabled: own.some((entry) => entry.enabled) }, ...canvas.items] };
  }
  return menuItemsFor(options);
};

const menuItemsFor = ({
  kind,
  nodeId = null,
  selection = [],
  edge = null,
  isCdr = false,
  hasClipboard = false,
  savedViewCount = 0,
  edgeBundling = false,
  alertRules = false,
  nodeHasEdges = false,
  selectionFullyLinked = false,
  pathHighlighted = false,
  nodeStylesChanged = false,
  // Pinned evidence: how many are pinned on the device, and whether the
  // targets (node or selection) include unpinned / pinned items.
  pinnedCount = 0,
  canPin = true,
  canUnpin = true,
  // Selection tools: whether links are selected, how many nodes this
  // window has hidden in the current view, whether anything is drawn.
  edgeSelectionCount = 0,
  hiddenCount = 0,
  drawnCount = 0,
  // Link aggregation: the right-clicked link's pair (see edgeMenuHeader).
  aggregate = null,
  // Open as: whether this graph has a Table / Chart window, and the window
  // limit's text when no more Graph / Chart / Table windows may open.
  tableOpen = false,
  chartOpen = false,
  windowLimit = '',
  readOnly = false,
  // Shapes and images in a selection of several (Bring to Front / Send to Back).
  selectionAreaCount = 0,
  canCreateGroupFrame = true,
  // Why a group frame cannot be made ('' when it can).
  groupFrameHint = '',
} = {}) => {
  readOnlyMenu = readOnly;
  if (kind === 'edge') {
    // Link aggregation: a merged pair expands; a link of an expanded pair
    // collapses it again.
    const linkItems = aggregate
      ? [aggregate.expanded ? item('collapse_links', 'Collapse Links') : item('expand_links', `Expand Links (${aggregate.count})`)]
      : [];
    return { header: edgeMenuHeader(edge || {}, { isCdr, aggregate }), items: linkItems };
  }

  const items = [];
  if (kind === 'canvas') {
    if (hasClipboard) items.push(item('paste', 'Paste'));
    items.push(
      item('add_node', 'Add Node'),
      item('add_label', 'Label'),
      item('add_comment_box', 'Comment Box'),
      item('add_text_block', 'Text Block'),
      item('add_event_frame', 'Event Frame'),
      item('add_theme_line', 'Theme Line', { disabled: selection.length < 2, hint: MENU_HINTS.twoNodes }),
      item('add_ole_object', 'OLE Object'),
      item('add_shape', 'Shape…'),
      item('add_image', 'Image…'),
      item('select_all', 'Select All', { disabled: drawnCount === 0, hint: MENU_HINTS.nothingDrawn }),
      item('invert_selection', 'Invert Selection', { disabled: drawnCount === 0, hint: MENU_HINTS.nothingDrawn }),
      item('select_by_type', 'Select by Type…', { disabled: drawnCount === 0, hint: MENU_HINTS.nothingDrawn }),
      item('select_by_property', 'Select by Property…', { disabled: drawnCount === 0, hint: MENU_HINTS.nothingDrawn }),
      item('select_link_ends', 'Select Link Ends', { disabled: edgeSelectionCount === 0, hint: MENU_HINTS.oneLink }),
      item('show_hidden', hiddenCount ? `Show Hidden Nodes (${hiddenCount})` : 'Show Hidden Nodes', { disabled: hiddenCount === 0, hint: MENU_HINTS.noneHidden }),
      item('visual_degree', 'Visualize by Degree'),
      // Network measures (G3.5 i2 #3; not in production).
      item('measure_betweenness', 'Visualize by Betweenness', { disabled: drawnCount < 3, hint: MENU_HINTS.measure(3) }),
      item('measure_closeness', 'Visualize by Closeness', { disabled: drawnCount < 2, hint: MENU_HINTS.measure(2) }),
      item('measure_eigenvector', 'Visualize by Eigenvector', { disabled: drawnCount < 2, hint: MENU_HINTS.measure(2) }),
      item('conditional_formatting', 'Conditional Formatting…'),
      // The Table and Chart windows (G3.5 i2 #5, G5; not in production).
      // Table / Chart: this graph's window (a new one when there is none);
      // New Table / New Chart: another, always new (analyst decision
      // 2026-11-19). A new window only within the limit.
      item('show_in_table', 'Table', { disabled: drawnCount === 0 || (!tableOpen && Boolean(windowLimit)), hint: drawnCount === 0 ? MENU_HINTS.nothingDrawn : windowLimit }),
      item('show_in_chart', 'Chart', { disabled: drawnCount === 0 || (!chartOpen && Boolean(windowLimit)), hint: drawnCount === 0 ? MENU_HINTS.nothingDrawn : windowLimit }),
      item('new_table', 'New Table', { disabled: drawnCount === 0 || Boolean(windowLimit), hint: drawnCount === 0 ? MENU_HINTS.nothingDrawn : windowLimit }),
      item('new_chart', 'New Chart', { disabled: drawnCount === 0 || Boolean(windowLimit), hint: drawnCount === 0 ? MENU_HINTS.nothingDrawn : windowLimit }),
      item('visual_property', 'Visualize by Property'),
      item('filter_elements', 'Filter Elements'),
      item('save_view', 'Save View'),
    );
    if (savedViewCount > 0) {
      items.push(item('load_view', 'Load View'));
      // Production offered removal inside Load View's list.
      items.push(item('remove_saved_views', 'Remove Saved Views'));
    }
    items.push(
      item('toggle_edge_bundling', `${edgeBundling ? 'Disable' : 'Enable'} Edge Bundling`),
      item('configure_edge_bundling', 'Configure Edge Bundling'),
      item('toggle_alert_rules', `${alertRules ? 'Disable' : 'Enable'} Alert Rules`),
      item('configure_alert_rules', 'Configure Alert Rules'),
      // Nothing to scan while the rules are off (production ran an empty scan).
      item('run_alert_scan', 'Run Alert Scan', { disabled: !alertRules, hint: MENU_HINTS.rulesOff }),
      item('show_pinned_evidence', 'Show Pinned Evidence', { disabled: pinnedCount === 0, hint: MENU_HINTS.nothingPinned }),
      item('clear_pinned_evidence', 'Clear Pinned Evidence', { disabled: pinnedCount === 0, hint: MENU_HINTS.nothingPinned }),
      item('apply_community_detection', 'Detect Communities'),
      item('link_traversal', 'Link Traversal (5 degrees)', { disabled: selection.length === 0, hint: MENU_HINTS.oneNode }),
      item('cut_points', 'Cut Points'),
    );
    // Not in production (it had undo): restores what the visual tools changed.
    if (nodeStylesChanged) items.push(item('reset_node_styles', 'Reset Node Styles'));
    if (pathHighlighted) items.push(item('clear_path', 'Clear Path Highlight'));
    return { items: groupItems(items, CANVAS_GROUPS) };
  }

  // Node: the right-clicked node is part of `selection` (GraphCanvas selects it).
  items.push(
    item('select_linked', 'Select Linked'),
    item('select_same_type', 'Select Same Type'),
    item('hide_selected', selection.length > 1 ? 'Hide Selected Nodes' : 'Hide Node'),
  );
  if (selection.length <= 1) {
    items.push(item('copy', 'Copy'), item('delete', 'Delete Node'));
    if (String(nodeId ?? selection[0]).startsWith('Group')) items.push(item('ungroup', 'Ungroup'));
    if (nodeHasEdges) items.push(item('unlink', 'Unlink Node'));
    items.push(
      item('expand_neighborhood', 'Expand Neighborhood'),
      item('collapse_neighborhood', 'Collapse Neighborhood'),
      item('bring_to_front', 'Bring to Front'),
      item('pin_evidence', 'Pin Evidence', { disabled: !canPin, hint: MENU_HINTS.allPinned }),
      item('unpin_evidence', 'Unpin Evidence', { disabled: !canUnpin, hint: MENU_HINTS.nonePinned }),
    );
  } else {
    items.push(
      item('copy', 'Copy Nodes/Edges'),
      ...(selectionFullyLinked ? [item('unlinks', 'Unlink Nodes')] : [
        item('link', '→ From the First Selected'),
        item('link_back', '← To the First Selected'),
        item('link_both', '↔ Both Ways'),
      ]),
      item('group', 'Group Nodes'),
      item('add_group_frame', 'Create Group Frame…', { disabled: !canCreateGroupFrame, hint: groupFrameHint || MENU_HINTS.frameMembers }),
      item('merge_nodes', 'Merge Nodes'),
      item('add_theme_line', 'Theme Line'),
      // Bring to Front for a selection (owner, 2026-12-08): with shapes or
      // images in it, those go over (or behind) everything, keeping their
      // order among themselves; of entities alone, they and their
      // neighbours are what stay shown, as for one.
      ...(selectionAreaCount > 0
        ? [item('area_front', 'Bring to Front'), item('area_back', 'Send to Back')]
        : [item('bring_to_front', 'Bring to Front')]),
      // Alignment needs two entities, Spacing three (Align to Grid: any).
      ...ARRANGE_KEYS.map((action) => {
        const needed = arrangeMin(action);
        return item(action, ARRANGE_ACTIONS[action].label, { disabled: selection.length < needed, hint: `Select at least ${needed} entities.` });
      }),
    );
    if (selection.length === 2) items.push(item('path_finder', 'Find Shortest Path'));
    items.push(
      item('find_all_paths', 'Find All Paths', { disabled: selection.length !== 2, hint: MENU_HINTS.exactlyTwo }),
      item('pin_evidence', 'Pin Evidence', { disabled: !canPin, hint: MENU_HINTS.allPinned }),
      item('unpin_evidence', 'Unpin Evidence', { disabled: !canUnpin, hint: MENU_HINTS.nonePinned }),
    );
  }
  items.push(item('link_traversal', 'Link Traversal (5 degrees)'), item('cut_points', 'Cut Points'));
  if (pathHighlighted) items.push(item('clear_path', 'Clear Path Highlight'));
  return { items: groupItems(items, selection.length <= 1 ? NODE_GROUPS : SELECTION_GROUPS) };
};

// Production areAllSelectedNodesLinked: every pair of the selection has an
// edge (either direction).
export const allPairsLinked = (graph, ids) => {
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      if (!graph.hasNode(ids[i]) || !graph.hasNode(ids[j])) return false;
      if (!graph.areNeighbors(ids[i], ids[j])) return false;
    }
  }
  return ids.length > 1;
};
