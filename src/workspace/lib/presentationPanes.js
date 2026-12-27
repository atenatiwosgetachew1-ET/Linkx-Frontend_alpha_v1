import { canPresentWindow } from '../state/workspaceTypes.js';

// "2 columns × 1 row": singular for one (2026-12-26).
export const gridSizeLabel = (columns, rows) => `${columns} ${columns === 1 ? 'column' : 'columns'} × ${rows} ${rows === 1 ? 'row' : 'rows'}`;

export function fillPresentationPanes(windows, previous, activeId, dismissed) {
  const eligible = windows.filter(canPresentWindow);
  const openIds = new Set(eligible.map((item) => item.id));
  const assignments = Object.fromEntries(
    Object.entries(previous ?? {}).filter(([, id]) => id === '' || openIds.has(id)),
  );
  const placed = new Set([...Object.values(assignments), ...dismissed]);
  const orderedIds = openIds.has(activeId) ? [activeId, ...openIds] : openIds;
  let slot = 0;
  for (const id of orderedIds) {
    if (placed.has(id)) continue;
    while (Object.hasOwn(assignments, slot)) slot += 1;
    assignments[slot] = id;
    placed.add(id);
  }
  return assignments;
}
