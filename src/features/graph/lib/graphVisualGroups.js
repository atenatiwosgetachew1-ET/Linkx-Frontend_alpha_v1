import { areaTypeOf, shapeNode } from './graphAreas.js';

export const visualGroupIds = (node) => {
  if (areaTypeOf(node) !== 'shape' || !Array.isArray(node.visualGroupMembers)) return [];
  return [...new Set(node.visualGroupMembers.filter((id) => typeof id === 'string' && id !== node.id))];
};

export const isVisualGroup = (node) => areaTypeOf(node) === 'shape' && Array.isArray(node.visualGroupMembers);

export const visualGroupName = (label) => String(label ?? '').trim().slice(0, 80) || 'Group frame';

export const visualGroupNode = (label, ids) => ({
  ...shapeNode({ label: visualGroupName(label) }),
  areaOpacity: 0.08,
  visualGroupMembers: ids,
});

export const withVisualGroupFrames = (graph, view, frameIds, { show = true } = {}) => {
  if (!frameIds.length) return view;
  const frames = new Set(frameIds);
  const nodeIds = view.nodeIds.filter((id) => !frames.has(id));
  if (show) {
    const shown = new Set(nodeIds);
    frameIds.forEach((id) => {
      if (visualGroupIds(graph.getNodeAttributes(id)).some((member) => shown.has(member))) nodeIds.push(id);
    });
  }
  return { ...view, nodeIds };
};

// Cover the visible member bounds, leaving room for the name at the top.
export const visualGroupBounds = (boxes) => {
  if (!boxes.length) return null;
  const outline = boxes.reduce((all, box) => ({
    x1: Math.min(all.x1, box.x1),
    y1: Math.min(all.y1, box.y1),
    x2: Math.max(all.x2, box.x2),
    y2: Math.max(all.y2, box.y2),
  }));
  const left = outline.x1 - 20;
  const top = outline.y1 - 38;
  const right = outline.x2 + 20;
  const bottom = outline.y2 + 20;
  return { width: right - left, height: bottom - top, position: { x: (left + right) / 2, y: (top + bottom) / 2 } };
};

const FRAME_SELECTOR = 'node[visualGroupMembers]';
const visibleMembers = (cy, frame) => frame.data('visualGroupMembers')
  .map((id) => cy.getElementById(id))
  .filter((node) => node.nonempty() && node.isNode() && !node.data('visualGroupMembers') && node.visible());

export const fitVisualGroups = (cy, frames = cy.nodes(FRAME_SELECTOR), timeline = Boolean(cy.scratch('linkxTimeline'))) => {
  const changes = frames.map((frame) => {
    const bounds = timeline ? null : visualGroupBounds(visibleMembers(cy, frame).map((node) => node.boundingBox({
      includeLabels: true, includeOverlays: false,
    })));
    return { frame, bounds };
  });
  const positions = [];
  cy.batch(() => changes.forEach(({ frame, bounds }) => {
    if (frame.grabbed()) return;
    if (!bounds) {
      if (!frame.data('visualGroupHidden')) frame.data('visualGroupHidden', 1);
      return;
    }
    if (frame.data('visualGroupHidden')) frame.removeData('visualGroupHidden');
    if (frame.data('areaWidth') !== bounds.width || frame.data('areaHeight') !== bounds.height) {
      frame.data({ areaWidth: bounds.width, areaHeight: bounds.height, diameter: Math.min(bounds.width, bounds.height) });
    }
    const current = frame.position();
    if (current.x !== bounds.position.x || current.y !== bounds.position.y) frame.position(bounds.position);
    positions.push([frame.id(), bounds.position]);
  }));
  return positions;
};

export const bindVisualGroupDrag = (cy, { canMove, recordMove, store, movePhysics }) => {
  let frames = cy.nodes(FRAME_SELECTOR);
  let scheduled = 0;
  let movement = null;
  const scheduleFit = (event) => {
    if (event?.target?.data('visualGroupMembers')) {
      if (event.type === 'add' || event.type === 'remove') frames = cy.nodes(FRAME_SELECTOR);
      else return;
    }
    if (!frames.length || scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      if (!cy.destroyed()) store.setPositions(fitVisualGroups(cy, frames));
    });
  };
  cy.on('add remove position data', 'node', scheduleFit);

  cy.on('grab', FRAME_SELECTOR, ({ target: frame }) => {
    if (movement || !canMove() || cy.scratch('linkxTimeline')) return;
    movement = {
      frame,
      origin: { ...frame.position() },
      members: visibleMembers(cy, frame).filter((node) => !node.locked()).map((node) => ({ node, origin: { ...node.position() } })),
      moved: false,
    };
  });
  const shift = (frame, done = false) => {
    if (!movement || movement.frame.id() !== frame.id()) return;
    const { origin, members } = movement;
    const dx = frame.position('x') - origin.x;
    const dy = frame.position('y') - origin.y;
    if ((dx || dy) && members.length) movement.moved = true;
    if (movement.moved) {
      let commit = true;
      if (done && (dx || dy)) {
        // Recording history refreshes the view. Wait for release so it
        // cannot restore the stored positions while Cytoscape is dragging.
        store.setPositions([[frame.id(), origin], ...members.filter(({ node }) => !node.removed())
          .map(({ node, origin: position }) => [node.id(), position])]);
        commit = recordMove();
      }
      const positions = [];
      cy.batch(() => members.forEach(({ node, origin: point }) => {
        if (node.removed() || node.locked()) return;
        const position = commit ? { x: point.x + dx, y: point.y + dy } : point;
        node.position(position);
        movePhysics(node.id(), position, !done);
        positions.push([node.id(), position]);
      }));
      if (done) store.setPositions(positions);
    }
    if (done) {
      movement = null;
      store.setPositions(fitVisualGroups(cy, frames));
    }
  };
  cy.on('drag', FRAME_SELECTOR, ({ target }) => shift(target));
  cy.on('free', FRAME_SELECTOR, ({ target }) => {
    // Cytoscape delivers dragfree after free. For a click there is no
    // dragfree, so release the stored gesture once both events had a turn.
    queueMicrotask(() => {
      if (!cy.destroyed() && movement?.frame.id() === target.id()) shift(target, true);
    });
  });
  return {
    settle: (frame) => {
      if (movement?.frame.id() === frame.id()) shift(frame, true);
      else store.setPositions(fitVisualGroups(cy, [frame]));
    },
    dispose: () => cancelAnimationFrame(scheduled),
  };
};
