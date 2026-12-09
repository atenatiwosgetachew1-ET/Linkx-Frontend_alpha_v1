import { toCyNode } from './graphElements.js';
import { isVisualGroup, visualGroupBounds, visualGroupIds } from './graphVisualGroups.js';

const GAP = 18;
const CHECK_BUDGET = 150_000;
const isPoint = (point) => Number.isFinite(point?.x) && Number.isFinite(point?.y);

export const pasteBoundsAt = (node, { x, y }, labels) => {
  const data = toCyNode(String(node?.id ?? ''), node, labels).data;
  const width = data.areaWidth || data.boxWidth || data.textWidth || data.diameter;
  const height = data.areaHeight || data.boxHeight || data.textHeight || data.diameter;
  const size = Number(data.fontSize);
  const fontSize = Number.isFinite(size) && size > 0 ? size : 16;
  const outsideLabel = data.label && !data.boxed && !data.textOnly;
  const lines = outsideLabel ? data.label.split('\n') : [];
  const labelWidth = lines.reduce((longest, line) => Math.max(longest, [...line].length * fontSize), 0);
  const halfWidth = Math.max(width, labelWidth) / 2;
  return { x1: x - halfWidth, y1: y - height / 2, x2: x + halfWidth,
    y2: y + height / 2 + (lines.length ? lines.length * fontSize * 1.25 + 5 : 0) };
};

const overlaps = (a, b) => a.x1 < b.x2 + GAP && a.x2 + GAP > b.x1 && a.y1 < b.y2 + GAP && a.y2 + GAP > b.y1;
const translate = (box, { x, y }) => ({ x1: box.x1 + x, y1: box.y1 + y, x2: box.x2 + x, y2: box.y2 + y });
const union = (boxes) => boxes.reduce((a, b) => ({
  x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2),
}));

const hasClearSpacing = (boxes) => {
  let active = [];
  let comparisons = 0;
  for (const box of [...boxes].sort((a, b) => a.x1 - b.x1)) {
    active = active.filter((other) => other.x2 + GAP > box.x1);
    comparisons += active.length;
    if (comparisons > CHECK_BUDGET || active.some((other) => overlaps(other, box))) return false;
    active.push(box);
  }
  return true;
};

// Legacy clipboards can have no positions or several items on top of one
// another. Size each grid column and row for the items it actually holds.
const spacedPositions = (indices, footprints, count) => {
  const positions = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  const columns = Math.ceil(Math.sqrt(indices.length));
  const widths = [];
  const heights = [];
  indices.forEach((index, slot) => {
    const { x1, x2, y1, y2 } = footprints[index];
    const column = slot % columns;
    const row = Math.floor(slot / columns);
    widths[column] = Math.max(widths[column] || 0, x2 - x1);
    heights[row] = Math.max(heights[row] || 0, y2 - y1);
  });
  const offsets = (sizes) => sizes.reduce((starts, size) => [...starts, starts.at(-1) + size + GAP], [0]);
  const left = offsets(widths);
  const top = offsets(heights);
  indices.forEach((index, slot) => {
    const { x1, y1 } = footprints[index];
    positions[index] = { x: left[slot % columns] - x1, y: top[Math.floor(slot / columns)] - y1 };
  });
  const origin = positions[indices[0]];
  return positions.map(({ x, y }) => ({ x: x - origin.x, y: y - origin.y }));
};

const nearbySpace = (block, wanted, occupied) => {
  const clearance = GAP + 0.01;
  const direction = (bounds) => [
    { x: bounds.x2 + clearance - block.x1, y: wanted.y },
    { x: bounds.x1 - clearance - block.x2, y: wanted.y },
    { x: wanted.x, y: bounds.y2 + clearance - block.y1 },
    { x: wanted.x, y: bounds.y1 - clearance - block.y2 },
  ];
  const desired = translate(block, wanted);
  const touching = occupied.filter((box) => overlaps(desired, box));
  if (!touching.length) return wanted;
  const candidates = [...direction(union(touching)), ...direction(union(occupied))];
  candidates.sort((a, b) => Math.hypot(a.x - wanted.x, a.y - wanted.y) - Math.hypot(b.x - wanted.x, b.y - wanted.y));
  // Four candidates lie outside the union of every occupied box, so even
  // a dense chart always has a placement without intersections.
  return candidates.find((point) => {
    const shifted = translate(block, point);
    return !occupied.some((box) => overlaps(shifted, box));
  });
};

export const placePastedNodes = (nodes, wanted, occupied, labels) => {
  const indices = nodes.flatMap((node, index) => isVisualGroup(node) ? [] : [index]);
  if (!indices.length) return nodes.map(() => wanted);
  const footprints = nodes.map((node) => pasteBoundsAt(node, { x: 0, y: 0 }, labels));
  const origin = nodes[indices[0]];
  const canPreserve = indices.every((index) => isPoint(nodes[index]));
  let positions = canPreserve ? nodes.map((node) => isPoint(node) ? { x: node.x - origin.x, y: node.y - origin.y } : { x: 0, y: 0 }) : [];
  if (!canPreserve || !hasClearSpacing(indices.map((index) => translate(footprints[index], positions[index])))) {
    positions = spacedPositions(indices, footprints, nodes.length);
  }
  const placedBoxes = indices.map((index) => translate(footprints[index], positions[index]));
  const boxes = new Map(indices.map((index, offset) => [String(nodes[index]?.id), placedBoxes[offset]]));
  nodes.forEach((node, index) => {
    if (!isVisualGroup(node)) return;
    const members = visualGroupIds(node).map((id) => boxes.get(id)).filter(Boolean);
    const frame = visualGroupBounds(members);
    if (!frame) return;
    positions[index] = frame.position;
    placedBoxes.push(translate({ x1: -frame.width / 2, y1: -frame.height / 2, x2: frame.width / 2, y2: frame.height / 2 }, frame.position));
  });
  const offset = nearbySpace(union(placedBoxes), wanted, occupied);
  return positions.map(({ x, y }) => ({ x: x + offset.x, y: y + offset.y }));
};
