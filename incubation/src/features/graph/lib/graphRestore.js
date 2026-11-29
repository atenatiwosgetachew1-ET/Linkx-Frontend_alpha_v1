// Graphs kept to be drawn again: an STR alert's graph as the analyst saved
// it to the alert's results (its data edits, new nodes and positions), so
// the alert's Graph window shows it again when reopened instead of the
// Service's original. Keyed by the key the window carries in its metadata
// (graphRestore). In memory, as the alert's results are.

const kept = new Map(); // key -> { nodes, edges, positions, runSettings }

export const keepGraphForRestore = (key, graph) => {
  if (!key || !graph) return;
  kept.set(String(key), graph);
};

export const getGraphForRestore = (key) => (key ? kept.get(String(key)) || null : null);

export const forgetGraphForRestore = (key) => { kept.delete(String(key)); };

export const clearGraphsForRestore = () => kept.clear();
