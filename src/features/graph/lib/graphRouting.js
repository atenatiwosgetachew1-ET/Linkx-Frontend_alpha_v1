// Route a link around the first obstructing entity when a clear detour is
// available. Work on model coordinates so routing survives zoom and export.
const ROUTING_BUDGET = 1_000_000;
const CLEARANCE = 8;

const intersects = (from, to, box) => {
  if (Math.max(from.x, to.x) <= box.x1 || Math.min(from.x, to.x) >= box.x2
    || Math.max(from.y, to.y) <= box.y1 || Math.min(from.y, to.y) >= box.y2) return false;
  let enter = 0;
  let exit = 1;
  for (const [axis, min, max] of [['x', box.x1, box.x2], ['y', box.y1, box.y2]]) {
    const delta = to[axis] - from[axis];
    if (!delta) {
      if (from[axis] <= min || from[axis] >= max) return false;
      continue;
    }
    const a = (min - from[axis]) / delta;
    const b = (max - from[axis]) / delta;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (enter >= exit) return false;
  }
  return true;
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const linkDetour = (source, target, obstacles) => {
  if (!distance(source, target)) return null;
  const obstacle = obstacles.find((box) => intersects(source, target, box));
  if (!obstacle) return null;
  const { x1, x2, y1, y2 } = obstacle;
  const corners = [{ x: x1, y: y1 }, { x: x2, y: y1 }, { x: x2, y: y2 }, { x: x1, y: y2 }];
  let best = null;
  let shortest = Infinity;
  for (let index = 0; index < corners.length; index += 1) {
    const corner = corners[index];
    for (const bends of [[corner], [corner, corners[(index + 1) % 4]], [corner, corners[(index + 3) % 4]]]) {
      const path = [source, ...bends, target];
      const segments = path.slice(1).map((end, i) => [path[i], end]);
      const length = segments.reduce((total, [a, b]) => total + distance(a, b), 0);
      if (length >= shortest || segments.some(([a, b]) => obstacles.some((box) => intersects(a, b, box)))) continue;
      best = bends;
      shortest = length;
    }
  }
  return best;
};

export const updateLinkRoutes = (cy, enabled) => {
  const edges = cy.edges();
  const nodes = cy.nodes();
  const canRoute = enabled && nodes.length * edges.length <= ROUTING_BUDGET;
  const boxes = canRoute ? nodes.filter((node) => !node.data('area') && node.visible()).map((node) => {
    const { x1, x2, y1, y2 } = node.boundingBox({ includeOverlays: false, includeLabels: true });
    return { id: node.id(), x1: x1 - CLEARANCE, x2: x2 + CLEARANCE, y1: y1 - CLEARANCE, y2: y2 + CLEARANCE };
  }) : [];
  cy.batch(() => edges.forEach((edge) => {
    const bends = canRoute && !edge.isLoop() && !edge.data('curveDistance') && edge.visible()
      ? linkDetour(edge.source().position(), edge.target().position(), boxes.filter(({ id }) => id !== edge.data('source') && id !== edge.data('target')))
      : null;
    if (!bends) {
      if (edge.data('routeWeights') !== undefined) edge.removeData('routeWeights routeDistances');
      return;
    }
    const from = edge.source().position();
    const to = edge.target().position();
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    edge.data({
      routeWeights: bends.map(({ x, y }) => ((x - from.x) * dx + (y - from.y) * dy) / (length * length)).join(' '),
      routeDistances: bends.map(({ x, y }) => (dx * (y - from.y) - dy * (x - from.x)) / length).join(' '),
    });
  }));
};
